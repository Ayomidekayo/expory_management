-- AlterTable
ALTER TABLE "AgentTransitItem" ADD COLUMN     "goodsDescription" TEXT;

-- DropTable
DROP TABLE "playing_with_neon";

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
