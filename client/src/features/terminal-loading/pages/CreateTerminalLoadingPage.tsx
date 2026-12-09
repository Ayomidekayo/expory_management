import { useState, type FormEvent } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useTerminalLoadingClients } from "../hooks/useTerminalLoadingOptions";
import { useCreateTerminalLoading } from "../hooks/useTerminalLoadingMutations";


const inputClass = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";
const labelClass = "block text-sm font-medium text-slate-700";

function todayLocal() {
  const date = new Date();
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export default function CreateTerminalLoadingPage() {
  const navigate = useNavigate();
  const [clientMode, setClientMode] = useState<"EXISTING" | "MANUAL">("EXISTING");
  const [clientSearch, setClientSearch] = useState("");
  const [clientId, setClientId] = useState("");
  const [clientName, setClientName] = useState("");
  const [loadingDate, setLoadingDate] = useState(todayLocal());
  const clientsQuery = useTerminalLoadingClients(clientSearch);
  const createMutation = useCreateTerminalLoading();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (clientMode === "EXISTING" && !clientId) {
      toast.error("Select a client or switch to manual entry.");
      return;
    }
    if (clientMode === "MANUAL" && !clientName.trim()) {
      toast.error("Enter the client name.");
      return;
    }
    const payload = {
      ...(clientMode === "EXISTING" ? { clientId } : { clientName: clientName.trim() }),
      loadingDate: new Date(`${loadingDate}T00:00:00`).toISOString(),
    };
    createMutation.mutate(payload, {
      onSuccess: (record) => {
        toast.success("Terminal loading record created.");
        navigate(`/terminal-loadings/${record.id}`);
      },
      onError: (error: unknown) => {
        const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
        toast.error(message ?? "Unable to create terminal loading record.");
      },
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-start gap-3">
        <Link to="/terminal-loadings" className="mt-1 rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><ArrowLeft className="h-4 w-4" /></Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Create terminal loading</h1>
          <p className="mt-1 text-sm text-slate-500">Start a loading session, then add the trucks and containers assigned to it.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-semibold text-slate-900">Client information</h2><p className="mt-1 text-xs text-slate-500">Choose an existing client or enter a name manually.</p></div>
            <div className="inline-flex rounded-lg border bg-slate-50 p-1 text-xs">
              <button type="button" onClick={() => setClientMode("EXISTING")} className={`rounded-md px-3 py-1.5 font-medium ${clientMode === "EXISTING" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"}`}>Existing client</button>
              <button type="button" onClick={() => setClientMode("MANUAL")} className={`rounded-md px-3 py-1.5 font-medium ${clientMode === "MANUAL" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"}`}>Manual entry</button>
            </div>
          </div>
          {clientMode === "EXISTING" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>Search clients<input className={inputClass} value={clientSearch} onChange={(event) => setClientSearch(event.target.value)} placeholder="Search company name..." /></label>
              <label className={labelClass}>Client<select className={inputClass} value={clientId} onChange={(event) => setClientId(event.target.value)}><option value="">Select a client</option>{(clientsQuery.data ?? []).map((client) => <option key={client.id} value={client.id}>{client.companyName}{client.clientCode ? ` (${client.clientCode})` : ""}</option>)}</select>{clientsQuery.isFetching && <span className="mt-1 block text-xs text-slate-500">Loading clients...</span>}</label>
            </div>
          ) : (
            <label className={labelClass}>Client name<input className={inputClass} value={clientName} onChange={(event) => setClientName(event.target.value)} placeholder="Enter client or company name" /></label>
          )}
        </div>

        <label className={labelClass}>Loading date<input type="date" className={inputClass} value={loadingDate} onChange={(event) => setLoadingDate(event.target.value)} required /></label>

        <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          <p className="font-medium text-slate-800">What happens next?</p>
          <p className="mt-1">After creating this record, you can add each truck, assign its shipment, enter the containers, and update the loading status. Each truck is limited to a combined container length of 80 feet.</p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
          <Link to="/terminal-loadings" className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</Link>
          <button type="submit" disabled={createMutation.isPending || !loadingDate} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
            {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Create loading record
          </button>
        </div>
      </form>
    </div>
  );
}
