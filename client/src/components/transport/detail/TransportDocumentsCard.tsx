
import OperationalDocumentsCard, {
  type OperationalDocumentRecord,
} from "../../documents/OperationalDocumentsCard";

import type { Transport } from "../../../types/transport";

/*
=====================================
SHIPMENT DOCUMENT OWNER
=====================================

Keep all existing shipment properties
and add the optional documents relation.
*/

type ShipmentWithDocuments =
  NonNullable<Transport["shipment"]> & {
    documents?: OperationalDocumentRecord[] | null;
  };

/*
=====================================
TRANSPORT DOCUMENT OWNER
=====================================
*/

type TransportDocumentOwner = Pick<Transport, "id"> & {
  documents?: OperationalDocumentRecord[] | null;
  shipment?: ShipmentWithDocuments | null;
};

interface Props {
  transport: TransportDocumentOwner;
}

/*
=====================================
TRANSPORT DOCUMENTS CARD
=====================================
*/

export default function TransportDocumentsCard({
  transport,
}: Props) {
  return (
    <OperationalDocumentsCard
      recordId={transport.id}
      title="Related Documents"
      description="Documents uploaded directly to this transport and its shipment."
      recordSource="Transport"
      uploadQueryKey="transportId"
      documents={transport.documents}
      shipmentDocuments={transport.shipment?.documents}
    />
  );
}
