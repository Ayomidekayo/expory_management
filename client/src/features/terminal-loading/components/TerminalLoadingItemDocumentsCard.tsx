import OperationalDocumentsCard from "../../../components/documents/OperationalDocumentsCard";
import type { TerminalLoadingItem } from "../types/terminal-loading";


interface Props {
  item: TerminalLoadingItem;
}

/**
 * Documents uploaded specifically for an individual
 * truck or container item in Terminal Loading.
 */
export default function TerminalLoadingItemDocumentsCard({
  item,
}: Props) {
  return (
    <OperationalDocumentsCard
      recordId={item.id}
      title="Truck Documents"
      description={`Documents attached to ${item.shipmentNumber}.`}
      recordSource="Terminal Loading Item"
      uploadQueryKey="terminalLoadingItemId"
      documents={item.documents ?? []}
      shipmentDocuments={[]}
    />
  );
}
