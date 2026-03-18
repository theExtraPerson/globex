import { Module } from '@nestjs/common';
import { QuotesService } from './quotes.service';
import { QuotesController } from './quotes.controller';
import { PricingService } from './pricing.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ShipmentsModule } from '../shipments/shipments.module';

@Module({
  providers: [QuotesService, PricingService, PrismaService],
  controllers: [QuotesController],
  imports: [ShipmentsModule],
  exports: [QuotesService, PricingService],
})
export class QuotesModule {}
