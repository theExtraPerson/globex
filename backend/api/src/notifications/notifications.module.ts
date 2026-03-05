import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationDatabaseService } from './notification-database.service';
import { ShipmentEventHandler } from './shipment-event.handler';
import { SocketIONotificationBridge } from './socket-notification.bridge';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsController } from './notifications.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [
    NotificationService,
    NotificationDatabaseService,
    ShipmentEventHandler,
    SocketIONotificationBridge,
    NotificationsGateway,
    PrismaService,
  ],
  controllers: [NotificationsController],
  exports: [
    NotificationService,
    NotificationDatabaseService,
    ShipmentEventHandler,
    SocketIONotificationBridge,
  ],
})
export class NotificationsModule { }
