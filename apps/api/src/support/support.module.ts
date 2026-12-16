import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PaymentsModule } from '../payments/payments.module';
import { SupportService } from './support.service';
import {
  SupportAdminController,
  SupportContactController,
  SupportController,
} from './support.controller';

@Module({
  imports: [PrismaModule, PaymentsModule],
  providers: [SupportService],
  controllers: [SupportController, SupportContactController, SupportAdminController],
  exports: [SupportService],
})
export class SupportModule {}
