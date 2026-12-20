-- Freight Platform Core (Plan Phase 2 + Phase 3)
-- Money/weight to DECIMAL, lane/rate-card/carrier/document/POD/audit primitives,
-- customs fields, PARTIALLY_PAID, Counter for atomic invoice numbers.
-- Apply with `prisma migrate deploy` (see ../README.md for baselining).

-- CreateEnum
CREATE TYPE "Incoterm" AS ENUM ('EXW', 'FCA', 'CPT', 'CFR', 'CIF', 'DAP', 'DDP');

-- CreateEnum
CREATE TYPE "DocumentKind" AS ENUM ('BILL_OF_LADING', 'COMMERCIAL_INVOICE', 'CUSTOMS_DECLARATION', 'PACKING_LIST', 'POD', 'OTHER');

-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('ACTIVE', 'SUPERSEDED', 'VOID');

-- AlterEnum
ALTER TYPE "InvoiceStatus" ADD VALUE 'PARTIALLY_PAID';

-- AlterTable: Quote (type/declaredValue/exchangeRate/laneId + Decimal money)
-- exchangeRate gets a temporary DEFAULT so existing rows can be backfilled,
-- then the DEFAULT is dropped so Prisma state stays clean.
ALTER TABLE "Quote" ADD COLUMN     "declaredValue" DECIMAL(18,2),
ADD COLUMN     "exchangeRate" DECIMAL(12,4) NOT NULL DEFAULT 3800,
ADD COLUMN     "laneId" TEXT,
ADD COLUMN     "type" "ShipmentType" NOT NULL DEFAULT 'SEA_FREIGHT',
ALTER COLUMN "weight" SET DATA TYPE DECIMAL(12,3),
ALTER COLUMN "cadPrice" SET DATA TYPE DECIMAL(18,2),
ALTER COLUMN "ugxPrice" SET DATA TYPE DECIMAL(18,2);

UPDATE "Quote" SET "exchangeRate" = ROUND("ugxPrice" / NULLIF("cadPrice", 0), 4)
WHERE "cadPrice" IS NOT NULL AND "cadPrice" <> 0;

ALTER TABLE "Quote" ALTER COLUMN "exchangeRate" DROP DEFAULT;

-- AlterTable: Shipment (chargeable weight, customs fields, carrier/lane links, Decimal money)
ALTER TABLE "Shipment" ADD COLUMN     "carrierId" TEXT,
ADD COLUMN     "chargeableWeight" DECIMAL(12,3),
ADD COLUMN     "declaredValue" DECIMAL(18,2),
ADD COLUMN     "dutiesAmount" DECIMAL(18,2),
ADD COLUMN     "goodsDescription" TEXT,
ADD COLUMN     "hsCode" TEXT,
ADD COLUMN     "incoterm" "Incoterm",
ADD COLUMN     "laneId" TEXT,
ADD COLUMN     "originCountry" TEXT,
ALTER COLUMN "weight" SET DATA TYPE DECIMAL(12,3),
ALTER COLUMN "cadPrice" SET DATA TYPE DECIMAL(18,2),
ALTER COLUMN "ugxPrice" SET DATA TYPE DECIMAL(18,2);

-- Chargeable weight defaults to actual weight until packages are registered
UPDATE "Shipment" SET "chargeableWeight" = "weight" WHERE "chargeableWeight" IS NULL;

-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN     "exchangeRate" DECIMAL(12,4),
ALTER COLUMN "amount" SET DATA TYPE DECIMAL(18,2);

-- AlterTable
ALTER TABLE "InvoiceItem" ALTER COLUMN "unitPrice" SET DATA TYPE DECIMAL(18,2),
ALTER COLUMN "total" SET DATA TYPE DECIMAL(18,2);

-- AlterTable
ALTER TABLE "Payment" ALTER COLUMN "amount" SET DATA TYPE DECIMAL(18,2);

