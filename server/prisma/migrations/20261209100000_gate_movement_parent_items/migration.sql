-- Gate Movement migration: convert legacy one-row records into parent + item records.
-- Run as a Prisma migration (recommended), not as a second manual SQL execution.
-- The transaction ensures the old table/data remain intact if any statement fails.

BEGIN;

DO $$
BEGIN
  IF to_regclass('"GateMovement"') IS NULL THEN
    RAISE EXCEPTION 'Expected legacy table "GateMovement" was not found.';
  END IF;

  IF to_regclass('"GateMovementItem"') IS NOT NULL THEN
    RAISE EXCEPTION '"GateMovementItem" already exists. The parent/item migration may already have been applied; do not rerun it.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'GateMovement'
      AND column_name = 'containerId'
  ) OR NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'GateMovement'
      AND column_name = 'containerNumber'
  ) THEN
    RAISE EXCEPTION 'The "GateMovement" table does not have the expected legacy columns. Stop and inspect the database before applying this migration.';
  END IF;
END $$;

-- Documents currently reference legacy GateMovement IDs. Temporarily remove
-- the FK so their IDs can be changed to the new parent IDs.
ALTER TABLE "Document"
  DROP CONSTRAINT IF EXISTS "Document_gateMovementId_fkey";

-- Preserve the legacy records temporarily.
ALTER TABLE "GateMovement" RENAME TO "_GateMovementLegacy";

-- Rename legacy indexes because PostgreSQL index names are schema-wide.
ALTER INDEX IF EXISTS "GateMovement_pkey"
  RENAME TO "_GateMovementLegacy_pkey";
ALTER INDEX IF EXISTS "GateMovement_containerId_idx"
  RENAME TO "_GateMovementLegacy_containerId_idx";
ALTER INDEX IF EXISTS "GateMovement_containerNumber_idx"
  RENAME TO "_GateMovementLegacy_containerNumber_idx";
ALTER INDEX IF EXISTS "GateMovement_gateType_idx"
  RENAME TO "_GateMovementLegacy_gateType_idx";
ALTER INDEX IF EXISTS "GateMovement_status_idx"
  RENAME TO "_GateMovementLegacy_status_idx";
ALTER INDEX IF EXISTS "GateMovement_createdAt_idx"
  RENAME TO "_GateMovementLegacy_createdAt_idx";

-- New parent table.
CREATE TABLE "GateMovement" (
  "id" TEXT NOT NULL,
  "clientId" TEXT,
  "clientName" TEXT NOT NULL,
  "gateDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "GateMovement_pkey" PRIMARY KEY ("id")
);

-- New child table: operational fields now belong to each individual entry.
CREATE TABLE "GateMovementItem" (
  "id" TEXT NOT NULL,
  "gateMovementId" TEXT NOT NULL,
  "itemDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "containerId" TEXT,
  "containerNumber" TEXT NOT NULL,
  "yardStoreNumber" TEXT,
  "truckFrontPlate" TEXT NOT NULL,
  "truckBackPlate" TEXT NOT NULL,
  "gateType" "GateType" NOT NULL,
  "status" "GateMovementStatus" NOT NULL DEFAULT 'PENDING',
  "crossedAt" TIMESTAMP(3),
  "clearedAt" TIMESTAMP(3),
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "GateMovementItem_pkey" PRIMARY KEY ("id")
);

-- Every legacy row becomes one parent and one child item. The old schema did
-- not contain a dependable grouping key, so no unrelated rows are combined.
-- Client is derived through Container -> Shipment -> Client where possible.
INSERT INTO "GateMovement" (
  "id",
  "clientId",
  "clientName",
  "gateDate",
  "notes",
  "createdAt",
  "updatedAt"
)
SELECT
  'gm_' || legacy."id",
  shipment."clientId",
  COALESCE(NULLIF(BTRIM(client."companyName"), ''), 'Unspecified client'),
  legacy."createdAt",
  NULL,
  legacy."createdAt",
  legacy."updatedAt"
FROM "_GateMovementLegacy" AS legacy
LEFT JOIN "Container" AS container
  ON container."id" = legacy."containerId"
LEFT JOIN "Shipment" AS shipment
  ON shipment."id" = container."shipmentId"
LEFT JOIN "Client" AS client
  ON client."id" = shipment."clientId";

INSERT INTO "GateMovementItem" (
  "id",
  "gateMovementId",
  "itemDate",
  "containerId",
  "containerNumber",
  "yardStoreNumber",
  "truckFrontPlate",
  "truckBackPlate",
  "gateType",
  "status",
  "crossedAt",
  "clearedAt",
  "notes",
  "createdAt",
  "updatedAt"
)
SELECT
  legacy."id",
  'gm_' || legacy."id",
  legacy."createdAt",
  legacy."containerId",
  legacy."containerNumber",
  legacy."yardStoreNumber",
  legacy."truckFrontPlate",
  legacy."truckBackPlate",
  legacy."gateType",
  legacy."status",
  legacy."crossedAt",
  legacy."clearedAt",
  legacy."notes",
  legacy."createdAt",
  legacy."updatedAt"
FROM "_GateMovementLegacy" AS legacy;

-- Move each existing document link to the new parent row.
UPDATE "Document" AS document
SET "gateMovementId" = 'gm_' || document."gateMovementId"
WHERE document."gateMovementId" IS NOT NULL
  AND EXISTS (
    SELECT 1
    FROM "_GateMovementLegacy" AS legacy
    WHERE legacy."id" = document."gateMovementId"
  );

-- Recreate all relationships against the new parent/item tables.
ALTER TABLE "GateMovement"
  ADD CONSTRAINT "GateMovement_clientId_fkey"
  FOREIGN KEY ("clientId") REFERENCES "Client"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "GateMovementItem"
  ADD CONSTRAINT "GateMovementItem_gateMovementId_fkey"
  FOREIGN KEY ("gateMovementId") REFERENCES "GateMovement"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "GateMovementItem"
  ADD CONSTRAINT "GateMovementItem_containerId_fkey"
  FOREIGN KEY ("containerId") REFERENCES "Container"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Document"
  ADD CONSTRAINT "Document_gateMovementId_fkey"
  FOREIGN KEY ("gateMovementId") REFERENCES "GateMovement"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- The legacy rows have now been copied and the document references moved.
DROP TABLE "_GateMovementLegacy";

CREATE INDEX "GateMovement_clientId_idx" ON "GateMovement"("clientId");
CREATE INDEX "GateMovement_gateDate_idx" ON "GateMovement"("gateDate");
CREATE INDEX "GateMovement_createdAt_idx" ON "GateMovement"("createdAt");

CREATE INDEX "GateMovementItem_gateMovementId_idx" ON "GateMovementItem"("gateMovementId");
CREATE INDEX "GateMovementItem_containerId_idx" ON "GateMovementItem"("containerId");
CREATE INDEX "GateMovementItem_containerNumber_idx" ON "GateMovementItem"("containerNumber");
CREATE INDEX "GateMovementItem_gateType_idx" ON "GateMovementItem"("gateType");
CREATE INDEX "GateMovementItem_status_idx" ON "GateMovementItem"("status");
CREATE INDEX "GateMovementItem_itemDate_idx" ON "GateMovementItem"("itemDate");
CREATE INDEX "GateMovementItem_createdAt_idx" ON "GateMovementItem"("createdAt");

COMMIT;
