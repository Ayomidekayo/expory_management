/*
  Warnings:

  - You are about to drop the column `goodsDescription` on the `AgentTransit` table. All the data in the column will be lost.
  - You are about to drop the column `remarks` on the `AgentTransit` table. All the data in the column will be lost.
  - You are about to drop the column `shipmentId` on the `AgentTransit` table. All the data in the column will be lost.
  - You are about to drop the column `shipmentName` on the `AgentTransit` table. All the data in the column will be lost.
  - You are about to drop the column `shipmentNote` on the `AgentTransit` table. All the data in the column will be lost.
  - You are about to drop the column `exporterNumber` on the `AgentTransitItem` table. All the data in the column will be lost.
  - You are about to drop the column `wibNumber` on the `AgentTransitItem` table. All the data in the column will be lost.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Currency" ADD VALUE 'GBP';
ALTER TYPE "Currency" ADD VALUE 'GHS';
ALTER TYPE "Currency" ADD VALUE 'XOF';
ALTER TYPE "Currency" ADD VALUE 'XAF';
ALTER TYPE "Currency" ADD VALUE 'CNY';
ALTER TYPE "Currency" ADD VALUE 'AED';
ALTER TYPE "Currency" ADD VALUE 'ZAR';
ALTER TYPE "Currency" ADD VALUE 'CAD';
ALTER TYPE "Currency" ADD VALUE 'AUD';
ALTER TYPE "Currency" ADD VALUE 'JPY';
ALTER TYPE "Currency" ADD VALUE 'CHF';
ALTER TYPE "Currency" ADD VALUE 'INR';
ALTER TYPE "Currency" ADD VALUE 'KES';
ALTER TYPE "Currency" ADD VALUE 'SAR';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Permission" ADD VALUE 'VIEW_TERMINAL_LOADINGS';
ALTER TYPE "Permission" ADD VALUE 'CREATE_TERMINAL_LOADING';
ALTER TYPE "Permission" ADD VALUE 'EDIT_TERMINAL_LOADING';
ALTER TYPE "Permission" ADD VALUE 'CLOSE_TERMINAL_LOADING';
ALTER TYPE "Permission" ADD VALUE 'CHANGE_TERMINAL_LOADING_ITEM_STATUS';
ALTER TYPE "Permission" ADD VALUE 'MANAGE_TERMINAL_LOADING_ITEMS';
ALTER TYPE "Permission" ADD VALUE 'DELETE_TERMINAL_LOADING_ITEM';
ALTER TYPE "Permission" ADD VALUE 'VIEW_TERMINAL_LOADING_ITEM_DOCUMENTS';

-- DropForeignKey
ALTER TABLE "AgentTransit" DROP CONSTRAINT "AgentTransit_shipmentId_fkey";

-- DropIndex
DROP INDEX "AgentTransit_shipmentId_idx";

-- AlterTable
ALTER TABLE "AgentTransit" DROP COLUMN "goodsDescription",
DROP COLUMN "remarks",
DROP COLUMN "shipmentId",
DROP COLUMN "shipmentName",
DROP COLUMN "shipmentNote";

-- AlterTable
ALTER TABLE "AgentTransitItem" DROP COLUMN "exporterNumber",
DROP COLUMN "wibNumber",
ADD COLUMN     "goodsDescription" TEXT,
ADD COLUMN     "itemDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "AgentTransitItem_itemDate_idx" ON "AgentTransitItem"("itemDate");