-- CreateTable
CREATE TABLE "ShipmentPackage" (
    "id" TEXT NOT NULL,
    "shipmentId" TEXT NOT NULL,
    "pieceCount" INTEGER NOT NULL DEFAULT 1,
    "length" DECIMAL(12,2) NOT NULL,
    "width" DECIMAL(12,2) NOT NULL,
    "height" DECIMAL(12,2) NOT NULL,
    "weight" DECIMAL(12,3) NOT NULL,
    "volumetricWeight" DECIMAL(12,3),
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShipmentPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lane" (
    "id" TEXT NOT NULL,
    "originCity" TEXT,
    "originCountry" TEXT NOT NULL,
    "destinationCity" TEXT,
    "destinationCountry" TEXT NOT NULL,
    "mode" "ShipmentType" NOT NULL,
    "transitDays" INTEGER NOT NULL DEFAULT 14,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lane_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateCard" (
    "id" TEXT NOT NULL,
    "laneId" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'CAD',
    "baseRatePerKg" DECIMAL(12,2) NOT NULL,
    "minimumCharge" DECIMAL(18,2) NOT NULL,
    "fuelSurchargePct" DECIMAL(6,4) NOT NULL,
    "dimDivisor" INTEGER NOT NULL DEFAULT 5000,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateCard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Carrier" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "modes" "ShipmentType"[],
    "email" TEXT,
    "phone" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Carrier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShipmentLeg" (
    "id" TEXT NOT NULL,
    "shipmentId" TEXT NOT NULL,
    "carrierId" TEXT,
    "mode" "ShipmentType" NOT NULL,
    "origin" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "departAt" TIMESTAMP(3),
    "arriveAt" TIMESTAMP(3),
    "reference" TEXT,
    "sequence" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShipmentLeg_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShipmentDocument" (
    "id" TEXT NOT NULL,
    "shipmentId" TEXT NOT NULL,
    "kind" "DocumentKind" NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "storagePath" TEXT,
    "mimeType" TEXT,
    "sizeBytes" INTEGER,
    "status" "DocumentStatus" NOT NULL DEFAULT 'ACTIVE',
    "uploadedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShipmentDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PodRecord" (
    "id" TEXT NOT NULL,
    "shipmentId" TEXT NOT NULL,
    "deliveredBy" TEXT,
    "photoUrl" TEXT,
    "signatureUrl" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PodRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationTemplate" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "html" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NotificationTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateHistory" (
    "id" TEXT NOT NULL,
    "pair" TEXT NOT NULL,
    "rate" DECIMAL(12,4) NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'manual',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RateHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable: atomic sequence for invoice numbers (INV-YYYY)
CREATE TABLE "Counter" (
    "id" TEXT NOT NULL,
    "value" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Counter_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ShipmentPackage_shipmentId_idx" ON "ShipmentPackage"("shipmentId");

-- CreateIndex
CREATE INDEX "Lane_active_idx" ON "Lane"("active");

-- CreateIndex
CREATE UNIQUE INDEX "Lane_originCountry_destinationCountry_mode_key" ON "Lane"("originCountry", "destinationCountry", "mode");

-- CreateIndex
CREATE INDEX "RateCard_laneId_validFrom_idx" ON "RateCard"("laneId", "validFrom");

-- CreateIndex
CREATE UNIQUE INDEX "Carrier_name_key" ON "Carrier"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Carrier_code_key" ON "Carrier"("code");

-- CreateIndex
CREATE INDEX "ShipmentLeg_shipmentId_idx" ON "ShipmentLeg"("shipmentId");

-- CreateIndex
CREATE INDEX "ShipmentLeg_carrierId_idx" ON "ShipmentLeg"("carrierId");

-- CreateIndex
CREATE INDEX "ShipmentDocument_shipmentId_idx" ON "ShipmentDocument"("shipmentId");

-- CreateIndex
CREATE INDEX "ShipmentDocument_kind_idx" ON "ShipmentDocument"("kind");

-- CreateIndex
CREATE UNIQUE INDEX "PodRecord_shipmentId_key" ON "PodRecord"("shipmentId");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationTemplate_key_key" ON "NotificationTemplate"("key");

-- CreateIndex
CREATE INDEX "RateHistory_pair_createdAt_idx" ON "RateHistory"("pair", "createdAt");

-- CreateIndex
CREATE INDEX "Quote_laneId_idx" ON "Quote"("laneId");

-- CreateIndex
CREATE INDEX "Shipment_carrierId_idx" ON "Shipment"("carrierId");

-- CreateIndex
CREATE INDEX "Shipment_laneId_idx" ON "Shipment"("laneId");

-- AddForeignKey
ALTER TABLE "Quote" ADD CONSTRAINT "Quote_laneId_fkey" FOREIGN KEY ("laneId") REFERENCES "Lane"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_laneId_fkey" FOREIGN KEY ("laneId") REFERENCES "Lane"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShipmentPackage" ADD CONSTRAINT "ShipmentPackage_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RateCard" ADD CONSTRAINT "RateCard_laneId_fkey" FOREIGN KEY ("laneId") REFERENCES "Lane"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShipmentLeg" ADD CONSTRAINT "ShipmentLeg_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShipmentLeg" ADD CONSTRAINT "ShipmentLeg_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShipmentDocument" ADD CONSTRAINT "ShipmentDocument_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShipmentDocument" ADD CONSTRAINT "ShipmentDocument_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PodRecord" ADD CONSTRAINT "PodRecord_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Historical in-app notification table creation; retained for archive only.
CREATE TABLE IF NOT EXISTS "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "relatedType" TEXT,
    "relatedId" TEXT,
    "channels" TEXT[] DEFAULT ARRAY['IN_APP']::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

DO $$ BEGIN
    ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS "Notification_userId_idx" ON "Notification"("userId");
CREATE INDEX IF NOT EXISTS "Notification_read_idx" ON "Notification"("read");

-- ============================================================
-- Data migration (Plan "Data migration steps")
-- ============================================================

-- 1. Historical ACCEPTED quotes that already produced a shipment are CONVERTED
UPDATE "Quote" SET "status" = 'CONVERTED'
WHERE "status" = 'ACCEPTED' AND "shipmentId" IS NOT NULL;

-- 2. Default CA->UG lanes + rate cards reproducing today's flat 14 CAD/kg
--    (fuel 5%, negligible minimum) so behavior is identical until edited.
INSERT INTO "Lane" ("id", "originCity", "originCountry", "destinationCity", "destinationCountry", "mode", "transitDays", "active", "updatedAt")
VALUES
  ('lane_ca_ug_air', 'Toronto', 'CA', 'Kampala', 'UG', 'AIR_FREIGHT', 3, true, now()),
  ('lane_ca_ug_sea', 'Toronto', 'CA', 'Kampala', 'UG', 'SEA_FREIGHT', 21, true, now()),
  ('lane_ca_ug_road', 'Toronto', 'CA', 'Kampala', 'UG', 'ROAD_TRANSPORT', 7, true, now())
ON CONFLICT ("originCountry", "destinationCountry", "mode") DO NOTHING;

INSERT INTO "RateCard" ("id", "laneId", "currency", "baseRatePerKg", "minimumCharge", "fuelSurchargePct", "dimDivisor", "validFrom", "updatedAt")
VALUES
  ('rc_ca_ug_air', 'lane_ca_ug_air', 'CAD', 14.00, 0.01, 0.0500, 5000, now(), now()),
  ('rc_ca_ug_sea', 'lane_ca_ug_sea', 'CAD', 14.00, 0.01, 0.0500, 5000, now(), now()),
  ('rc_ca_ug_road', 'lane_ca_ug_road', 'CAD', 14.00, 0.01, 0.0500, 5000, now(), now())
ON CONFLICT ("id") DO NOTHING;

-- 3. Seed the invoice counter from the highest existing INV number this year
INSERT INTO "Counter" ("id", "value", "updatedAt")
SELECT 'INV-' || to_char(now(), 'YYYY'),
       COALESCE(MAX(SUBSTRING("invoiceNumber" FROM 9 FOR 5)::INT), 0),
       now()
FROM "Invoice"
WHERE "invoiceNumber" LIKE 'INV-' || to_char(now(), 'YYYY') || '-%'
ON CONFLICT ("id") DO NOTHING;
