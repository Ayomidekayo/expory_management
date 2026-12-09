import { useMemo, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  FileText,
  Loader2,
  Lock,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Truck,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";

import type { TerminalLoadingItemStatus } from "../types/terminal-loading";
import { useTerminalLoading } from "../hooks/useTerminalLoading";
import { useCloseTerminalLoading, useDeleteTerminalLoading, useDeleteTerminalLoadingItem, useReopenTerminalLoading, useUpdateTerminalLoading, useUpdateTerminalLoadingItemStatus } from "../hooks/useTerminalLoadingMutations";
import AddTerminalLoadingItemForm from "../components/AddTerminalLoadingItemForm";
import TerminalLoadingDocumentsCard from "../components/TerminalLoadingDocumentsCard";
import TerminalLoadingItemDocumentsCard from "../components/TerminalLoadingItemDocumentsCard";

const statusLabels: Record<TerminalLoadingItemStatus, string> = {
  PENDING: "Pending",
  LOADING_IN_PROGRESS: "Loading in progress",
  PASSED: "Passed",
  LOADING_COMPLETED: "Loading completed",
};

const statusClasses: Record<TerminalLoadingItemStatus, string> = {
  PENDING: "bg-slate-100 text-slate-700",
  LOADING_IN_PROGRESS: "bg-blue-50 text-blue-700",
  PASSED: "bg-amber-50 text-amber-700",
  LOADING_COMPLETED: "bg-emerald-50 text-emerald-700",
};

function formatDate(value?: string | null) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "—" : parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

function getTotalFeet(item: { containers: Array<{ size: string }> }) {
  return item.containers.reduce((total, container) => total + (container.size === "FT20" ? 20 : 40), 0);
}

export default function TerminalLoadingDetailsPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [addTruckOpen, setAddTruckOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editClientName, setEditClientName] = useState("");
  const [editLoadingDate, setEditLoadingDate] = useState("");

  const query = useTerminalLoading(id);
  const record = query.data;
  const closeMutation = useCloseTerminalLoading();
  const reopenMutation = useReopenTerminalLoading();
  const deleteMutation = useDeleteTerminalLoading();
  const updateMutation = useUpdateTerminalLoading();
  const statusMutation = useUpdateTerminalLoadingItemStatus();
  const deleteItemMutation = useDeleteTerminalLoadingItem();

  const itemCount = record?._count?.items ?? record?.items.length ?? 0;
  const totalContainers = useMemo(
    () => record?.items.reduce((sum, item) => sum + item.containers.length, 0) ?? 0,
    [record?.items],
  );
  const totalFeetAcrossTrucks = useMemo(
    () => record?.items.reduce((sum, item) => sum + getTotalFeet(item), 0) ?? 0,
    [record?.items],
  );

  function openEdit() {
    if (!record) return;
    setEditClientName(record.clientName);
    const parsedDate = new Date(record.loadingDate);
    const localDate = new Date(parsedDate.getTime() - parsedDate.getTimezoneOffset() * 60_000);
    setEditLoadingDate(localDate.toISOString().slice(0, 10));
    setEditOpen(true);
  }

  function submitEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!record || !editClientName.trim() || !editLoadingDate) return;
    updateMutation.mutate(
      {
        id: record.id,
        payload: {
          clientName: editClientName.trim(),
          loadingDate: new Date(`${editLoadingDate}T00:00:00`).toISOString(),
        },
      },
      {
        onSuccess: () => { toast.success("Terminal loading record updated."); setEditOpen(false); },
        onError: (error: unknown) => {
          const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
          toast.error(message ?? "Unable to update the loading record.");
        },
      },
    );
  }

  function handleCloseOrReopen() {
    if (!record) return;
    const message = record.isClosed
      ? "Reopen this loading record? New trucks can be added after reopening."
      : "Close this loading record? You will no longer be able to add trucks until it is reopened.";
    if (!window.confirm(message)) return;
    const mutation = record.isClosed ? reopenMutation : closeMutation;
    mutation.mutate(record.id, {
      onSuccess: () => toast.success(record.isClosed ? "Loading record reopened." : "Loading record closed."),
      onError: (error: unknown) => {
        const messageText = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
        toast.error(messageText ?? "Unable to change the record status.");
      },
    });
  }

  function handleDeleteRecord() {
    if (!record || !window.confirm("Delete this terminal loading record? This cannot be undone.")) return;
    deleteMutation.mutate(record.id, {
      onSuccess: () => { toast.success("Terminal loading record deleted."); navigate("/terminal-loadings"); },
      onError: (error: unknown) => {
        const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
        toast.error(message ?? "Unable to delete the loading record. Remove attached documents first.");
      },
    });
  }

  function handleDeleteItem(itemId: string) {
    if (!window.confirm("Remove this truck from the loading record?")) return;
    deleteItemMutation.mutate(itemId, {
      onSuccess: () => toast.success("Truck removed from this loading record."),
      onError: (error: unknown) => {
        const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
        toast.error(message ?? "Unable to remove this truck. Delete its attached documents first.");
      },
    });
  }

  function handleStatusChange(itemId: string, status: TerminalLoadingItemStatus) {
    statusMutation.mutate({ itemId, status }, {
      onSuccess: () => toast.success("Truck loading status updated."),
      onError: (error: unknown) => {
        const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
        toast.error(message ?? "Unable to update this truck status.");
      },
    });
  }

  if (query.isLoading) {
    return <div className="flex min-h-80 items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="h-5 w-5 animate-spin" /> Loading terminal loading details...</div>;
  }
  if (query.isError || !record) {
    return <div className="rounded-xl border bg-white p-10 text-center"><Truck className="mx-auto h-10 w-10 text-slate-300" /><h2 className="mt-3 text-lg font-semibold text-slate-900">Terminal loading record not found</h2><p className="mt-1 text-sm text-slate-500">Check the record ID or your access permission.</p><button onClick={() => navigate("/terminal-loadings")} className="mt-5 rounded-lg border px-4 py-2 text-sm font-medium">Back to terminal loading</button></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <button onClick={() => navigate("/terminal-loadings")} className="mt-1 rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" aria-label="Back to terminal loading"><ArrowLeft className="h-4 w-4" /></button>
          <div>
            <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{record.clientName}</h1><span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${record.isClosed ? "bg-slate-100 text-slate-700" : "bg-emerald-50 text-emerald-700"}`}>{record.isClosed ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}{record.isClosed ? "Closed" : "Open"}</span></div>
            <p className="mt-1 text-sm text-slate-500">Terminal loading record · {record.id}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pl-11 lg:pl-0">
          <button onClick={openEdit} disabled={record.isClosed} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"><Pencil className="h-4 w-4" /> Edit details</button>
          <button onClick={handleCloseOrReopen} disabled={closeMutation.isPending || reopenMutation.isPending} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">{record.isClosed ? <RefreshCw className="h-4 w-4" /> : <Lock className="h-4 w-4" />}{record.isClosed ? "Reopen" : "Close loading"}</button>
          <button onClick={handleDeleteRecord} disabled={deleteMutation.isPending} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-40"><Trash2 className="h-4 w-4" /> Delete</button>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-2"><FileText className="h-5 w-5 text-emerald-700" /><h2 className="text-lg font-semibold text-slate-900">Loading information</h2></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Client</p><p className="mt-1 font-semibold text-slate-900">{record.clientName}</p></div>
          <div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Loading date</p><p className="mt-1 inline-flex items-center gap-2 font-medium text-slate-900"><CalendarDays className="h-4 w-4 text-slate-400" />{formatDate(record.loadingDate)}</p></div>
          <div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Created</p><p className="mt-1 font-medium text-slate-900">{formatDate(record.createdAt)}</p>{record.createdBy?.name && <p className="text-xs text-slate-500">By {record.createdBy.name}</p>}</div>
          <div><p className="text-xs font-medium uppercase tracking-wide text-slate-500">Record status</p><p className="mt-1 font-semibold text-slate-900">{record.isClosed ? "Closed" : "Open for truck entries"}</p>{record.closedAt && <p className="text-xs text-slate-500">Closed {formatDate(record.closedAt)}</p>}</div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Total trucks</p><p className="mt-2 text-2xl font-bold text-slate-900">{itemCount}</p></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Total containers</p><p className="mt-2 text-2xl font-bold text-slate-900">{totalContainers}</p></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Combined container length</p><p className="mt-2 text-2xl font-bold text-slate-900">{totalFeetAcrossTrucks} <span className="text-base font-medium text-slate-500">ft</span></p></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Completed trucks</p><p className="mt-2 text-2xl font-bold text-emerald-700">{record.items.filter((item) => item.status === "LOADING_COMPLETED").length}</p></div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div><h2 className="text-lg font-semibold text-slate-900">Trucks and containers</h2><p className="mt-1 text-sm text-slate-500">Each row represents one truck and the containers carried by it.</p></div>
          <button onClick={() => setAddTruckOpen(true)} disabled={record.isClosed} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"><Plus className="h-4 w-4" /> Add truck</button>
        </div>
        {record.isClosed && <div className="border-b border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-800">This loading record is closed. Reopen it before adding additional trucks.</div>}
        {record.items.length === 0 ? (
          <div className="p-12 text-center"><Truck className="mx-auto h-10 w-10 text-slate-300" /><h3 className="mt-3 font-semibold text-slate-900">No trucks added yet</h3><p className="mt-1 text-sm text-slate-500">Add the first truck to start recording its shipment and containers.</p>{!record.isClosed && <button onClick={() => setAddTruckOpen(true)} className="mt-5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">Add first truck</button>}</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {record.items.map((item, index) => {
              const totalFeet = getTotalFeet(item);
              return (
                <article key={item.id} className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2"><span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">Truck {index + 1}</span><h3 className="text-base font-semibold text-slate-900">{item.shipmentNumber}</h3><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[item.status]}`}>{statusLabels[item.status]}</span></div>
                      <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                        <CalendarDays className="h-4 w-4" />
                        <span>Added on {formatDate(item.createdAt)}</span>
                      </div>
                      <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        <div><p className="text-xs text-slate-500">Front plate</p><p className="mt-1 text-sm font-medium text-slate-800">{item.frontPlateNumber || "Not provided"}</p></div>
                        <div><p className="text-xs text-slate-500">Back plate</p><p className="mt-1 text-sm font-medium text-slate-800">{item.backPlateNumber || "Not provided"}</p></div>
                        <div><p className="text-xs text-slate-500">Container length</p><p className={`mt-1 text-sm font-semibold ${totalFeet > 80 ? "text-red-700" : "text-slate-800"}`}>{totalFeet} / 80 ft</p></div>
                      </div>
                      {item.shipment?.client?.companyName && <p className="mt-2 text-xs text-slate-500">Shipment client: {item.shipment.client.companyName}</p>}
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end xl:min-w-[320px] xl:flex-col xl:items-stretch">
                      <label className="block text-xs font-medium text-slate-500">Update loading status<select value={item.status} disabled={statusMutation.isPending} onChange={(event) => handleStatusChange(item.id, event.target.value as TerminalLoadingItemStatus)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600"><option value="PENDING">Pending</option><option value="LOADING_IN_PROGRESS">Loading in progress</option><option value="PASSED">Passed</option><option value="LOADING_COMPLETED">Loading completed</option></select></label>
                      <button onClick={() => handleDeleteItem(item.id)} disabled={deleteItemMutation.isPending} className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" /> Remove truck</button>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-slate-50 p-3">
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500"><Package className="h-3.5 w-3.5" /> Containers ({item.containers.length})</div>
                    {item.containers.length === 0 ? <p className="text-sm text-slate-500">No containers recorded.</p> : <div className="flex flex-wrap gap-2">{item.containers.map((container) => <span key={container.id} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"><span className="font-medium text-slate-800">{container.containerNumber || container.container?.containerNumber || "Unnumbered"}</span><span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">{container.size === "FT20" ? "20 ft" : "40 ft"}</span></span>)}</div>}
                  </div>

                  {item.remarks && <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600"><strong className="font-medium text-slate-700">Remarks: </strong>{item.remarks}</p>}
                  <div className="mt-4"><TerminalLoadingItemDocumentsCard item={item} /></div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <TerminalLoadingDocumentsCard record={record} />

      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3" role="dialog" aria-modal="true">
          <form onSubmit={submitEdit} className="w-full max-w-lg space-y-5 rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div><h2 className="text-lg font-semibold text-slate-900">Edit loading information</h2><p className="mt-1 text-sm text-slate-500">Update the displayed client name and loading date.</p></div>
            <label className="block text-sm font-medium text-slate-700">Client name<input required value={editClientName} onChange={(event) => setEditClientName(event.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" /></label>
            <label className="block text-sm font-medium text-slate-700">Loading date<input required type="date" value={editLoadingDate} onChange={(event) => setEditLoadingDate(event.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" /></label>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setEditOpen(false)} className="rounded-lg border px-4 py-2 text-sm font-medium">Cancel</button><button type="submit" disabled={updateMutation.isPending} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{updateMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save changes</button></div>
          </form>
        </div>
      )}

      {addTruckOpen && <AddTerminalLoadingItemForm terminalLoadingId={record.id} onClose={() => setAddTruckOpen(false)} />}
    </div>
  );
}
