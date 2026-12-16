import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateShoppingRequestDto,
  UpdateShoppingRequestDto,
  UpdateShoppingStatusDto,
  ShoppingRequestResponseDto,
} from './dto/shopping.dto';

const toNumber = (value: any): number | null =>
  value === null || value === undefined ? null : Number(value);

const EDITABLE_STATUSES = ['SUBMITTED', 'REVIEWING'];

@Injectable()
export class ShoppingService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a shop-for-me request for the authenticated customer.
   * Reference format: SHOP-YY-XXXXX (e.g. SHOP-26-A1B2C).
   */
  async create(
    userId: string,
    dto: CreateShoppingRequestDto,
  ): Promise<ShoppingRequestResponseDto> {
    const reference = await this.generateReference();

    const request = await this.prisma.shoppingRequest.create({
      data: {
        reference,
        userId,
        source: dto.source ?? 'ONLINE_STORE',
        storeName: dto.storeName,
        storeUrl: dto.storeUrl,
        productLink: dto.productLink,
        itemDescription: dto.itemDescription,
        quantity: dto.quantity ?? 1,
        specsNotes: dto.specsNotes,
        photoUrl: dto.photoUrl,
        estimatedCost: dto.estimatedCost ?? undefined,
        currency: dto.currency ?? 'CAD',
        items: dto.items?.length
          ? {
              create: dto.items.map((item) => ({
                name: item.name,
                url: item.url,
                quantity: item.quantity ?? 1,
                unitPrice: item.unitPrice ?? undefined,
                specsNotes: item.specsNotes,
              })),
            }
          : undefined,
      },
      include: { items: true },
    });

    return this.formatResponse(request);
  }

  /**
   * List the authenticated customer's own requests.
   */
  async findAllForUser(userId: string): Promise<ShoppingRequestResponseDto[]> {
    const requests = await this.prisma.shoppingRequest.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
    return requests.map((r) => this.formatResponse(r));
  }

  /**
   * List all requests for admin triage.
   */
  async findAllAdmin(): Promise<ShoppingRequestResponseDto[]> {
    const requests = await this.prisma.shoppingRequest.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
    return requests.map((r) => this.formatResponse(r));
  }

  /**
   * Fetch a single request. Customers may only read their own.
   */
  async findOne(
    id: string,
    userId: string,
    isAdmin: boolean,
  ): Promise<ShoppingRequestResponseDto> {
    const request = await this.prisma.shoppingRequest.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!request) throw new NotFoundException('Shopping request not found');
    if (!isAdmin && request.userId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.formatResponse(request);
  }

  /**
   * Customer can amend their own request while it is still editable.
   */
  async update(
    id: string,
    userId: string,
    dto: UpdateShoppingRequestDto,
  ): Promise<ShoppingRequestResponseDto> {
    const existing = await this.prisma.shoppingRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Shopping request not found');
    if (existing.userId !== userId) throw new ForbiddenException('Access denied');
    if (!EDITABLE_STATUSES.includes(existing.status)) {
      throw new ConflictException(
        `Request can no longer be edited in status ${existing.status}`,
      );
    }

    const updated = await this.prisma.shoppingRequest.update({
      where: { id },
      data: {
        source: dto.source ?? existing.source,
        storeName: dto.storeName ?? existing.storeName,
        storeUrl: dto.storeUrl ?? existing.storeUrl,
        productLink: dto.productLink ?? existing.productLink,
        itemDescription: dto.itemDescription ?? existing.itemDescription,
        quantity: dto.quantity ?? existing.quantity,
        specsNotes: dto.specsNotes ?? existing.specsNotes,
        photoUrl: dto.photoUrl ?? existing.photoUrl,
        estimatedCost:
          dto.estimatedCost === undefined ? undefined : dto.estimatedCost,
        currency: dto.currency ?? existing.currency,
      },
      include: { items: true },
    });

    return this.formatResponse(updated);
  }

  /**
   * Admin: move a request through its lifecycle and record a quotation.
   */
  async updateStatus(
    id: string,
    dto: UpdateShoppingStatusDto,
  ): Promise<ShoppingRequestResponseDto> {
    const existing = await this.prisma.shoppingRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Shopping request not found');

    const hasQuotation =
      dto.quotedAmountCad !== undefined || dto.quotedAmountUgx !== undefined;

    const updated = await this.prisma.shoppingRequest.update({
      where: { id },
      data: {
        status: dto.status,
        adminNotes: dto.adminNotes ?? existing.adminNotes,
        quotedAmountCad:
          dto.quotedAmountCad === undefined
            ? existing.quotedAmountCad
            : dto.quotedAmountCad,
        quotedAmountUgx:
          dto.quotedAmountUgx === undefined
            ? existing.quotedAmountUgx
            : dto.quotedAmountUgx,
        quotationNotes: dto.quotationNotes ?? existing.quotationNotes,
        quotedAt: hasQuotation ? new Date() : existing.quotedAt,
      },
      include: { items: true },
    });

    return this.formatResponse(updated);
  }

  /**
   * Customer can cancel their own request while it is still editable.
   */
  async cancel(id: string, userId: string): Promise<ShoppingRequestResponseDto> {
    const existing = await this.prisma.shoppingRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Shopping request not found');
    if (existing.userId !== userId) throw new ForbiddenException('Access denied');
    if (!EDITABLE_STATUSES.includes(existing.status)) {
      throw new ConflictException(
        `Request can no longer be cancelled in status ${existing.status}`,
      );
    }

    const updated = await this.prisma.shoppingRequest.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: { items: true },
    });

    return this.formatResponse(updated);
  }

  private async generateReference(): Promise<string> {
    const year = new Date().getFullYear().toString().slice(-2);
    let reference: string;
    let exists = true;

    while (exists) {
      const random = Math.random().toString(36).substring(2, 7).toUpperCase();
      reference = `SHOP-${year}-${random}`;
      const existing = await this.prisma.shoppingRequest.findUnique({
        where: { reference },
      });
      exists = !!existing;
    }

    return reference;
  }

  private formatResponse(request: any): ShoppingRequestResponseDto {
    return {
      id: request.id,
      reference: request.reference,
      userId: request.userId,
      source: request.source,
      storeName: request.storeName,
      storeUrl: request.storeUrl,
      productLink: request.productLink,
      itemDescription: request.itemDescription,
      quantity: request.quantity,
      specsNotes: request.specsNotes,
      photoUrl: request.photoUrl,
      estimatedCost: toNumber(request.estimatedCost),
      currency: request.currency,
      status: request.status,
      quotedAmountCad: toNumber(request.quotedAmountCad),
      quotedAmountUgx: toNumber(request.quotedAmountUgx),
      quotedAt: request.quotedAt,
      quotationNotes: request.quotationNotes,
      adminNotes: request.adminNotes,
      items: (request.items ?? []).map((item: any) => ({
        id: item.id,
        name: item.name,
        url: item.url,
        quantity: item.quantity,
        unitPrice: toNumber(item.unitPrice),
        specsNotes: item.specsNotes,
      })),
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
    };
  }
}
