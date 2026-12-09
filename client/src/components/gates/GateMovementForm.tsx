import { CalendarDays, FileText, Loader2, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";

export interface GateMovementFormValues {
  clientName: string;
  gateDate: string;
  notes?: string;
}

interface Props {
  loading?: boolean;
  onSubmit: (values: GateMovementFormValues) => void;
  onCancel: () => void;
}

function getTodayLocalDate() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export default function GateMovementForm({
  loading = false,
  onSubmit,
  onCancel,
}: Props) {
  const [clientName, setClientName] = useState("");
  const [gateDate, setGateDate] = useState(getTodayLocalDate);
  const [notes, setNotes] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!clientName.trim() || !gateDate) return;

    onSubmit({
      clientName: clientName.trim(),
      // Send a full ISO date accepted by z.coerce.date() on the API.
      gateDate: new Date(`${gateDate}T00:00:00`).toISOString(),
      notes: notes.trim() || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <FileText size={20} />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900">Gate movement information</h2>
            <p className="mt-1 text-sm text-slate-500">
              Create a parent record first. You can add multiple trucks or containers with their own dates after saving.
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-6">
          <div className="min-w-0">
            <label htmlFor="gate-client-name" className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <UserRound size={16} className="text-slate-400" /> Client name <span className="text-red-500">*</span>
            </label>
            <input
              id="gate-client-name"
              value={clientName}
              onChange={(event) => setClientName(event.target.value)}
              placeholder="Enter client or company name"
              autoComplete="organization"
              maxLength={160}
              required
              className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="gate-date" className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <CalendarDays size={16} className="text-slate-400" /> Gate date <span className="text-red-500">*</span>
            </label>
            <input
              id="gate-date"
              type="date"
              value={gateDate}
              onChange={(event) => setGateDate(event.target.value)}
              required
              className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="gate-parent-notes" className="mb-2 block text-sm font-semibold text-slate-700">Notes <span className="font-normal text-slate-400">(optional)</span></label>
            <textarea
              id="gate-parent-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Add a note about this gate movement record..."
              className="w-full min-w-0 resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || !clientName.trim() || !gateDate}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 size={17} className="animate-spin" />}
          {loading ? "Creating record..." : "Create Gate Movement"}
        </button>
      </div>
    </form>
  );
}
