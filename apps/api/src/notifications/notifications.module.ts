import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { NotificationService } from './notification.service';
import { NotificationDatabaseService } from './notification-database.service';
import { ShipmentEventHandler } from './shipment-event.handler';
import { SocketIONotificationBridge } from './socket-notification.bridge';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsController } from './notifications.controller';
import { UserNotificationsController } from './user-notifications.controller';
import { InAppNotificationsService } from './in-app-notifications.service';
import { SmsModule } from './sms/sms.module';
import { SmsService } from './sms/sms.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  imports: [
    SmsModule,
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');
        if (!secret) {
          throw new Error('JWT_SECRET is required');
        }
        return { secret };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [
    NotificationService,
    NotificationDatabaseService,
    ShipmentEventHandler,
    SocketIONotificationBridge,
    NotificationsGateway,
    PrismaService,
    InAppNotificationsService,
  ],
  controllers: [NotificationsController, UserNotificationsController],
  exports: [
    NotificationService,
    NotificationDatabaseService,
    ShipmentEventHandler,
    SocketIONotificationBridge,
    InAppNotificationsService,
    SmsService,
  ],
})
export class NotificationsModule { }
