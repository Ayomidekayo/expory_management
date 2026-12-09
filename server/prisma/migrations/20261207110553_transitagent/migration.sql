-- CreateEnum
CREATE TYPE "AgentTransitItemLockSource" AS ENUM ('ADMIN', 'PAYMENT_COMPLETED');

-- CreateEnum
CREATE TYPE "AgentTransitItemLockAction" AS ENUM ('LOCKED', 'UNLOCKED', 'AUTO_LOCKED', 'AUTO_UNLOCKED');

-- CreateEnum
CREATE TYPE "AgentTransitItemEditRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Permission" ADD VALUE 'VIEW_AGENT_TRANSITS';
ALTER TYPE "Permission" ADD VALUE 'VIEW_ALL_AGENT_TRANSITS';
ALTER TYPE "Permission" ADD VALUE 'CREATE_AGENT_TRANSIT';
ALTER TYPE "Permission" ADD VALUE 'CREATE_AGENT_TRANSIT_ITEM';
ALTER TYPE "Permission" ADD VALUE 'EDIT_AGENT_TRANSIT';
ALTER TYPE "Permission" ADD VALUE 'DELETE_AGENT_TRANSIT';
ALTER TYPE "Permission" ADD VALUE 'DELETE_AGENT_TRANSIT_ITEM';
ALTER TYPE "Permission" ADD VALUE 'REQUEST_AGENT_TRANSIT_ITEM_EDIT';
ALTER TYPE "Permission" ADD VALUE 'REVIEW_AGENT_TRANSIT_ITEM_EDITS';
ALTER TYPE "Permission" ADD VALUE 'VIEW_AGENT_TRANSIT_PAYMENTS';
ALTER TYPE "Permission" ADD VALUE 'MANAGE_AGENT_TRANSIT_PAYMENTS';
ALTER TYPE "Permission" ADD VALUE 'MANAGE_AGENT_TRANSIT_ITEM_LOCKS';
ALTER TYPE "Permission" ADD VALUE 'UPLOAD_AGENT_TRANSIT_DOCUMENT';
ALTER TYPE "Permission" ADD VALUE 'DELETE_AGENT_TRANSIT_DOCUMENT';

-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'AGENT';

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "agentTransitId" TEXT,
ADD COLUMN     "agentTransitItemId" TEXT,
ADD COLUMN     "gateMovementId" TEXT,
ADD COLUMN     "transitMovementId" TEXT,
ADD COLUMN     "transportId" TEXT,
ADD COLUMN     "transporterId" TEXT,
ADD COLUMN     "uploadedById" TEXT;

