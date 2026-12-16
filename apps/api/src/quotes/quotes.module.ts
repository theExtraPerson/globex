import { Module } from '@nestjs/common';
import { QuotesService } from './quotes.service';
import { QuotesController } from './quotes.controller';
import { PricingService } from './pricing.service';
import { QuoteNotificationsService } from './quote-notifications.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ShipmentsModule } from '../shipments/shipments.module';
import { SmsModule } from '../notifications/sms/sms.module';

@Module({
  providers: [QuotesService, PricingService, QuoteNotificationsService, PrismaService],
  controllers: [QuotesController],
  imports: [ShipmentsModule, SmsModule],
  exports: [QuotesService, PricingService],
})
export class QuotesModule {}
