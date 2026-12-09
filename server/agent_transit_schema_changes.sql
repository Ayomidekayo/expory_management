-- DropIndex
DROP INDEX "AgentTransit_shipmentNumber_idx";

-- AlterTable
ALTER TABLE "AgentTransit" DROP COLUMN "goodsName",
DROP COLUMN "shipmentNumber";

-- AlterTable
ALTER TABLE "AgentTransitItem" ADD COLUMN     "goodsName" TEXT NOT NULL;
