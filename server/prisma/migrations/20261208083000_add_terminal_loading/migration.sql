-- CreateEnum
CREATE TYPE "TerminalLoadingItemStatus" AS ENUM ('PENDING', 'LOADING_IN_PROGRESS', 'PASSED', 'LOADING_COMPLETED');

-- CreateEnum
CREATE TYPE "TerminalLoadingContainerSize" AS ENUM ('FT20', 'FT40');

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "terminalLoadingId" TEXT,
ADD COLUMN     "terminalLoadingItemId" TEXT;

-- CreateTable
CREATE TABLE "TerminalLoading" (
    "id" TEXT NOT NULL,
    "clientId" TEXT,
    "clientName" TEXT NOT NULL,
    "loadingDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isClosed" BOOLEAN NOT NULL DEFAULT false,
    "closedAt" TIMESTAMP(3),
    "createdById" TEXT,
    "closedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TerminalLoading_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TerminalLoadingItem" (
    "id" TEXT NOT NULL,
    "terminalLoadingId" TEXT NOT NULL,
    "shipmentId" TEXT,
    "shipmentNumber" TEXT NOT NULL,
    "frontPlateNumber" TEXT,
    "backPlateNumber" TEXT,
    "status" "TerminalLoadingItemStatus" NOT NULL DEFAULT 'PENDING',
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TerminalLoadingItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TerminalLoadingContainer" (
    "id" TEXT NOT NULL,
    "terminalLoadingItemId" TEXT NOT NULL,
    "containerId" TEXT,
    "containerNumber" TEXT,
    "size" "TerminalLoadingContainerSize" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TerminalLoadingContainer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TerminalLoading_clientId_idx" ON "TerminalLoading"("clientId");

-- CreateIndex
CREATE INDEX "TerminalLoading_loadingDate_idx" ON "TerminalLoading"("loadingDate");

-- CreateIndex
CREATE INDEX "TerminalLoading_isClosed_idx" ON "TerminalLoading"("isClosed");

-- CreateIndex
CREATE INDEX "TerminalLoading_createdById_idx" ON "TerminalLoading"("createdById");

-- CreateIndex
CREATE INDEX "TerminalLoading_closedById_idx" ON "TerminalLoading"("closedById");

-- CreateIndex
CREATE INDEX "TerminalLoadingItem_terminalLoadingId_idx" ON "TerminalLoadingItem"("terminalLoadingId");

-- CreateIndex
CREATE INDEX "TerminalLoadingItem_shipmentId_idx" ON "TerminalLoadingItem"("shipmentId");

-- CreateIndex
CREATE INDEX "TerminalLoadingItem_shipmentNumber_idx" ON "TerminalLoadingItem"("shipmentNumber");

-- CreateIndex
CREATE INDEX "TerminalLoadingItem_status_idx" ON "TerminalLoadingItem"("status");

-- CreateIndex
CREATE INDEX "TerminalLoadingItem_createdAt_idx" ON "TerminalLoadingItem"("createdAt");

-- CreateIndex
CREATE INDEX "TerminalLoadingContainer_terminalLoadingItemId_idx" ON "TerminalLoadingContainer"("terminalLoadingItemId");

-- CreateIndex
CREATE INDEX "TerminalLoadingContainer_containerId_idx" ON "TerminalLoadingContainer"("containerId");

-- CreateIndex
CREATE INDEX "TerminalLoadingContainer_containerNumber_idx" ON "TerminalLoadingContainer"("containerNumber");

-- CreateIndex
CREATE INDEX "TerminalLoadingContainer_size_idx" ON "TerminalLoadingContainer"("size");

-- CreateIndex
CREATE INDEX "Document_terminalLoadingId_idx" ON "Document"("terminalLoadingId");

-- CreateIndex
CREATE INDEX "Document_terminalLoadingItemId_idx" ON "Document"("terminalLoadingItemId");

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_terminalLoadingId_fkey" FOREIGN KEY ("terminalLoadingId") REFERENCES "TerminalLoading"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_terminalLoadingItemId_fkey" FOREIGN KEY ("terminalLoadingItemId") REFERENCES "TerminalLoadingItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TerminalLoading" ADD CONSTRAINT "TerminalLoading_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TerminalLoading" ADD CONSTRAINT "TerminalLoading_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TerminalLoading" ADD CONSTRAINT "TerminalLoading_closedById_fkey" FOREIGN KEY ("closedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TerminalLoadingItem" ADD CONSTRAINT "TerminalLoadingItem_terminalLoadingId_fkey" FOREIGN KEY ("terminalLoadingId") REFERENCES "TerminalLoading"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TerminalLoadingItem" ADD CONSTRAINT "TerminalLoadingItem_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TerminalLoadingContainer" ADD CONSTRAINT "TerminalLoadingContainer_terminalLoadingItemId_fkey" FOREIGN KEY ("terminalLoadingItemId") REFERENCES "TerminalLoadingItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TerminalLoadingContainer" ADD CONSTRAINT "TerminalLoadingContainer_containerId_fkey" FOREIGN KEY ("containerId") REFERENCES "Container"("id") ON DELETE SET NULL ON UPDATE CASCADE;
