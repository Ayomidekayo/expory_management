import { Download, Eye, FileText, Upload } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { Button } from "../ui/button";
import DeleteDocumentDialog from "./DeleteDocumentDialog";

export interface OperationalDocumentRecord {
  id: string;
  fileName: string;
  fileUrl: string;
  type?: string | null;
  documentType?: string | null;
  fileSize?: number | null;
  uploadedAt?: string | Date | null;
  createdAt?: string | Date | null;
}

interface Props {
  recordId: string;
  title: string;
  description: string;
  recordSource: string;
uploadQueryKey:
  | "transportId"
  | "transporterId"
  | "transitMovementId"
  | "gateMovementId"
  | "terminalLoadingItemId"
  | "terminalLoadingId"
  documents?: OperationalDocumentRecord[] | null;
  shipmentDocuments?: OperationalDocumentRecord[] | null;
}

interface RelatedDocument {
  id: string;
  fileName: string;
  fileUrl: string;
  documentType: string;
  fileSize: number | null;
  createdAt: string | null;
  source: string;
}

function normalizeDocument(
  document: OperationalDocumentRecord,
  source: string,
): RelatedDocument {
  const uploadedDate = document.uploadedAt ?? document.createdAt ?? null;

  return {
    id: document.id,
    fileName: document.fileName,
    fileUrl: document.fileUrl,
    documentType: document.documentType ?? document.type ?? "FILE",
    fileSize: document.fileSize ?? null,
    createdAt: uploadedDate ? new Date(uploadedDate).toISOString() : null,
    source,
  };
}

export default function OperationalDocumentsCard({
  recordId,
  title,
  description,
  recordSource,
  uploadQueryKey,
  documents: recordDocuments = [],
  shipmentDocuments = [],
}: Props) {
  const location = useLocation();

  const documents: RelatedDocument[] = [
    ...(recordDocuments ?? []).map((document) =>
      normalizeDocument(document, recordSource),
    ),
    ...(shipmentDocuments ?? []).map((document) =>
      normalizeDocument(document, "Shipment"),
    ),
  ];

  const uploadUrl =
    `/documents/create?${uploadQueryKey}=${encodeURIComponent(recordId)}` +
    `&returnTo=${encodeURIComponent(location.pathname)}`;

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 bg-slate-50/60 px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
              <p className="mt-1 text-sm text-slate-500">{description}</p>
            </div>
          </div>

          <Button
            asChild
            className="w-full rounded-lg bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 sm:w-auto"
          >
            <Link to={uploadUrl}>
              <Upload className="mr-2 h-4 w-4" />
              Upload Document
            </Link>
          </Button>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {documents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-12 text-center sm:px-6 sm:py-14">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
              <FileText className="h-7 w-7 text-slate-400" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">
              No Documents Available
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              No documents have been uploaded for this {recordSource.toLowerCase()}.
              Upload supporting files to keep the record complete.
            </p>
            <Button
              asChild
              variant="outline"
              className="mt-6 rounded-lg border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <Link to={uploadUrl}>
                <Upload className="mr-2 h-4 w-4" />
                Upload First Document
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {documents.map((document) => (
              <article
                key={`${document.source}-${document.id}`}
                className="flex min-w-0 flex-col gap-4 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                  <div className="shrink-0 rounded-lg bg-blue-100 p-3">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="break-words font-semibold text-slate-900">
                      {document.fileName}
                    </h4>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                      <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700">
                        {document.source}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        {document.documentType}
                      </span>
                      {document.createdAt && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="text-slate-500">
                            {new Date(document.createdAt).toLocaleDateString()}
                          </span>
                        </>
                      )}
                      {document.fileSize != null && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="text-slate-500">
                            {(document.fileSize / 1024).toFixed(1)} KB
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:shrink-0">
                  <Button asChild variant="outline" size="sm" className="flex-1 sm:flex-none">
                    <a
                      href={document.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View
                    </a>
                  </Button>

                  <Button asChild size="sm" className="flex-1 bg-green-700 hover:bg-green-800 sm:flex-none">
                    <a href={document.fileUrl} download={document.fileName}>
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </a>
                  </Button>

                  <DeleteDocumentDialog id={document.id} />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
