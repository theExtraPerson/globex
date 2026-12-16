import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  Request,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentKind } from '@prisma/client';
import { JwtGuard } from '../auth/guards/jwt.guard';
import { DocumentsService } from './documents.service';

const ALLOWED_KINDS = Object.values(DocumentKind);

@Controller('shipments')
@UseGuards(JwtGuard)
export class DocumentsController {
  constructor(private documentsService: DocumentsService) { }

  /**
   * POST /api/shipments/:id/documents?kind=BILL_OF_LADING
   * Multipart upload; kind may also be sent in the body.
   */
  @Post(':id/documents')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  @HttpCode(HttpStatus.CREATED)
  async upload(
    @Param('id') id: string,
    @Request() req: any,
    @UploadedFile() file: any,
    @Query('kind') kindQuery?: string,
    @Body() body?: { kind?: string },
  ) {
    const kind = (kindQuery || body?.kind) as DocumentKind;
    if (!kind || !ALLOWED_KINDS.includes(kind)) {
      throw new BadRequestException(`kind must be one of: ${ALLOWED_KINDS.join(', ')}`);
    }
    if (!file) {
      throw new BadRequestException('Missing file field "file"');
    }
    return this.documentsService.upload(id, req.user, file, kind);
  }

  /**
   * GET /api/shipments/:id/documents
   */
  @Get(':id/documents')
  async list(@Param('id') id: string, @Request() req: any) {
    return this.documentsService.listForShipment(id, req.user);
  }
}

@Controller('documents')
@UseGuards(JwtGuard)
export class DocumentItemController {
  constructor(private documentsService: DocumentsService) { }

  /**
   * GET /api/documents
   * All documents visible to the requester (own shipments for customers, all for staff).
   */
  @Get()
  async mine(@Request() req: any) {
    return this.documentsService.listForUser(req.user);
  }

  /**
   * GET /api/documents/:id/download-url
   * Presigned URL (15 min) for the stored object.
   */
  @Get(':id/download-url')
  async downloadUrl(@Param('id') id: string, @Request() req: any) {
    return this.documentsService.getDownloadUrl(id, req.user);
  }

  /**
   * DELETE /api/documents/:id (soft: mark VOID, staff only)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async void(@Param('id') id: string, @Request() req: any) {
    return this.documentsService.voidDocument(id, req.user);
  }
}
