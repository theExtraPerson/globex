import { Module } from '@nestjs/common';
import { ShipmentsService } from './shipments.service';
import { ShipmentEventsService } from './shipment-events.service';
import { ShipmentsController } from './shipments.controller';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  controllers: [ShipmentsController],
  providers: [ShipmentsService, ShipmentEventsService, PrismaService],
  exports: [ShipmentsService, ShipmentEventsService],
})
export class ShipmentsModule {}
