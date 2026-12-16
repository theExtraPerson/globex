import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DocumentsService } from './documents.service';
import { DocumentsController, DocumentItemController } from './documents.controller';

@Module({
  controllers: [DocumentsController, DocumentItemController],
  providers: [DocumentsService, PrismaService],
  exports: [DocumentsService],
})
export class DocumentsModule { }
