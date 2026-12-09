import OperationalDocumentsCard from "../../../components/documents/OperationalDocumentsCard";
import type { TerminalLoading } from "../types/terminal-loading";



interface Props {
  record: TerminalLoading;
}

/** Documents attached directly to a Terminal Loading record. */
export default function TerminalLoadingDocumentsCard({ record }: Props) {
  return (
    <OperationalDocumentsCard
      recordId={record.id}
      title="Loading Record Documents"
      description="Documents uploaded directly to this terminal loading record."
      recordSource="Terminal Loading"
      uploadQueryKey="terminalLoadingId"
      documents={record.documents ?? []}
      shipmentDocuments={[]}
    />
  );
}
