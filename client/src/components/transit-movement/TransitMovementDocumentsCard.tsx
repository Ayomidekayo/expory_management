import type { TransitMovement } from "../../types/transit-movement";
import OperationalDocumentsCard from "../documents/OperationalDocumentsCard";


interface Props {
  movement: TransitMovement;
}

/**
 * Related documents for a Transit Movement and its associated Shipment.
 * Uploads are attached to the movement parent; shipment files are displayed
 * alongside them as related records.
 */
export default function TransitMovementDocumentsCard({
  movement,
}: Props) {
  return (
    <OperationalDocumentsCard
      recordId={movement.id}
      title="Related Documents"
      description="Documents uploaded directly to this transit movement and its shipment."
      recordSource="Transit Movement"
      uploadQueryKey="transitMovementId"
      documents={movement.documents ?? []}
      shipmentDocuments={movement.shipment?.documents ?? []}
    />
  );
}
