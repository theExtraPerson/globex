import { createHash } from 'crypto';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const DAY_MS = 24 * 60 * 60 * 1000;

async function main() {
  const isProduction = process.env.NODE_ENV === 'production';
  if (isProduction && process.env.SEED_ALLOW_PRODUCTION !== 'true') {
    throw new Error(
      'Production seeding is disabled. Set SEED_ALLOW_PRODUCTION=true only when sample data is intentionally required.',
    );
  }

  const seedPassword =
    process.env.SEED_USER_PASSWORD || (isProduction ? '' : 'GlobexDev!123');
  if (seedPassword.length < 12) {
    throw new Error('SEED_USER_PASSWORD must contain at least 12 characters.');
  }

  const password = await bcrypt.hash(seedPassword, 12);
  const now = new Date();
  const daysFromNow = (days: number) => new Date(now.getTime() + days * DAY_MS);

  console.log('Starting non-destructive database seed...');

  await prisma.$transaction(
    async (tx) => {
      const userSeeds = [
        {
          key: 'admin',
          id: 'user_seed_admin',
          email: 'admin@globex.com',
          name: 'Globex Administrator',
          role: 'ADMIN',
          phone: '+1-555-000-0001',
          company: 'Globex Logistics',
        },
        {
          key: 'dispatcher',
          id: 'user_seed_dispatcher',
          email: 'dispatcher@globex.com',
          name: 'Jordan Dispatcher',
          role: 'DISPATCHER',
          phone: '+1-555-001-0001',
          company: 'Globex Logistics',
        },
        {
          key: 'support',
          id: 'user_seed_support',
          email: 'support@globex.com',
          name: 'Sam Support',
          role: 'SUPPORT',
          phone: '+1-555-002-0001',
          company: 'Globex Logistics',
        },
        {
          key: 'carrier',
          id: 'user_seed_carrier',
          email: 'carrier@globex.com',
          name: 'Casey Carrier',
          role: 'CARRIER',
          phone: '+1-555-003-0001',
          company: 'Globex Partners',
        },
        {
          key: 'customer',
          id: 'user_seed_customer',
          email: 'john.doe@example.com',
          name: 'John Doe',
          role: 'CUSTOMER',
          phone: '+1-555-123-4567',
          company: 'ABC Imports Ltd.',
        },
      ] as const;

      const users: Record<string, { id: string; email: string }> = {};
      for (const seed of userSeeds) {
        users[seed.key] = await tx.user.upsert({
          where: { email: seed.email },
          create: {
            id: seed.id,
            email: seed.email,
            password,
            name: seed.name,
            role: seed.role,
            phone: seed.phone,
            company: seed.company,
            active: true,
          },
          update: {
            name: seed.name,
            role: seed.role,
            phone: seed.phone,
            company: seed.company,
            active: true,
          },
        });
      }

      for (const user of Object.values(users)) {
        await tx.notificationPreference.upsert({
          where: { userId: user.id },
          create: { userId: user.id, email: true, sms: false, push: true },
          update: {},
        });
      }

      const address = await tx.savedAddress.upsert({
        where: { id: 'address_seed_customer_kampala' },
        create: {
          id: 'address_seed_customer_kampala',
          userId: users.customer.id,
          label: 'Kampala Warehouse',
          address: 'Plot 12, Industrial Area',
          city: 'Kampala',
          country: 'UG',
          phone: '+256-700-000-001',
          isDefault: true,
        },
        update: {
          label: 'Kampala Warehouse',
          address: 'Plot 12, Industrial Area',
          city: 'Kampala',
          country: 'UG',
          phone: '+256-700-000-001',
        },
      });

      const airLane = await tx.lane.upsert({
        where: {
          originCountry_destinationCountry_mode: {
            originCountry: 'CA',
            destinationCountry: 'UG',
            mode: 'AIR_FREIGHT',
          },
        },
        create: {
          id: 'lane_ca_ug_air',
          originCity: 'Toronto',
          originCountry: 'CA',
          destinationCity: 'Kampala',
          destinationCountry: 'UG',
          mode: 'AIR_FREIGHT',
          transitDays: 3,
        },
        update: {
          originCity: 'Toronto',
          destinationCity: 'Kampala',
          transitDays: 3,
          active: true,
        },
      });

      const seaLane = await tx.lane.upsert({
        where: {
          originCountry_destinationCountry_mode: {
            originCountry: 'CA',
            destinationCountry: 'UG',
            mode: 'SEA_FREIGHT',
          },
        },
        create: {
          id: 'lane_ca_ug_sea',
          originCity: 'Toronto',
          originCountry: 'CA',
          destinationCity: 'Kampala',
          destinationCountry: 'UG',
          mode: 'SEA_FREIGHT',
          transitDays: 21,
        },
        update: {
          originCity: 'Toronto',
          destinationCity: 'Kampala',
          transitDays: 21,
          active: true,
        },
      });

      for (const rateCard of [
        {
          id: 'rc_ca_ug_air',
          laneId: airLane.id,
          baseRatePerKg: 18,
          minimumCharge: 150,
        },
        {
          id: 'rc_ca_ug_sea',
          laneId: seaLane.id,
          baseRatePerKg: 14,
          minimumCharge: 100,
        },
      ]) {
        await tx.rateCard.upsert({
          where: { id: rateCard.id },
          create: {
            ...rateCard,
            currency: 'CAD',
            fuelSurchargePct: 0.05,
            dimDivisor: 5000,
            validFrom: new Date('2026-01-01T00:00:00.000Z'),
          },
          update: {
            laneId: rateCard.laneId,
            baseRatePerKg: rateCard.baseRatePerKg,
            minimumCharge: rateCard.minimumCharge,
            fuelSurchargePct: 0.05,
            dimDivisor: 5000,
            validUntil: null,
          },
        });
      }

      const carrier = await tx.carrier.upsert({
        where: { code: 'GPX' },
        create: {
          id: 'carrier_seed_globex_partners',
          name: 'Globex Partners',
          code: 'GPX',
          modes: ['SEA_FREIGHT', 'AIR_FREIGHT'],
          email: 'ops@globexpartners.com',
          phone: '+1-555-900-0001',
          active: true,
        },
        update: {
          name: 'Globex Partners',
          modes: ['SEA_FREIGHT', 'AIR_FREIGHT'],
          email: 'ops@globexpartners.com',
          phone: '+1-555-900-0001',
          active: true,
        },
      });

      const shipment = await tx.shipment.upsert({
        where: { trackingNumber: 'GLX-26-SEED1' },
        create: {
          id: 'shipment_seed_ca_ug_001',
          userId: users.customer.id,
          trackingNumber: 'GLX-26-SEED1',
          origin: 'Toronto, Canada',
          destination: 'Kampala, Uganda',
          weight: 1250,
          chargeableWeight: 1250,
          dimensions: '200×150×100 cm',
          description: 'Electronics and machinery parts',
          recipientName: 'John Doe',
          recipientAddress: 'Plot 12, Industrial Area, Kampala',
          recipientPhone: '+256-700-000-001',
          recipientEmail: 'john.doe@example.com',
          specialInstructions: 'Keep pallets dry and upright.',
          deliveryOption: 'DELIVERY',
          deliveryAddressId: address.id,
          hsCode: '850440',
          goodsDescription: 'Power supplies and machinery components',
          originCountry: 'CA',
          incoterm: 'DAP',
          dutiesAmount: 850,
          type: 'SEA_FREIGHT',
          status: 'DELIVERED',
          cadPrice: 18375,
          ugxPrice: 64312500,
          declaredValue: 45000,
          estimatedDelivery: daysFromNow(-1),
          actualDelivery: daysFromNow(-1),
          carrierId: carrier.id,
          laneId: seaLane.id,
        },
        update: {
          userId: users.customer.id,
          deliveryAddressId: address.id,
          carrierId: carrier.id,
          laneId: seaLane.id,
          recipientEmail: 'john.doe@example.com',
          chargeableWeight: 1250,
        },
      });

      await tx.quote.upsert({
        where: { id: 'quote_seed_ca_ug_001' },
        create: {
          id: 'quote_seed_ca_ug_001',
          userId: users.customer.id,
          origin: 'Toronto, Canada',
          destination: 'Kampala, Uganda',
          weight: 1250,
          dimensions: '200×150×100 cm',
          description: 'Electronics and machinery parts',
          type: 'SEA_FREIGHT',
          declaredValue: 45000,
          cadPrice: 18375,
          ugxPrice: 64312500,
          exchangeRate: 3500,
          laneId: seaLane.id,
          status: 'CONVERTED',
          validUntil: daysFromNow(30),
          shipmentId: shipment.id,
        },
        update: {
          shipmentId: shipment.id,
          laneId: seaLane.id,
          status: 'CONVERTED',
        },
      });

      for (const event of [
        {
          id: 'event_seed_received',
          status: 'PENDING',
          location: 'Toronto, Canada',
          notes: 'Shipment received and processed',
          timestamp: daysFromNow(-22),
        },
        {
          id: 'event_seed_dispatched',
          status: 'DISPATCHED',
          location: 'Montreal Port',
          notes: 'Vessel departed from Montreal',
          timestamp: daysFromNow(-19),
        },
        {
          id: 'event_seed_delivered',
          status: 'DELIVERED',
          location: 'Kampala, Uganda',
          notes: 'Shipment delivered to the recipient',
          timestamp: daysFromNow(-1),
        },
      ] as const) {
        await tx.shipmentEvent.upsert({
          where: { id: event.id },
          create: { ...event, shipmentId: shipment.id },
          update: {
            status: event.status,
            location: event.location,
            notes: event.notes,
            timestamp: event.timestamp,
          },
        });
      }

      await tx.shipmentPackage.upsert({
        where: { id: 'package_seed_ca_ug_001' },
        create: {
          id: 'package_seed_ca_ug_001',
          shipmentId: shipment.id,
          pieceCount: 5,
          length: 200,
          width: 150,
          height: 100,
          weight: 1250,
          volumetricWeight: 600,
          description: 'Five secured pallets',
        },
        update: {
          pieceCount: 5,
          weight: 1250,
          volumetricWeight: 600,
          description: 'Five secured pallets',
        },
      });

      await tx.shipmentLeg.upsert({
        where: { id: 'leg_seed_montreal_kampala' },
        create: {
          id: 'leg_seed_montreal_kampala',
          shipmentId: shipment.id,
          carrierId: carrier.id,
          mode: 'SEA_FREIGHT',
          origin: 'Montreal Port, Canada',
          destination: 'Kampala, Uganda',
          departAt: daysFromNow(-19),
          arriveAt: daysFromNow(-1),
          reference: 'GPX-SEED-001',
          sequence: 1,
        },
        update: {
          carrierId: carrier.id,
          departAt: daysFromNow(-19),
          arriveAt: daysFromNow(-1),
          reference: 'GPX-SEED-001',
        },
      });

      await tx.shipmentDocument.upsert({
        where: { id: 'document_seed_commercial_invoice' },
        create: {
          id: 'document_seed_commercial_invoice',
          shipmentId: shipment.id,
          kind: 'COMMERCIAL_INVOICE',
          fileName: 'seed-commercial-invoice.pdf',
          fileUrl: 'https://example.invalid/seed/seed-commercial-invoice.pdf',
          storagePath: 'seed/seed-commercial-invoice.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 128000,
          uploadedById: users.admin.id,
        },
        update: {
          status: 'ACTIVE',
          uploadedById: users.admin.id,
        },
      });

      await tx.podRecord.upsert({
        where: { shipmentId: shipment.id },
        create: {
          id: 'pod_seed_ca_ug_001',
          shipmentId: shipment.id,
          deliveredBy: 'Globex Partners',
          photoUrl: 'https://example.invalid/seed/delivery-photo.jpg',
          signatureUrl: 'https://example.invalid/seed/delivery-signature.png',
          notes: 'Received in good order by John Doe.',
        },
        update: {
          deliveredBy: 'Globex Partners',
          notes: 'Received in good order by John Doe.',
        },
      });

      const invoice = await tx.invoice.upsert({
        where: { id: 'invoice_seed_ca_ug_001' },
        create: {
          id: 'invoice_seed_ca_ug_001',
          userId: users.customer.id,
          shipmentId: shipment.id,
          invoiceNumber: 'INV-2026-00001',
          amount: 18375,
          currency: 'CAD',
          status: 'PAID',
          paymentMethod: 'STRIPE',
          exchangeRate: 3500,
          dueDate: daysFromNow(7),
          paidAt: daysFromNow(-2),
        },
        update: {
          userId: users.customer.id,
          shipmentId: shipment.id,
          amount: 18375,
          exchangeRate: 3500,
        },
      });

      for (const item of [
        {
          id: 'invoice_item_seed_freight',
          description: 'Sea Freight - Toronto to Kampala',
          quantity: 1,
          unitPrice: 17500,
          total: 17500,
        },
        {
          id: 'invoice_item_seed_fuel',
          description: 'Fuel surcharge',
          quantity: 1,
          unitPrice: 875,
          total: 875,
        },
      ]) {
        await tx.invoiceItem.upsert({
          where: { id: item.id },
          create: { ...item, invoiceId: invoice.id },
          update: {
            invoiceId: invoice.id,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.total,
          },
        });
      }

      const payment = await tx.payment.upsert({
        where: { transactionId: 'txn_seed_ca_ug_001' },
        create: {
          id: 'payment_seed_ca_ug_001',
          invoiceId: invoice.id,
          userId: users.customer.id,
          amount: 18375,
          currency: 'CAD',
          status: 'SUCCEEDED',
          provider: 'STRIPE',
          transactionId: 'txn_seed_ca_ug_001',
          receiptNumber: 'RCP-2026-00001',
          metadata: { source: 'idempotent-seed' },
        },
        update: {
          invoiceId: invoice.id,
          userId: users.customer.id,
          amount: 18375,
          status: 'SUCCEEDED',
        },
      });

      await tx.refundRequest.upsert({
        where: { reference: 'RFD-2026-SEED1' },
        create: {
          id: 'refund_seed_ca_ug_001',
          userId: users.customer.id,
          reference: 'RFD-2026-SEED1',
          paymentId: payment.id,
          invoiceId: invoice.id,
          amount: 500,
          currency: 'CAD',
          reason: 'Review of duplicate handling charge.',
          status: 'PENDING',
        },
        update: {
          paymentId: payment.id,
          invoiceId: invoice.id,
          amount: 500,
        },
      });

      await tx.expense.upsert({
        where: { id: 'expense_seed_ca_ug_001' },
        create: {
          id: 'expense_seed_ca_ug_001',
          category: 'FREIGHT',
          description: 'Carrier charges for seeded shipment',
          amount: 4500,
          currency: 'CAD',
          ugxAmount: 15750000,
          vendor: 'Globex Partners',
          incurredAt: daysFromNow(-19),
          shipmentId: shipment.id,
          createdById: users.admin.id,
        },
        update: {
          amount: 4500,
          ugxAmount: 15750000,
          shipmentId: shipment.id,
          createdById: users.admin.id,
        },
      });

      await tx.notification.upsert({
        where: { id: 'notification_seed_delivery' },
        create: {
          id: 'notification_seed_delivery',
          userId: users.customer.id,
          title: 'Shipment Delivered',
          message: 'Your shipment GLX-26-SEED1 has been delivered in Kampala.',
          type: 'SUCCESS',
          channels: ['IN_APP', 'EMAIL'],
          relatedType: 'shipment',
          relatedId: shipment.id,
        },
        update: {
          relatedId: shipment.id,
        },
      });

      for (const template of [
        {
          key: 'shipment_created',
          subject: 'Your shipment {{trackingNumber}} has been created',
          text: 'Your shipment {{trackingNumber}} has been created and is ready for processing.',
        },
        {
          key: 'status_update',
          subject: 'Shipment {{trackingNumber}} status: {{newStatus}}',
          text: 'Your shipment {{trackingNumber}} is now {{newStatus}}.',
        },
        {
          key: 'delivery_reminder',
          subject: 'Shipment {{trackingNumber}} delivery reminder',
          text: 'Your shipment {{trackingNumber}} is approaching its destination.',
        },
        {
          key: 'delivery_confirmed',
          subject: 'Shipment {{trackingNumber}} delivered',
          text: 'Your shipment {{trackingNumber}} has been delivered successfully.',
        },
      ]) {
        await tx.notificationTemplate.upsert({
          where: { key: template.key },
          create: {
            id: `template_seed_${template.key}`,
            ...template,
            html: `<p>${template.text}</p>`,
            active: true,
          },
          update: {
            subject: template.subject,
            text: template.text,
            html: `<p>${template.text}</p>`,
            active: true,
          },
        });
      }

      const shoppingRequest = await tx.shoppingRequest.upsert({
        where: { reference: 'SHOP-26-SEED1' },
        create: {
          id: 'shopping_seed_001',
          reference: 'SHOP-26-SEED1',
          userId: users.customer.id,
          source: 'ONLINE_STORE',
          storeName: 'Example Industrial Supply',
          storeUrl: 'https://example.invalid/store',
          productLink: 'https://example.invalid/store/industrial-scanner',
          itemDescription: 'Industrial barcode scanner',
          quantity: 2,
          specsNotes: 'USB-C, rugged housing',
          estimatedCost: 600,
          currency: 'CAD',
          status: 'QUOTED',
          quotedAmountCad: 750,
          quotedAmountUgx: 2625000,
          quotedAt: daysFromNow(-1),
          quotationNotes: 'Includes procurement and international handling.',
        },
        update: {
          userId: users.customer.id,
          status: 'QUOTED',
          quotedAmountCad: 750,
          quotedAmountUgx: 2625000,
        },
      });

      await tx.shoppingRequestItem.upsert({
        where: { id: 'shopping_item_seed_scanner' },
        create: {
          id: 'shopping_item_seed_scanner',
          requestId: shoppingRequest.id,
          name: 'Industrial barcode scanner',
          url: 'https://example.invalid/store/industrial-scanner',
          quantity: 2,
          unitPrice: 300,
          specsNotes: 'USB-C, rugged housing',
        },
        update: {
          requestId: shoppingRequest.id,
          quantity: 2,
          unitPrice: 300,
        },
      });

      const ticket = await tx.supportTicket.upsert({
        where: { reference: 'TKT-2026-SEED1' },
        create: {
          id: 'ticket_seed_delivery_001',
          userId: users.customer.id,
          reference: 'TKT-2026-SEED1',
          subject: 'Delivery document request',
          category: 'SHIPMENT',
          priority: 'NORMAL',
          status: 'PENDING_CUSTOMER',
          shipmentId: shipment.id,
          contactEmail: users.customer.email,
          assignedToId: users.support.id,
        },
        update: {
          shipmentId: shipment.id,
          assignedToId: users.support.id,
        },
      });

      for (const message of [
        {
          id: 'ticket_message_seed_customer',
          authorId: users.customer.id,
          authorName: 'John Doe',
          authorRole: 'CUSTOMER',
          body: 'Please send a copy of the signed delivery record.',
          internal: false,
        },
        {
          id: 'ticket_message_seed_support',
          authorId: users.support.id,
          authorName: 'Sam Support',
          authorRole: 'SUPPORT',
          body: 'The delivery record is ready for your review.',
          internal: false,
        },
      ]) {
        await tx.ticketMessage.upsert({
          where: { id: message.id },
          create: { ...message, ticketId: ticket.id },
          update: {
            body: message.body,
            authorId: message.authorId,
            authorName: message.authorName,
            authorRole: message.authorRole,
          },
        });
      }

      await tx.claim.upsert({
        where: { reference: 'CLM-2026-SEED1' },
        create: {
          id: 'claim_seed_delay_001',
          userId: users.customer.id,
          reference: 'CLM-2026-SEED1',
          shipmentId: shipment.id,
          type: 'DELAYED',
          status: 'UNDER_REVIEW',
          description: 'Review requested for arrival later than the original estimate.',
          claimedAmount: 750,
          currency: 'CAD',
          evidenceUrls: ['https://example.invalid/seed/delay-evidence.pdf'],
          reviewedById: users.support.id,
          reviewedAt: now,
        },
        update: {
          shipmentId: shipment.id,
          status: 'UNDER_REVIEW',
          reviewedById: users.support.id,
        },
      });

      await tx.rateHistory.upsert({
        where: { id: 'rate_history_seed_cad_ugx' },
        create: {
          id: 'rate_history_seed_cad_ugx',
          pair: 'CAD_UGX',
          rate: 3500,
          source: 'seed',
          createdAt: now,
        },
        update: { rate: 3500, source: 'seed' },
      });

      for (const counter of [
        { id: 'INV-2026', value: 1 },
        { id: 'RCP-2026', value: 1 },
      ]) {
        await tx.counter.upsert({
          where: { id: counter.id },
          create: counter,
          update: {},
        });
      }

      const resetTokenHash = createHash('sha256')
        .update('globex-seed-expired-reset-token')
        .digest('hex');
      await tx.passwordResetToken.upsert({
        where: { tokenHash: resetTokenHash },
        create: {
          id: 'password_reset_seed_expired',
          userId: users.customer.id,
          tokenHash: resetTokenHash,
          expiresAt: daysFromNow(-1),
          usedAt: daysFromNow(-1),
        },
        update: {},
      });

      await tx.auditLog.upsert({
        where: { id: 'audit_seed_completed' },
        create: {
          id: 'audit_seed_completed',
          userId: users.admin.id,
          action: 'DATABASE_SEED',
          resource: 'System',
          resourceId: shipment.id,
          newValues: { source: 'idempotent-seed', shipment: shipment.trackingNumber },
          ipAddress: '127.0.0.1',
          userAgent: 'Globex Prisma seed',
        },
        update: {
          resourceId: shipment.id,
          newValues: { source: 'idempotent-seed', shipment: shipment.trackingNumber },
        },
      });
    },
    { timeout: 60_000 },
  );

  console.log('Database seed completed successfully; existing records were not deleted.');
  console.log('Seeded all user roles and representative records for every Prisma model.');
  if (!isProduction) {
    console.log('Development sign-in: admin@globex.com / GlobexDev!123');
  }
}

main()
  .catch((error) => {
    console.error('Database seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
