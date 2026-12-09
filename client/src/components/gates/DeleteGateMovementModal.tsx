import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

interface DeleteGateMovementModalProps {
  open: boolean;
  clientName?: string;
  itemCount?: number;
  /** Kept as a compatibility option for older callers. */
  containerNumber?: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteGateMovementModal({
  open,
  clientName,
  itemCount = 0,
  containerNumber,
  loading = false,
  onClose,
  onConfirm,
}: DeleteGateMovementModalProps) {
  if (!open) return null;
  const recordLabel = clientName || containerNumber || "this Gate Movement";

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="delete-gate-title" className="w-full max-w-md overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600"><AlertTriangle size={22} /></div>
            <div className="min-w-0">
              <h2 id="delete-gate-title" className="text-lg font-bold text-slate-900">Delete Gate Movement</h2>
              <p className="mt-0.5 text-sm text-slate-500">This action cannot be undone.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={loading} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50" aria-label="Close"><X size={19} /></button>
        </div>

        <div className="px-4 py-5 sm:px-6 sm:py-6">
          <p className="break-words text-sm leading-6 text-slate-600">Are you sure you want to delete the Gate Movement for <strong className="text-slate-900">{recordLabel}</strong>?</p>
          <p className="mt-2 text-sm text-slate-600">This record contains <strong className="text-slate-900">{itemCount} {itemCount === 1 ? "item" : "items"}</strong>.</p>
          <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
            <p className="text-xs leading-5 text-red-700">The parent record and all its individual truck/container entries will be permanently removed. Documents linked to this record may also be deleted by the configured database cascade.</p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-4 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button type="button" onClick={onClose} disabled={loading} className="min-h-11 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? <><Loader2 size={17} className="animate-spin" /> Deleting...</> : <><Trash2 size={17} /> Delete Gate Movement</>}
          </button>
        </div>
      </div>
    </div>
  );
}
