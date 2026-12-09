import OperationalDocumentsCard, {
  type OperationalDocumentRecord,
} from "../documents/OperationalDocumentsCard";

interface ShipmentDocumentOwner {
  id?: string;
  documents?: OperationalDocumentRecord[] | null;
}

interface ContainerDocumentOwner {
  id?: string;
  shipment?: ShipmentDocumentOwner | null;
}

interface GateMovementDocumentOwner {
  id: string;
  documents?: OperationalDocumentRecord[] | null;
  container?: ContainerDocumentOwner | null;
}

interface Props {
  movement: GateMovementDocumentOwner;
}

/**
 * Related documents attached to a Gate Movement and the Shipment linked
 * through its Container. The shared card retains the common upload, view,
 * download and delete experience used by the other operational modules.
 */
export default function GateMovementDocumentsCard({
  movement,
}: Props) {
  return (
    <OperationalDocumentsCard
      recordId={movement.id}
      title="Related Documents"
      description="Documents uploaded directly to this gate movement and its shipment."
      recordSource="Gate Movement"
      uploadQueryKey="gateMovementId"
      documents={movement.documents ?? []}
      shipmentDocuments={movement.container?.shipment?.documents ?? []}
    />
  );
}
