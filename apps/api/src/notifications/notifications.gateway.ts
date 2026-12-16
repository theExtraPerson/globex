import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { NotificationService } from './notification.service';
import { ShipmentEventHandler } from './shipment-event.handler';
import { NotificationDatabaseService } from './notification-database.service';
import { Logger, UnauthorizedException } from '@nestjs/common';
import { SocketIONotificationBridge } from './socket-notification.bridge';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

type SocketUser = {
  id: string;
  email: string;
  role: string;
};

@WebSocketGateway({
  cors: {
    origin:
      process.env.SOCKET_IO_CORS_ORIGIN?.split(',') ||
      process.env.CORS_ORIGIN?.split(',') || [
        'http://localhost:5173',
        'http://localhost:5174',
      ],
    credentials: true,
  },
  namespace: '/notifications',
})
export class NotificationsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private logger = new Logger('NotificationsGateway');

  constructor(
    private notificationService: NotificationService,
    private shipmentEventHandler: ShipmentEventHandler,
    private notificationDatabaseService: NotificationDatabaseService,
    private socketBridge: SocketIONotificationBridge,
    private jwtService: JwtService,
    private configService: ConfigService,
    private prisma: PrismaService,
  ) { }

  async afterInit(server: Server) {
    this.socketBridge.initialize(server);

    // Multi-instance realtime: attach the Socket.IO Redis adapter when REDIS_URL is set
    const redisUrl = this.configService.get<string>('REDIS_URL');
    if (redisUrl) {
      try {
        const IORedis = (await import('ioredis')).default;
        const { createAdapter } = await import('@socket.io/redis-adapter');
        const pubClient = new IORedis(redisUrl, { maxRetriesPerRequest: null });
        const subClient = pubClient.duplicate();
        server.adapter(createAdapter(pubClient, subClient));
        this.logger.log('Socket.IO Redis adapter attached');
      } catch (error) {
        this.logger.warn(
          `Redis adapter unavailable, falling back to in-memory: ${error instanceof Error ? error.message : error}`,
        );
      }
    } else {
      this.logger.log('REDIS_URL not set — single-instance in-memory socket adapter');
    }

    this.logger.log('Notifications Gateway initialized');
  }

  async handleConnection(client: Socket) {
    try {
      const user = await this.authenticateClient(client);
      client.data.user = user;
      client.join(user.id);
      this.logger.log(`Client connected: ${client.id} (User: ${user.id})`);
      client.emit('notification:connected', {
        message: 'Connected to notifications gateway',
        socketId: client.id,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.warn(`Socket auth failed for ${client.id}`);
      client.emit('notification:error', {
        message: 'Unauthorized',
      });
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  /**
   * Event: shipment:created
   */
  @SubscribeMessage('shipment:created')
  async handleShipmentCreated(
    client: Socket,
    data: {
      shipmentId: string;
      trackingNumber: string;
      recipientName?: string;
      recipientEmail: string;
      origin: string;
      destination: string;
      estimatedDelivery?: string;
    },
  ) {
    if (!this.ensureStaffAccess(client)) return;

    try {
      this.logger.log(
        `Received shipment:created event: ${data.trackingNumber}`,
      );

      // Send email notification
      await this.shipmentEventHandler.handleShipmentCreated({
        ...data,
        recipientName: data.recipientName || 'Valued Customer',
        timestamp: new Date(),
      });

      // Broadcast to all connected clients
      this.server.emit('shipment:created', {
        ...data,
        serverTimestamp: new Date().toISOString(),
      });

      // Notify sender
      client.emit('notification', {
        type: 'shipment_created',
        message: `Shipment ${data.trackingNumber} has been created`,
        trackingNumber: data.trackingNumber,
        timestamp: new Date().toISOString(),
      });

      this.logger.log(`Shipment created event processed: ${data.trackingNumber}`);
    } catch (error) {
      this.logger.error('Error handling shipment:created:', error);
      client.emit('notification:error', {
        message: 'Failed to process shipment creation',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * Event: shipment:status:updated
   */
  @SubscribeMessage('shipment:status:updated')
  async handleShipmentStatusUpdate(
    client: Socket,
    data: {
      shipmentId: string;
      trackingNumber: string;
      previousStatus: string;
      newStatus: string;
      location?: string;
      origin: string;
      destination: string;
      recipientName?: string;
      recipientEmail: string;
      estimatedDelivery?: string;
    },
  ) {
    if (!this.ensureStaffAccess(client)) return;

    try {
      this.logger.log(
        `Received shipment:status:updated: ${data.trackingNumber} -> ${data.newStatus}`,
      );

      // Send email notification for significant status changes
      await this.shipmentEventHandler.handleShipmentStatusUpdate({
        ...data,
        recipientName: data.recipientName || 'Valued Customer',
        timestamp: new Date(),
      });

      // Broadcast to all connected clients
      this.server.emit('shipment:status:updated', {
        ...data,
        serverTimestamp: new Date().toISOString(),
      });

      // Notify sender
      client.emit('notification', {
        type: 'status_update',
        message: `Shipment ${data.trackingNumber} status changed to ${data.newStatus}`,
        trackingNumber: data.trackingNumber,
        status: data.newStatus,
        location: data.location,
        timestamp: new Date().toISOString(),
      });

      this.logger.log(
        `Status update processed: ${data.trackingNumber} -> ${data.newStatus}`,
      );
    } catch (error) {
      this.logger.error('Error handling shipment:status:updated:', error);
      client.emit('notification:error', {
        message: 'Failed to process status update',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * Event: delivery:reminder
   */
  @SubscribeMessage('delivery:reminder')
  async handleDeliveryReminder(
    client: Socket,
    data: {
      shipmentId: string;
      trackingNumber: string;
      recipientEmail: string;
      origin: string;
      destination: string;
      estimatedDelivery: string;
      hoursUntilDelivery: number;
    },
  ) {
    if (!this.ensureStaffAccess(client)) return;

    try {
      this.logger.log(
        `Received delivery:reminder: ${data.trackingNumber} (${data.hoursUntilDelivery}h)`,
      );

      // Send email reminder for significant time windows
      await this.shipmentEventHandler.handleDeliveryReminder({
        ...data,
        timestamp: new Date(),
      });

      // Broadcast reminder
      this.server.emit('delivery:reminder', {
        ...data,
        serverTimestamp: new Date().toISOString(),
      });

      // Notify sender with pop-up reminder
      client.emit('notification', {
        type: 'delivery_reminder',
        message: `Your shipment ${data.trackingNumber} is arriving in ${data.hoursUntilDelivery} hours`,
        trackingNumber: data.trackingNumber,
        hoursUntilDelivery: data.hoursUntilDelivery,
        timestamp: new Date().toISOString(),
      });

      this.logger.log(
        `Delivery reminder processed: ${data.trackingNumber} (${data.hoursUntilDelivery}h)`,
      );
    } catch (error) {
      this.logger.error('Error handling delivery:reminder:', error);
      client.emit('notification:error', {
        message: 'Failed to process delivery reminder',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * Event: delivery:confirmed
   */
  @SubscribeMessage('delivery:confirmed')
  async handleDeliveryConfirmed(
    client: Socket,
    data: {
      shipmentId: string;
      trackingNumber: string;
      recipientName?: string;
      recipientEmail: string;
      origin: string;
      destination: string;
    },
  ) {
    if (!this.ensureStaffAccess(client)) return;

    try {
      this.logger.log(`Received delivery:confirmed: ${data.trackingNumber}`);

      // Send delivery confirmation email
      await this.shipmentEventHandler.handleDeliveryConfirmed({
        shipmentId: data.shipmentId,
        trackingNumber: data.trackingNumber,
        previousStatus: 'OUT_FOR_DELIVERY',
        newStatus: 'DELIVERED',
        recipientName: data.recipientName,
        recipientEmail: data.recipientEmail,
        origin: data.origin,
        destination: data.destination,
        timestamp: new Date(),
      });

      // Broadcast confirmation
      this.server.emit('delivery:confirmed', {
        ...data,
        serverTimestamp: new Date().toISOString(),
      });

      // Notify sender
      client.emit('notification', {
        type: 'delivery_confirmed',
        message: `Shipment ${data.trackingNumber} has been delivered`,
        trackingNumber: data.trackingNumber,
        timestamp: new Date().toISOString(),
      });

      this.logger.log(`Delivery confirmed: ${data.trackingNumber}`);
    } catch (error) {
      this.logger.error('Error handling delivery:confirmed:', error);
      client.emit('notification:error', {
        message: 'Failed to process delivery confirmation',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * Event: shipments:batch:update
   */
  @SubscribeMessage('shipments:batch:update')
  handleBatchUpdate(
    client: Socket,
    data: {
      shipmentIds: string[];
      status: string;
      location?: string;
    },
  ) {
    if (!this.ensureStaffAccess(client)) return;

    try {
      this.logger.log(
        `Received shipments:batch:update: ${data.shipmentIds.length} items -> ${data.status}`,
      );

      // Broadcast batch update to all connected clients
      this.server.emit('shipments:batch:update', {
        ...data,
        serverTimestamp: new Date().toISOString(),
      });

      client.emit('notification', {
        type: 'batch_update',
        message: `${data.shipmentIds.length} shipments updated to ${data.status}`,
        count: data.shipmentIds.length,
        status: data.status,
        timestamp: new Date().toISOString(),
      });

      this.logger.log(
        `Batch update processed: ${data.shipmentIds.length} shipments`,
      );
    } catch (error) {
      this.logger.error('Error handling shipments:batch:update:', error);
      client.emit('notification:error', {
        message: 'Failed to process batch update',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * Broadcast a notification to all connected clients
   */
  broadcastNotification(event: string, data: any) {
    this.server.emit(event, {
      ...data,
      serverTimestamp: new Date().toISOString(),
    });
  }

  /**
   * Send notification to specific user
   */
  sendToUser(userId: string, event: string, data: any) {
    this.server.to(userId).emit(event, {
      ...data,
      serverTimestamp: new Date().toISOString(),
    });
  }

  private async authenticateClient(client: Socket): Promise<SocketUser> {
    const token = this.getTokenFromClient(client);
    if (!token) throw new UnauthorizedException('Missing token');

    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret) throw new Error('JWT_SECRET is required');

    const payload = this.jwtService.verify<JwtPayload>(token, { secret });

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, active: true },
    });

    if (!user || !user.active) throw new UnauthorizedException('Invalid user');

    return { id: user.id, email: user.email, role: user.role };
  }

  private getTokenFromClient(client: Socket): string | null {
    const authToken = client.handshake.auth?.token;
    if (authToken) return authToken;

    const header = client.handshake.headers?.authorization;
    if (typeof header === 'string' && header.toLowerCase().startsWith('bearer ')) {
      return header.slice(7);
    }

    return null;
  }

  private ensureStaffAccess(client: Socket): boolean {
    const user = client.data.user as SocketUser | undefined;
    if (!user) {
      client.emit('notification:error', { message: 'Unauthorized' });
      return false;
    }

    if (!['ADMIN', 'DISPATCHER'].includes(user.role)) {
      client.emit('notification:error', { message: 'Forbidden' });
      return false;
    }

    return true;
  }
}
