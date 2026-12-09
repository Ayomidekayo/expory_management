import { CalendarDays, Loader2, UserRound, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useCreateGateMovement } from "../../hooks/gates/useGateMovements";

interface Props {
  onClose: () => void;
}

function todayLocal() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export default function RecordGateMovementDialog({ onClose }: Props) {
  const createGateMovement = useCreateGateMovement();
  const [clientName, setClientName] = useState("");
  const [gateDate, setGateDate] = useState(todayLocal);
  const [notes, setNotes] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!clientName.trim() || !gateDate) return;
    createGateMovement.mutate(
      {
        clientName: clientName.trim(),
        gateDate: new Date(`${gateDate}T00:00:00`).toISOString(),
        notes: notes.trim() || undefined,
      },
      { onSuccess: onClose },
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="create-gate-dialog-title" className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2 id="create-gate-dialog-title" className="text-lg font-bold text-slate-900">Create Gate Movement</h2>
            <p className="mt-1 text-sm text-slate-500">Add the client and overall gate date first.</p>
          </div>
          <button type="button" onClick={onClose} disabled={createGateMovement.isPending} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50" aria-label="Close dialog">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-6">
          <div>
            <label htmlFor="dialog-gate-client" className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><UserRound size={16} /> Client name <span className="text-red-500">*</span></label>
            <input id="dialog-gate-client" value={clientName} onChange={(event) => setClientName(event.target.value)} required maxLength={160} placeholder="Enter client or company name" className="min-h-12 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
          </div>
          <div>
            <label htmlFor="dialog-gate-date" className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><CalendarDays size={16} /> Gate date <span className="text-red-500">*</span></label>
            <input id="dialog-gate-date" type="date" value={gateDate} onChange={(event) => setGateDate(event.target.value)} required className="min-h-12 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
          </div>
          <div>
            <label htmlFor="dialog-gate-notes" className="mb-2 block text-sm font-semibold text-slate-700">Notes <span className="font-normal text-slate-400">(optional)</span></label>
            <textarea id="dialog-gate-notes" value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} maxLength={2000} className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" placeholder="Optional notes..." />
          </div>

          {createGateMovement.isError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">Unable to create the Gate Movement. Please try again.</p>}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={createGateMovement.isPending} className="min-h-11 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={createGateMovement.isPending || !clientName.trim() || !gateDate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
              {createGateMovement.isPending && <Loader2 size={17} className="animate-spin" />}
              {createGateMovement.isPending ? "Creating..." : "Create Gate Movement"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
