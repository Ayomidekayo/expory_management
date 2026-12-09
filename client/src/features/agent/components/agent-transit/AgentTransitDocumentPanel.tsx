import { useId, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, FileText, Loader2, Paperclip, Upload } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

import { Button } from "../../../../components/ui/button";
import { Label } from "../../../../components/ui/label";
import {
  uploadAgentTransitDocument,
  uploadAgentTransitItemDocument,
} from "../../api/agent-transit.api";
import type {
  AgentTransitDocument,
  AgentTransitDocumentType,
} from "../../types/agent-transit";

const documentTypes: Array<[AgentTransitDocumentType, string]> = [
  ["COMMERCIAL_INVOICE", "Commercial invoice"],
  ["PACKING_LIST", "Packing list"],
  ["BILL_OF_LADING", "Bill of lading"],
  ["NXP", "NXP"],
  ["XF", "Form XF"],
  ["CCI", "CCI"],
  ["E_NUMBER", "E-number"],
  ["INSURANCE", "Insurance"],
  ["INSPECTION_CERTIFICATE", "Inspection certificate"],
  ["EXPORT_PERMIT", "Export permit"],
  ["CONTAINER_DOCUMENT", "Container document"],
  ["TERMINAL_PAYMENT_RECEIPT", "Terminal payment receipt"],
  ["TRANSIT_INVOICE", "Transit invoice"],
  ["OTHER", "Other"],
];

function formatBytes(
  bytes: number | null | undefined,
  locale: string,
  unavailableLabel: string,
) {
  if (!bytes) return unavailableLabel;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  if (bytes < 1024 * 1024) return `${number.format(bytes / 1024)} KB`;
  return `${number.format(bytes / (1024 * 1024))} MB`;
}

export default function AgentTransitDocumentPanel({
  transitId,
  itemId,
  documents = [],
  canUpload = true,
}: {
  transitId?: string;
  itemId?: string;
  documents?: AgentTransitDocument[];
  canUpload?: boolean;
}) {
  const { t, i18n } = useTranslation("agentTransit");
  const queryClient = useQueryClient();
  const fileInputId = useId();
  const typeInputId = `${fileInputId}-type`;
  const remarksInputId = `${fileInputId}-remarks`;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<AgentTransitDocumentType>("OTHER");
  const [remarks, setRemarks] = useState("");
  const locale = i18n.language.startsWith("fr") ? "fr-FR" : "en-GB";

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error(t("Choose a document first."));
      if (itemId) return uploadAgentTransitItemDocument(itemId, file, type, remarks);
      if (transitId) return uploadAgentTransitDocument(transitId, file, type, remarks);
      throw new Error(t("A transit record or item is required for this upload."));
    },
    onSuccess: async () => {
      setFile(null);
      setRemarks("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast.success(t("Document uploaded successfully."));
      await queryClient.invalidateQueries({ queryKey: ["agent-transits"] });
    },
    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } }; message?: string })
          ?.response?.data?.message ??
        (error as { message?: string })?.message ??
        t("Unable to upload document.");
      toast.error(message);
    },
  });


  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
          <Paperclip size={19} />
        </span>
        <div>
          <h3 className="font-bold text-slate-900">{t("Documents")}</h3>
          <p className="text-xs text-slate-500">
            {itemId
              ? t("Supporting documents attached to this item.")
              : t("Supporting documents attached to this transit record.")}
          </p>
        </div>
      </div>

      {canUpload && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            uploadMutation.mutate();
          }}
          className="grid gap-3 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 p-3 sm:grid-cols-2 sm:p-4"
        >
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor={fileInputId}>{t("Choose file")}</Label>
            <input
              ref={fileInputRef}
              id={fileInputId}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="sr-only"
              aria-label={t("Choose file")}
            />
            <div className="flex min-h-11 min-w-0 items-center gap-3 rounded-xl border border-slate-300 bg-white px-3 py-2">
              <label
                htmlFor={fileInputId}
                className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 focus-within:ring-2 focus-within:ring-emerald-500"
              >
                <Paperclip size={14} />
                {t("Browse files")}
              </label>
              <span className="min-w-0 break-all text-xs text-slate-500">
                {file
                  ? `${file.name} · ${formatBytes(file.size, locale, t("Size unavailable"))}`
                  : t("No file chosen")}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={typeInputId}>{t("Document type")}</Label>
            <select
              id={typeInputId}
              value={type}
              onChange={(event) => setType(event.target.value as AgentTransitDocumentType)}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100"
            >
              {documentTypes.map(([value, label]) => (
                <option value={value} key={value}>{t(label)}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={remarksInputId}>{t("Remarks (optional)")}</Label>
            <input
              id={remarksInputId}
              value={remarks}
              onChange={(event) => setRemarks(event.target.value)}
              placeholder={t("Add a short note")}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
            <p className="min-w-0 break-words text-xs text-slate-500">
              {file
                ? `${file.name} · ${formatBytes(file.size, locale, t("Size unavailable"))}`
                : t("PDF, images and common office documents")}
            </p>
            <Button
              type="submit"
              disabled={!file || uploadMutation.isPending}
              className="bg-emerald-700 hover:bg-emerald-800"
            >
              {uploadMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Upload className="mr-2 h-4 w-4" />
              )}
              {t("Upload document")}
            </Button>
          </div>
        </form>
      )}

      {documents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
          <FileText className="mx-auto h-7 w-7 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-700">{t("No documents uploaded")}</p>
          <p className="mt-1 text-xs text-slate-500">{t("Uploaded documents will appear here.")}</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {documents.map((doc) => {
            const documentType =
              documentTypes.find(([value]) => value === doc.type)?.[1] ??
              doc.type.replaceAll("_", " ");
            return (
            <div key={doc.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                  <FileText size={17} />
                </span>
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-slate-800">
                    {doc.originalName || doc.fileName}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {t(documentType)} · {formatBytes(doc.fileSize, locale, t("Size unavailable"))} · {new Intl.DateTimeFormat(locale).format(new Date(doc.uploadedAt))}
                  </p>
                  {doc.remarks && <p className="mt-1 break-words text-xs text-slate-500">{doc.remarks}</p>}
                  {doc.uploadedBy?.name && (
                    <p className="mt-1 text-xs text-slate-400">
                      {t("Uploaded by {{name}}", { name: doc.uploadedBy.name })}
                    </p>
                  )}
                </div>
              </div>
              <a
                href={doc.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center justify-center gap-2 self-stretch rounded-lg border border-emerald-100 px-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 sm:self-auto"
              >
                <Download size={15} />
                {t("View / download")}
              </a>
            </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
