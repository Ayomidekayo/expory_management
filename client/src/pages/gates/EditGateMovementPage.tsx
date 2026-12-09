import { ArrowLeft, CalendarDays, FileText, Loader2, Save, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  useGateMovement,
  useUpdateGateMovement,
} from "../../hooks/gates/useGateMovements";

function toDateInputValue(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

export default function EditGateMovementPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const {
    data: response,
    isLoading,
    isError,
  } = useGateMovement(id);
  const updateGate = useUpdateGateMovement();
  const movement = response?.data;

  const [clientName, setClientName] = useState("");
  const [gateDate, setGateDate] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!movement) return;
    setClientName(movement.clientName ?? "");
    setGateDate(toDateInputValue(movement.gateDate));
    setNotes(movement.notes ?? "");
  }, [movement]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!movement || !clientName.trim() || !gateDate) return;

    updateGate.mutate(
      {
        id: movement.id,
        payload: {
          clientName: clientName.trim(),
          gateDate: new Date(`${gateDate}T00:00:00`).toISOString(),
          notes: notes.trim() || null,
        },
      },
      {
        onSuccess: () => navigate(`/gates/${movement.id}`),
      },
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="h-10 w-56 animate-pulse rounded-xl bg-slate-200" />
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-28 animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (isError || !movement) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <h2 className="text-lg font-semibold text-red-800">Gate movement not found</h2>
        <p className="mt-2 text-sm text-red-600">
          The parent record may have been deleted or the requested ID is invalid.
        </p>
        <button
          type="button"
          onClick={() => navigate("/gates")}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <ArrowLeft size={17} /> Back to Gates
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 sm:space-y-6">
      <header>
        <button
          type="button"
          onClick={() => navigate(`/gates/${movement.id}`)}
          className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={17} /> Back to gate movement
        </button>
        <p className="text-sm text-slate-500">Gate Movement · Parent record</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Edit Gate Movement
        </h1>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          Update the client, parent gate date and general notes. Individual truck/container entries are managed separately.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-start gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <FileText size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="font-semibold text-slate-900">Parent record information</h2>
              <p className="mt-1 text-sm text-slate-500">
                These details apply to the overall Gate Movement, not to an individual truck or container.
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
                className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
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
                className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              />
            </div>

            <div className="min-w-0 sm:col-span-2">
              <label htmlFor="gate-parent-notes" className="mb-2 block text-sm font-semibold text-slate-700">
                Parent notes <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="gate-parent-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="Add notes about this overall gate movement..."
                className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-slate-800">Individual entries are managed separately</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Container number, yard/store number, truck plates, gate type, item date and status belong to each Gate Movement Item. Editing this parent record will not change those entries.
          </p>
        </section>

        {updateGate.isError && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Unable to update the Gate Movement. Please review the fields and try again.
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate(`/gates/${movement.id}`)}
            disabled={updateGate.isPending}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={updateGate.isPending || !clientName.trim() || !gateDate}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updateGate.isPending ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
            {updateGate.isPending ? "Saving changes..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
