import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ShipmentEventsService } from './shipment-events.service';
import { ShipmentStatus } from '@prisma/client';

describe('ShipmentEventsService', () => {
  let service: ShipmentEventsService;
  let prisma: any;
  let socketBridge: any;

  const baseShipment = {
    id: 'ship-1',
    trackingNumber: 'GLX-26-ABC12',
    status: ShipmentStatus.CONFIRMED,
    origin: 'Toronto, CA',
    destination: 'Kampala, UG',
    userId: 'user-1',
    estimatedDelivery: null,
    recipientName: 'Jane',
    user: { id: 'user-1', email: 'jane@example.com', name: 'Jane' },
  };

  beforeEach(() => {
    prisma = {
      shipment: {
        findUnique: jest.fn().mockResolvedValue({ ...baseShipment }),
        update: jest.fn().mockResolvedValue({}),
      },
      shipmentEvent: {
        create: jest.fn().mockImplementation(({ data }) =>
          Promise.resolve({ id: 'evt-1', timestamp: new Date(), ...data }),
        ),
        findMany: jest.fn().mockResolvedValue([]),
      },
      podRecord: { upsert: jest.fn().mockResolvedValue({}) },
      notification: { create: jest.fn().mockResolvedValue({}) },
      auditLog: { create: jest.fn().mockResolvedValue({}) },
    };
    socketBridge = { emitShipmentUpdate: jest.fn().mockResolvedValue(undefined) };
    service = new ShipmentEventsService(prisma, socketBridge);
  });

  describe('transition matrix', () => {
    it('exposes the documented valid next statuses', () => {
      expect(service.getValidNextStatuses(ShipmentStatus.PENDING)).toEqual([
        ShipmentStatus.CONFIRMED,
        ShipmentStatus.CANCELLED,
      ]);
      expect(service.getValidNextStatuses(ShipmentStatus.CONFIRMED)).toEqual([
        ShipmentStatus.PACKED,
        ShipmentStatus.CANCELLED,
      ]);
      expect(service.getValidNextStatuses(ShipmentStatus.PACKED)).toEqual([
        ShipmentStatus.DISPATCHED,
        ShipmentStatus.CANCELLED,
      ]);
      expect(service.getValidNextStatuses(ShipmentStatus.DISPATCHED)).toEqual([
        ShipmentStatus.IN_TRANSIT,
        ShipmentStatus.CUSTOMS_CLEARANCE,
      ]);
      expect(service.getValidNextStatuses(ShipmentStatus.IN_TRANSIT)).toEqual([
        ShipmentStatus.CUSTOMS_CLEARANCE,
        ShipmentStatus.OUT_FOR_DELIVERY,
      ]);
      expect(service.getValidNextStatuses(ShipmentStatus.CUSTOMS_CLEARANCE)).toEqual([
        ShipmentStatus.IN_TRANSIT,
        ShipmentStatus.OUT_FOR_DELIVERY,
      ]);
      expect(service.getValidNextStatuses(ShipmentStatus.OUT_FOR_DELIVERY)).toEqual([
        ShipmentStatus.DELIVERED,
      ]);
    });

    it('treats DELIVERED and CANCELLED as terminal', () => {
      expect(service.getValidNextStatuses(ShipmentStatus.DELIVERED)).toEqual([]);
      expect(service.getValidNextStatuses(ShipmentStatus.CANCELLED)).toEqual([]);
    });

    it('rejects skipped transitions (CONFIRMED -> DELIVERED)', async () => {
      await expect(
        service.updateStatus('ship-1', { status: ShipmentStatus.DELIVERED } as any),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.shipment.update).not.toHaveBeenCalled();
    });

    it('rejects backwards transitions (CONFIRMED -> PENDING)', async () => {
      await expect(
        service.updateStatus('ship-1', { status: ShipmentStatus.PENDING } as any),
      ).rejects.toThrow(/Cannot transition from CONFIRMED to PENDING/);
    });

    it('throws NotFound for unknown shipments', async () => {
      prisma.shipment.findUnique.mockResolvedValue(null);
      await expect(
        service.updateStatus('missing', { status: ShipmentStatus.PACKED } as any),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus side effects', () => {
    it('persists status, event, in-app notification and realtime dispatch', async () => {
      await service.updateStatus(
        'ship-1',
        { status: ShipmentStatus.PACKED, location: 'YYZ Hub' } as any,
        { userId: 'admin-1' },
      );

      expect(prisma.shipment.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'ship-1' },
          data: expect.objectContaining({ status: ShipmentStatus.PACKED }),
        }),
      );
      expect(prisma.shipmentEvent.create).toHaveBeenCalled();
      expect(prisma.notification.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ userId: 'user-1', type: 'INFO' }),
        }),
      );
      expect(socketBridge.emitShipmentUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          previousStatus: ShipmentStatus.CONFIRMED,
          newStatus: ShipmentStatus.PACKED,
        }),
      );
      expect(prisma.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'admin-1',
            action: 'SHIPMENT_STATUS_UPDATE',
            resourceId: 'ship-1',
          }),
        }),
      );
    });

    it('records POD and actualDelivery on DELIVERED', async () => {
      prisma.shipment.findUnique.mockResolvedValue({
        ...baseShipment,
        status: ShipmentStatus.OUT_FOR_DELIVERY,
      });

      await service.updateStatus('ship-1', {
        status: ShipmentStatus.DELIVERED,
        pod: { deliveredBy: 'John K.', photoUrl: 'https://cdn/p1.jpg' },
      } as any);

      expect(prisma.shipment.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: ShipmentStatus.DELIVERED,
            actualDelivery: expect.any(Date),
          }),
        }),
      );
      expect(prisma.podRecord.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { shipmentId: 'ship-1' },
          create: expect.objectContaining({ deliveredBy: 'John K.' }),
        }),
      );
      expect(prisma.notification.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ type: 'SUCCESS' }),
        }),
      );
    });

    it('still succeeds when realtime dispatch fails (best effort)', async () => {
      socketBridge.emitShipmentUpdate.mockRejectedValue(new Error('socket down'));

      const result = await service.updateStatus('ship-1', {
        status: ShipmentStatus.PACKED,
      } as any);

      expect(result.status).toBe(ShipmentStatus.PACKED);
      expect(prisma.shipment.update).toHaveBeenCalled();
    });

    it('skips audit log when no actor is provided', async () => {
      await service.updateStatus('ship-1', { status: ShipmentStatus.PACKED } as any);
      expect(prisma.auditLog.create).not.toHaveBeenCalled();
    });
  });
});
