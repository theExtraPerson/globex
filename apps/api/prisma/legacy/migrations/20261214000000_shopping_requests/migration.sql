-- CreateEnum
CREATE TYPE "ShoppingSource" AS ENUM ('ONLINE_STORE', 'PHYSICAL_STORE', 'ANY');

-- CreateEnum
CREATE TYPE "ShoppingRequestStatus" AS ENUM ('SUBMITTED', 'REVIEWING', 'QUOTED', 'APPROVED', 'PURCHASING', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "ShoppingRequest" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "source" "ShoppingSource" NOT NULL DEFAULT 'ONLINE_STORE',
    "storeName" TEXT,
    "storeUrl" TEXT,
    "productLink" TEXT,
    "itemDescription" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "specsNotes" TEXT,
    "photoUrl" TEXT,
    "estimatedCost" DECIMAL(18,2),
    "currency" TEXT NOT NULL DEFAULT 'CAD',
    "status" "ShoppingRequestStatus" NOT NULL DEFAULT 'SUBMITTED',
    "quotedAmountCad" DECIMAL(18,2),
    "quotedAmountUgx" DECIMAL(18,2),
    "quotedAt" TIMESTAMP(3),
    "quotationNotes" TEXT,
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShoppingRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShoppingRequestItem" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitPrice" DECIMAL(18,2),
    "specsNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShoppingRequestItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ShoppingRequest_reference_key" ON "ShoppingRequest"("reference");

-- CreateIndex
CREATE INDEX "ShoppingRequest_userId_idx" ON "ShoppingRequest"("userId");

-- CreateIndex
CREATE INDEX "ShoppingRequest_status_idx" ON "ShoppingRequest"("status");

-- CreateIndex
CREATE INDEX "ShoppingRequest_createdAt_idx" ON "ShoppingRequest"("createdAt");

-- CreateIndex
CREATE INDEX "ShoppingRequestItem_requestId_idx" ON "ShoppingRequestItem"("requestId");

-- AddForeignKey
ALTER TABLE "ShoppingRequest" ADD CONSTRAINT "ShoppingRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShoppingRequestItem" ADD CONSTRAINT "ShoppingRequestItem_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "ShoppingRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
