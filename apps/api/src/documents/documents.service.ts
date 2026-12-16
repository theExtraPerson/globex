import { Injectable, Logger, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { DocumentKind, DocumentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const BUCKET = 'shipment-documents';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);
  private supabase: SupabaseClient | null = null;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) { }

  private storage(): SupabaseClient {
    if (!this.supabase) {
      const url = this.configService.get<string>('SUPABASE_URL');
      const key = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');
      if (!url || !key) {
        throw new BadRequestException('Document storage is not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)');
      }
      this.supabase = createClient(url, key);
    }
    return this.supabase;
  }

  /**
   * Ensure the requester may touch documents for this shipment:
   * owner or staff (ADMIN/DISPATCHER/SUPPORT).
   */
  private async assertAccess(shipmentId: string, user: any, write = false) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
      select: { id: true, userId: true, trackingNumber: true },
    });
    if (!shipment) throw new NotFoundException('Shipment not found');

    const role = user?.role;
    const isStaff = ['ADMIN', 'DISPATCHER', 'SUPPORT', 'CARRIER'].includes(role);
    const isOwner = shipment.userId === user?.id;
    // CUSTOMER role has no special permissions beyond ownership (checked below)

    if (role === 'CUSTOMER' && !isOwner) {
      throw new ForbiddenException('You do not have access to this shipment');
    }
    if (!isStaff && !isOwner) {
      throw new ForbiddenException('You do not have access to this shipment');
    }
    if (write && role === 'CARRIER') {
      throw new ForbiddenException('Carriers cannot manage documents');
    }
    return shipment;
  }

  async upload(
    shipmentId: string,
    user: any,
    file: { originalname: string; mimetype: string; buffer: Buffer; size: number },
    kind: DocumentKind,
  ) {
    await this.assertAccess(shipmentId, user, true);

    if (!file || !file.buffer) {
      throw new BadRequestException('Uploaded file is empty');
    }
    if (file.size > MAX_FILE_BYTES) {
      throw new BadRequestException('File exceeds the 10MB limit');
    }

    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${shipmentId}/${kind.toLowerCase()}-${Date.now()}-${safeName}`;

    const { error } = await this.storage().storage.from(BUCKET).upload(path, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });
    if (error) {
      this.logger.error(`Supabase upload failed for ${path}: ${error.message}`);
      throw new BadRequestException(`Upload failed: ${error.message}`);
    }

    // Supabase "public" URL; private buckets would use getSignedUrl at download time
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const fileUrl = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${path}`;

    // One active document per kind per shipment: supersede the previous one
    await this.prisma.shipmentDocument.updateMany({
      where: { shipmentId, kind, status: DocumentStatus.ACTIVE },
      data: { status: DocumentStatus.SUPERSEDED },
    });

    return this.prisma.shipmentDocument.create({
      data: {
        shipmentId,
        kind,
        fileName: safeName,
        fileUrl,
        storagePath: path,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        uploadedById: user?.id,
      },
    });
  }

  async listForShipment(shipmentId: string, user: any) {
    await this.assertAccess(shipmentId, user);
    const where: Prisma.ShipmentDocumentWhereInput = { shipmentId };
    return this.prisma.shipmentDocument.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        kind: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        status: true,
        createdAt: true,
        uploadedBy: { select: { id: true, name: true, email: true } },
      },
    });
  }

  /**
   * All documents the requester can see (own shipments for customers, everything for staff).
   */
  async listForUser(user: any) {
    const isStaff = ['ADMIN', 'DISPATCHER', 'SUPPORT', 'CARRIER'].includes(user?.role);
    const where: Prisma.ShipmentDocumentWhereInput = isStaff ? {} : { shipment: { userId: user?.id } };
    return this.prisma.shipmentDocument.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 200,
      select: {
        id: true,
        kind: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        status: true,
        createdAt: true,
        shipment: { select: { id: true, trackingNumber: true } },
        uploadedBy: { select: { id: true, name: true, email: true } },
      },
    });
  }

  /**
   * Presigned download URL (valid 15 minutes) for a document row.
   */
  async getDownloadUrl(documentId: string, user: any) {
    const doc = await this.prisma.shipmentDocument.findUnique({
      where: { id: documentId },
      include: { shipment: { select: { id: true, userId: true } } },
    });
    if (!doc) throw new NotFoundException('Document not found');
    await this.assertAccess(doc.shipmentId, user);

    const { data, error } = await this.storage()
      .storage.from(BUCKET)
      .createSignedUrl(doc.storagePath, 60 * 15);
    if (error) {
      this.logger.error(`Signed URL failed for ${doc.storagePath}: ${error.message}`);
      // fall back to the stored public URL
      return { url: doc.fileUrl, expiresInSeconds: null };
    }
    return { url: data.signedUrl, expiresInSeconds: 900 };
  }

  /**
   * Soft-delete: mark document VOID (staff only).
   */
  async voidDocument(documentId: string, user: any) {
    if (!['ADMIN', 'DISPATCHER'].includes(user?.role)) {
      throw new ForbiddenException('Only staff can void documents');
    }
    const doc = await this.prisma.shipmentDocument.findUnique({ where: { id: documentId } });
    if (!doc) throw new NotFoundException('Document not found');
    return this.prisma.shipmentDocument.update({
      where: { id: documentId },
      data: { status: DocumentStatus.VOID },
    });
  }
}
