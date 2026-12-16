import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data (respect foreign key constraints)
  await prisma.shipmentDocument.deleteMany();
  await prisma.podRecord.deleteMany();
  await prisma.shipmentLeg.deleteMany();
  await prisma.shipmentPackage.deleteMany();
  await prisma.rateCard.deleteMany();
  await prisma.lane.deleteMany();
  await prisma.carrier.deleteMany();
  await prisma.counter.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.shipmentEvent.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.user.deleteMany();

  // Freight primitives: CA->UG lanes with flat rate cards + one carrier
  const [airLane, seaLane] = await Promise.all([
    prisma.lane.create({
      data: {
        id: 'lane_ca_ug_air',
        originCity: 'Toronto', originCountry: 'CA',
        destinationCity: 'Kampala', destinationCountry: 'UG',
        mode: 'AIR_FREIGHT', transitDays: 3,
      },
    }),
    prisma.lane.create({
      data: {
        id: 'lane_ca_ug_sea',
        originCity: 'Toronto', originCountry: 'CA',
        destinationCity: 'Kampala', destinationCountry: 'UG',
        mode: 'SEA_FREIGHT', transitDays: 21,
      },
    }),
  ]);
  await prisma.rateCard.createMany({
    data: [
      { id: 'rc_ca_ug_air', laneId: airLane.id, baseRatePerKg: 14, minimumCharge: 0.01, fuelSurchargePct: 0.05, dimDivisor: 5000, validFrom: new Date() },
      { id: 'rc_ca_ug_sea', laneId: seaLane.id, baseRatePerKg: 14, minimumCharge: 0.01, fuelSurchargePct: 0.05, dimDivisor: 5000, validFrom: new Date() },
    ],
  });
  const carrier = await prisma.carrier.create({
    data: { name: 'Globex Partners', code: 'GPX', modes: ['SEA_FREIGHT', 'AIR_FREIGHT'], email: 'ops@globexpartners.com', active: true },
  });
  console.log('✅ Created lanes, rate cards, carrier', carrier.name);

  // Hash passwords
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const customerPassword = await bcrypt.hash('Customer@123', 10);
  const dispatcherPassword = await bcrypt.hash('Dispatcher@123', 10);

  // Create admin user
  const admin = await prisma.user.create({
    data: {
      email: 'admin@globex.com',
      password: adminPassword,
      name: 'Globex Administrator',
      role: 'ADMIN',
      phone: '+1-555-000-0001',
      company: 'Globex Logistics',
      avatar: 'https://i.pravatar.cc/150?img=1',
      active: true,
    },
  });
  console.log('✅ Created admin user:', admin.email);

  // Create dispatcher user
  const dispatcher = await prisma.user.create({
    data: {
      email: 'dispatcher@globex.com',
      password: dispatcherPassword,
      name: 'John Dispatcher',
      role: 'DISPATCHER',
      phone: '+1-555-001-0001',
      company: 'Globex Logistics',
      avatar: 'https://i.pravatar.cc/150?img=2',
      active: true,
    },
  });
  console.log('✅ Created dispatcher user:', dispatcher.email);

  // Create customer users
  const customer1 = await prisma.user.create({
    data: {
      email: 'john.doe@example.com',
      password: customerPassword,
      name: 'John Doe',
      role: 'CUSTOMER',
      phone: '+1-555-123-4567',
      company: 'ABC Imports Ltd.',
      avatar: 'https://i.pravatar.cc/150?img=3',
      active: true,
    },
  });
  console.log('✅ Created customer user:', customer1.email);

  const customer2 = await prisma.user.create({
    data: {
      email: 'jane.smith@example.com',
      password: customerPassword,
      name: 'Jane Smith',
      role: 'CUSTOMER',
      phone: '+1-555-987-6543',
      company: 'XYZ Trading Inc.',
      avatar: 'https://i.pravatar.cc/150?img=4',
      active: true,
    },
  });
  console.log('✅ Created customer user:', customer2.email);

  // Create sample quotes
  const quote1 = await prisma.quote.create({
    data: {
      userId: customer1.id,
      origin: 'Toronto, Canada',
      destination: 'Kampala, Uganda',
      weight: 1250,
      dimensions: '200×150×100 cm',
      description: 'Electronics and machinery parts',
      type: 'SEA_FREIGHT',
      declaredValue: 45000,
      cadPrice: 17500,
      ugxPrice: 61250000,
      exchangeRate: 3500,
      laneId: seaLane.id,
      status: 'PENDING',
      validUntil: new Date(Date.now() + 48 * 60 * 60 * 1000),
    },
  });
  console.log('✅ Created quote:', quote1.id);

  // Create sample shipment
  const shipment1 = await prisma.shipment.create({
    data: {
      userId: customer1.id,
      trackingNumber: 'GLX-26-SEED1',
      origin: 'Toronto, Canada',
      destination: 'Kampala, Uganda',
      weight: 1250,
      chargeableWeight: 1250, // max(actual 1250, volumetric 200*150*100/5000=600)
      dimensions: '200×150×100 cm',
      description: 'Electronics and machinery parts',
      type: 'SEA_FREIGHT',
      status: 'IN_TRANSIT',
      cadPrice: 17500,
      ugxPrice: 61250000,
      declaredValue: 45000,
      originCountry: 'CA',
      carrierId: carrier.id,
      laneId: seaLane.id,
      estimatedDelivery: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    },
  });
  console.log('✅ Created shipment:', shipment1.trackingNumber);

  // Create shipment events
  await prisma.shipmentEvent.create({
    data: {
      shipmentId: shipment1.id,
      status: 'PENDING',
      location: 'Toronto, Canada',
      notes: 'Shipment received and processed',
      timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.shipmentEvent.create({
    data: {
      shipmentId: shipment1.id,
      status: 'DISPATCHED',
      location: 'Montreal Port',
      notes: 'Vessel departed from Montreal',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.shipmentEvent.create({
    data: {
      shipmentId: shipment1.id,
      status: 'IN_TRANSIT',
      location: 'Atlantic Ocean',
      latitude: 40.7128,
      longitude: -74.006,
      notes: 'In transit across Atlantic',
      timestamp: new Date(),
    },
  });
  console.log('✅ Created shipment events');

  // Create invoice
  const invoice1 = await prisma.invoice.create({
    data: {
      userId: customer1.id,
      shipmentId: shipment1.id,
      amount: 17500,
      currency: 'CAD',
      status: 'PENDING',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            description: 'Sea Freight - Toronto to Kampala',
            quantity: 1,
            unitPrice: 17000,
            total: 17000,
          },
          {
            description: 'Handling & Documentation',
            quantity: 1,
            unitPrice: 500,
            total: 500,
          },
        ],
      },
    },
  });
  console.log('✅ Created invoice:', invoice1.id);

  // Create notifications
  await prisma.notification.create({
    data: {
      userId: customer1.id,
      title: 'Shipment Dispatched',
      message: 'Your shipment GLX-26-SEED1 has been dispatched from Montreal port',
      type: 'SUCCESS',
      channels: ['IN_APP', 'EMAIL'],
      relatedType: 'shipment',
      relatedId: shipment1.id,
    },
  });

  console.log('✅ Created notifications');

  console.log('\n🎉 Database seeding completed successfully!');
  console.log('\n📋 Sample Credentials:');
  console.log('   Admin: admin@globex.com / Admin@123');
  console.log('   Dispatcher: dispatcher@globex.com / Dispatcher@123');
  console.log('   Customer: john.doe@example.com / Customer@123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
