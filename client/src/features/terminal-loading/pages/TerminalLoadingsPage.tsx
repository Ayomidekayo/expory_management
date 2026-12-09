import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ChevronLeft, ChevronRight, Loader2, Plus, Search, Truck } from "lucide-react";

import type { TerminalLoadingQuery } from "../types/terminal-loading";
import { useTerminalLoadings } from "../hooks/useTerminalLoadings";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function TerminalLoadingsPage() {
  const [filters, setFilters] = useState<TerminalLoadingQuery>({
    page: 1,
    limit: 10,
    search: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const query = useTerminalLoadings(filters);
  const records = query.data?.data ?? [];
  const pagination = query.data?.pagination;
  const page = pagination?.page ?? filters.page ?? 1;
  const totalPages = pagination?.totalPages ?? 1;
  const total = pagination?.total ?? 0;

  function changeFilter(patch: Partial<TerminalLoadingQuery>) {
    setFilters((current) => ({ ...current, ...patch, page: 1 }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Terminal Loading</h1>
          <p className="mt-1 text-sm text-slate-500">Manage loading sessions, trucks, shipments, and container assignments.</p>
        </div>
        <Link to="/terminal-loadings/new" className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"><Plus className="h-4 w-4" /> Create loading record</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Total records</p><p className="mt-2 text-2xl font-bold text-slate-900">{total}</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Open on this page</p><p className="mt-2 text-2xl font-bold text-emerald-700">{records.filter((record) => !record.isClosed).length}</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Closed on this page</p><p className="mt-2 text-2xl font-bold text-slate-700">{records.filter((record) => record.isClosed).length}</p></div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={filters.search ?? ""} onChange={(event) => changeFilter({ search: event.target.value })} placeholder="Search client, shipment, truck plate or container..." className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" /></div>
          <select value={filters.isClosed ?? ""} onChange={(event) => changeFilter({ isClosed: event.target.value ? event.target.value as "true" | "false" : undefined })} className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600"><option value="">All records</option><option value="false">Open only</option><option value="true">Closed only</option></select>
        </div>

        {query.isFetching && !query.isLoading && <div className="flex items-center gap-2 px-5 py-3 text-xs text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Updating records...</div>}
        {query.isLoading ? (
          <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="h-5 w-5 animate-spin" /> Loading terminal loading records...</div>
        ) : query.isError ? (
          <div className="p-10 text-center"><p className="font-semibold text-red-700">Unable to load terminal loading records</p><p className="mt-1 text-sm text-slate-500">Check the API connection and your VIEW_TERMINAL_LOADINGS permission.</p><button onClick={() => void query.refetch()} className="mt-4 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-slate-50">Try again</button></div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100"><Truck className="h-6 w-6 text-slate-400" /></div><h3 className="mt-4 font-semibold text-slate-900">No loading records found</h3><p className="mt-1 text-sm text-slate-500">Create a loading record to begin assigning trucks and containers.</p><Link to="/terminal-loadings/new" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"><Plus className="h-4 w-4" /> Create loading record</Link></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3 font-semibold">Client / Loading</th><th className="px-5 py-3 font-semibold">Loading date</th><th className="px-5 py-3 font-semibold">Trucks</th><th className="px-5 py-3 font-semibold">Documents</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 text-right font-semibold">Action</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4"><p className="font-semibold text-slate-900">{record.clientName}</p><p className="mt-1 text-xs text-slate-500">{record.id}</p></td>
                    <td className="px-5 py-4"><span className="inline-flex items-center gap-2 text-slate-700"><CalendarDays className="h-4 w-4 text-slate-400" />{formatDate(record.loadingDate)}</span></td>
                    <td className="px-5 py-4"><span className="font-semibold text-slate-900">{record._count?.items ?? record.items.length}</span><span className="ml-1 text-slate-500">truck(s)</span></td>
                    <td className="px-5 py-4 text-slate-700">{record._count?.documents ?? 0}</td>
                    <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${record.isClosed ? "bg-slate-100 text-slate-700" : "bg-emerald-50 text-emerald-700"}`}>{record.isClosed ? "Closed" : "Open"}</span></td>
                    <td className="px-5 py-4 text-right"><Link to={`/terminal-loadings/${record.id}`} className="font-semibold text-emerald-700 hover:underline">View details</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!query.isLoading && !query.isError && records.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-slate-500">Page <strong className="text-slate-800">{page}</strong> of <strong className="text-slate-800">{totalPages}</strong> · {total} total records</p><div className="flex gap-2"><button disabled={page <= 1 || query.isFetching} onClick={() => setFilters((current) => ({ ...current, page: Math.max((current.page ?? 1) - 1, 1) }))} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"><ChevronLeft className="h-4 w-4" /> Previous</button><button disabled={page >= totalPages || query.isFetching} onClick={() => setFilters((current) => ({ ...current, page: (current.page ?? 1) + 1 }))} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Next <ChevronRight className="h-4 w-4" /></button></div></div>
        )}
      </section>
    </div>
  );
}