-- CreateTable
CREATE TABLE "AgentTransit" (
    "id" TEXT NOT NULL,
    "shipmentId" TEXT,
    "shipmentName" TEXT,
    "shipmentNumber" TEXT,
    "shipmentNote" TEXT,
    "goodsName" TEXT NOT NULL,
    "goodsDescription" TEXT,
    "ownerName" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "transitDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgentTransit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentTransitItem" (
    "id" TEXT NOT NULL,
    "agentTransitId" TEXT NOT NULL,
    "transitNumber" TEXT NOT NULL,
    "itemType" "TransportItemType" NOT NULL,
    "containerId" TEXT,
    "containerName" TEXT,
    "containerNumber" TEXT,
    "sealNumber" TEXT,
    "containerType" "ContainerType",
    "containerSize" "ContainerSize",
    "truckName" TEXT,
    "frontPlateNumber" TEXT,
    "backPlateNumber" TEXT,
    "origin" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "transportMode" "TransportMode" NOT NULL,
    "transporter" TEXT,
    "transitInvoice" TEXT,
    "agentNumber" TEXT,
    "exporterNumber" TEXT,
    "wibNumber" TEXT,
    "quantity" DECIMAL(18,2),
    "description" TEXT,
    "unitPrice" DECIMAL(18,2),
    "totalPrice" DECIMAL(18,2) NOT NULL,
    "currency" "Currency" NOT NULL DEFAULT 'NGN',
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "lockedAt" TIMESTAMP(3),
    "lockedById" TEXT,
    "lockSource" "AgentTransitItemLockSource",
    "lockReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgentTransitItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentTransitPayment" (
    "id" TEXT NOT NULL,
    "agentTransitItemId" TEXT NOT NULL,
    "recordedById" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "paymentType" "ItemPaymentType" NOT NULL,
    "paymentDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paymentMethod" TEXT,
    "reference" TEXT,
    "description" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgentTransitPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentTransitItemLockEvent" (
    "id" TEXT NOT NULL,
    "agentTransitItemId" TEXT NOT NULL,
    "actorUserId" TEXT,
    "action" "AgentTransitItemLockAction" NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentTransitItemLockEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentTransitItemEditRequest" (
    "id" TEXT NOT NULL,
    "agentTransitItemId" TEXT NOT NULL,
    "requestedById" TEXT NOT NULL,
    "reviewedById" TEXT,
    "requestedChanges" JSONB NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "AgentTransitItemEditRequestStatus" NOT NULL DEFAULT 'PENDING',
    "reviewerNote" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AgentTransitItemEditRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AgentTransit_agentId_idx" ON "AgentTransit"("agentId");

-- CreateIndex
CREATE INDEX "AgentTransit_shipmentId_idx" ON "AgentTransit"("shipmentId");

-- CreateIndex
CREATE INDEX "AgentTransit_shipmentNumber_idx" ON "AgentTransit"("shipmentNumber");

-- CreateIndex
CREATE INDEX "AgentTransit_transitDate_idx" ON "AgentTransit"("transitDate");

-- CreateIndex
CREATE INDEX "AgentTransit_createdAt_idx" ON "AgentTransit"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AgentTransitItem_transitNumber_key" ON "AgentTransitItem"("transitNumber");

-- CreateIndex
CREATE INDEX "AgentTransitItem_agentTransitId_idx" ON "AgentTransitItem"("agentTransitId");

-- CreateIndex
CREATE INDEX "AgentTransitItem_containerId_idx" ON "AgentTransitItem"("containerId");

-- CreateIndex
CREATE INDEX "AgentTransitItem_itemType_idx" ON "AgentTransitItem"("itemType");

-- CreateIndex
CREATE INDEX "AgentTransitItem_origin_destination_idx" ON "AgentTransitItem"("origin", "destination");

-- CreateIndex
CREATE INDEX "AgentTransitItem_transportMode_idx" ON "AgentTransitItem"("transportMode");

-- CreateIndex
CREATE INDEX "AgentTransitItem_paymentStatus_idx" ON "AgentTransitItem"("paymentStatus");

-- CreateIndex
CREATE INDEX "AgentTransitItem_isLocked_idx" ON "AgentTransitItem"("isLocked");

-- CreateIndex
CREATE INDEX "AgentTransitItem_lockedById_idx" ON "AgentTransitItem"("lockedById");

-- CreateIndex
CREATE INDEX "AgentTransitItem_createdAt_idx" ON "AgentTransitItem"("createdAt");

-- CreateIndex
CREATE INDEX "AgentTransitPayment_agentTransitItemId_idx" ON "AgentTransitPayment"("agentTransitItemId");

-- CreateIndex
CREATE INDEX "AgentTransitPayment_paymentDate_idx" ON "AgentTransitPayment"("paymentDate");

-- CreateIndex
CREATE INDEX "AgentTransitPayment_recordedById_idx" ON "AgentTransitPayment"("recordedById");

-- CreateIndex
CREATE INDEX "AgentTransitItemLockEvent_agentTransitItemId_createdAt_idx" ON "AgentTransitItemLockEvent"("agentTransitItemId", "createdAt");

-- CreateIndex
CREATE INDEX "AgentTransitItemLockEvent_actorUserId_idx" ON "AgentTransitItemLockEvent"("actorUserId");

-- CreateIndex
CREATE INDEX "AgentTransitItemLockEvent_action_idx" ON "AgentTransitItemLockEvent"("action");

-- CreateIndex
CREATE INDEX "AgentTransitItemEditRequest_agentTransitItemId_status_idx" ON "AgentTransitItemEditRequest"("agentTransitItemId", "status");

-- CreateIndex
CREATE INDEX "AgentTransitItemEditRequest_requestedById_createdAt_idx" ON "AgentTransitItemEditRequest"("requestedById", "createdAt");

-- CreateIndex
CREATE INDEX "AgentTransitItemEditRequest_reviewedById_idx" ON "AgentTransitItemEditRequest"("reviewedById");

-- CreateIndex
CREATE INDEX "Document_agentTransitId_idx" ON "Document"("agentTransitId");

-- CreateIndex
CREATE INDEX "Document_agentTransitItemId_idx" ON "Document"("agentTransitItemId");

-- CreateIndex
CREATE INDEX "Document_transportId_idx" ON "Document"("transportId");

-- CreateIndex
CREATE INDEX "Document_transporterId_idx" ON "Document"("transporterId");

-- CreateIndex
CREATE INDEX "Document_transitMovementId_idx" ON "Document"("transitMovementId");

-- CreateIndex
CREATE INDEX "Document_gateMovementId_idx" ON "Document"("gateMovementId");

-- CreateIndex
CREATE INDEX "Document_uploadedById_idx" ON "Document"("uploadedById");

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_agentTransitId_fkey" FOREIGN KEY ("agentTransitId") REFERENCES "AgentTransit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_agentTransitItemId_fkey" FOREIGN KEY ("agentTransitItemId") REFERENCES "AgentTransitItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_transportId_fkey" FOREIGN KEY ("transportId") REFERENCES "Transport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_transporterId_fkey" FOREIGN KEY ("transporterId") REFERENCES "Transporter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_transitMovementId_fkey" FOREIGN KEY ("transitMovementId") REFERENCES "TransitMovement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_gateMovementId_fkey" FOREIGN KEY ("gateMovementId") REFERENCES "GateMovement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransit" ADD CONSTRAINT "AgentTransit_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransit" ADD CONSTRAINT "AgentTransit_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransitItem" ADD CONSTRAINT "AgentTransitItem_agentTransitId_fkey" FOREIGN KEY ("agentTransitId") REFERENCES "AgentTransit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransitItem" ADD CONSTRAINT "AgentTransitItem_containerId_fkey" FOREIGN KEY ("containerId") REFERENCES "Container"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransitItem" ADD CONSTRAINT "AgentTransitItem_lockedById_fkey" FOREIGN KEY ("lockedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransitPayment" ADD CONSTRAINT "AgentTransitPayment_agentTransitItemId_fkey" FOREIGN KEY ("agentTransitItemId") REFERENCES "AgentTransitItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransitPayment" ADD CONSTRAINT "AgentTransitPayment_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransitItemLockEvent" ADD CONSTRAINT "AgentTransitItemLockEvent_agentTransitItemId_fkey" FOREIGN KEY ("agentTransitItemId") REFERENCES "AgentTransitItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransitItemLockEvent" ADD CONSTRAINT "AgentTransitItemLockEvent_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransitItemEditRequest" ADD CONSTRAINT "AgentTransitItemEditRequest_agentTransitItemId_fkey" FOREIGN KEY ("agentTransitItemId") REFERENCES "AgentTransitItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransitItemEditRequest" ADD CONSTRAINT "AgentTransitItemEditRequest_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentTransitItemEditRequest" ADD CONSTRAINT "AgentTransitItemEditRequest_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
