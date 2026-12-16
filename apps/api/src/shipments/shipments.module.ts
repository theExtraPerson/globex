import { Module } from '@nestjs/common';
import { ShipmentsService } from './shipments.service';
import { ShipmentEventsService } from './shipment-events.service';
import { ShipmentsController } from './shipments.controller';
import { PrismaService } from '../prisma/prisma.service';
import { InvoicesModule } from '../invoices/invoices.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  controllers: [ShipmentsController],
  providers: [ShipmentsService, ShipmentEventsService, PrismaService],
  imports: [InvoicesModule, NotificationsModule],
  exports: [ShipmentsService, ShipmentEventsService],
})
export class ShipmentsModule { }
