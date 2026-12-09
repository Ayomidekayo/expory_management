import type { OperationalDocumentRecord } from "../../../../components/documents/OperationalDocumentsCard";
import OperationalDocumentsCard from "../../../../components/documents/OperationalDocumentsCard";

/*
=====================================
RELATED SHIPMENT DOCUMENTS
=====================================

The shipment response may contain additional fields.
Only the properties needed by this card are required.
*/
interface ShipmentDocumentOwner {
  id: string;
  documents?: OperationalDocumentRecord[] | null;
}

/*
=====================================
TRANSPORTER DOCUMENT OWNER
=====================================
*/
interface TransporterDocumentOwner {
  id: string;
  documents?: OperationalDocumentRecord[] | null;
  shipment?: ShipmentDocumentOwner | null;
}

interface Props {
  transporter: TransporterDocumentOwner;
}

/*
=====================================
TRANSPORTER DOCUMENTS CARD
=====================================
*/
export default function TransporterDocumentsCard({
  transporter,
}: Props) {
  return (
    <OperationalDocumentsCard
      recordId={transporter.id}
      title="Related Documents"
      description="Documents uploaded directly to this transporter and its shipment."
      recordSource="Transporter"
      uploadQueryKey="transporterId"
      documents={transporter.documents}
      shipmentDocuments={transporter.shipment?.documents}
    />
  );
}
