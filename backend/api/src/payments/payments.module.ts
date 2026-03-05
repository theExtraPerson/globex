import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { StripeService } from './providers/stripe.service';
import { FlutterwaveService } from './providers/flutterwave.service';
import { MomoService } from './providers/momo.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [ConfigModule, PrismaModule],
  controllers: [PaymentsController],
  providers: [PaymentsService, StripeService, FlutterwaveService, MomoService],
  exports: [PaymentsService, StripeService, FlutterwaveService, MomoService],
})
export class PaymentsModule { }
