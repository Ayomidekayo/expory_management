// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { CalendarDays, ChevronLeft, ChevronRight, Loader2, Plus, Search, Truck } from "lucide-react";

// import type { TerminalLoadingQuery } from "../types/terminal-loading";
// import { useTerminalLoadings } from "../hooks/useTerminalLoadings";

// function formatDate(value: string) {
//   return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
// }

// export default function TerminalLoadingsPage() {
//   const [filters, setFilters] = useState<TerminalLoadingQuery>({
//     page: 1,
//     limit: 10,
//     search: "",
//     sortBy: "createdAt",
//     sortOrder: "desc",
//   });
//   const query = useTerminalLoadings(filters);
//   const records = query.data?.data ?? [];
//   const pagination = query.data?.pagination;
//   const page = pagination?.page ?? filters.page ?? 1;
//   const totalPages = pagination?.totalPages ?? 1;
//   const total = pagination?.total ?? 0;

//   function changeFilter(patch: Partial<TerminalLoadingQuery>) {
//     setFilters((current) => ({ ...current, ...patch, page: 1 }));
//   }

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Terminal Loading</h1>
//           <p className="mt-1 text-sm text-slate-500">Manage loading sessions, trucks, shipments, and container assignments.</p>
//         </div>
//         <Link to="/terminal-loadings/new" className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"><Plus className="h-4 w-4" /> Create loading record</Link>
//       </div>

//       <div className="grid gap-4 sm:grid-cols-3">
//         <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Total records</p><p className="mt-2 text-2xl font-bold text-slate-900">{total}</p></div>
//         <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Open on this page</p><p className="mt-2 text-2xl font-bold text-emerald-700">{records.filter((record) => !record.isClosed).length}</p></div>
//         <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-sm text-slate-500">Closed on this page</p><p className="mt-2 text-2xl font-bold text-slate-700">{records.filter((record) => record.isClosed).length}</p></div>
//       </div>

//       <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
//         <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
//           <div className="relative w-full sm:max-w-md"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={filters.search ?? ""} onChange={(event) => changeFilter({ search: event.target.value })} placeholder="Search client, shipment, truck plate or container..." className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" /></div>
//           <select value={filters.isClosed ?? ""} onChange={(event) => changeFilter({ isClosed: event.target.value ? event.target.value as "true" | "false" : undefined })} className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600"><option value="">All records</option><option value="false">Open only</option><option value="true">Closed only</option></select>
//         </div>

//         {query.isFetching && !query.isLoading && <div className="flex items-center gap-2 px-5 py-3 text-xs text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Updating records...</div>}
//         {query.isLoading ? (
//           <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="h-5 w-5 animate-spin" /> Loading terminal loading records...</div>
//         ) : query.isError ? (
//           <div className="p-10 text-center"><p className="font-semibold text-red-700">Unable to load terminal loading records</p><p className="mt-1 text-sm text-slate-500">Check the API connection and your VIEW_TERMINAL_LOADINGS permission.</p><button onClick={() => void query.refetch()} className="mt-4 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-slate-50">Try again</button></div>
//         ) : records.length === 0 ? (
//           <div className="p-12 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100"><Truck className="h-6 w-6 text-slate-400" /></div><h3 className="mt-4 font-semibold text-slate-900">No loading records found</h3><p className="mt-1 text-sm text-slate-500">Create a loading record to begin assigning trucks and containers.</p><Link to="/terminal-loadings/new" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"><Plus className="h-4 w-4" /> Create loading record</Link></div>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[760px] text-left text-sm">
//               <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3 font-semibold">Client / Loading</th><th className="px-5 py-3 font-semibold">Loading date</th><th className="px-5 py-3 font-semibold">Trucks</th><th className="px-5 py-3 font-semibold">Documents</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 text-right font-semibold">Action</th></tr></thead>
//               <tbody className="divide-y divide-slate-100">
//                 {records.map((record) => (
//                   <tr key={record.id} className="hover:bg-slate-50/70">
//                     <td className="px-5 py-4"><p className="font-semibold text-slate-900">{record.clientName}</p><p className="mt-1 text-xs text-slate-500">{record.id}</p></td>
//                     <td className="px-5 py-4"><span className="inline-flex items-center gap-2 text-slate-700"><CalendarDays className="h-4 w-4 text-slate-400" />{formatDate(record.loadingDate)}</span></td>
//                     <td className="px-5 py-4"><span className="font-semibold text-slate-900">{record._count?.items ?? record.items.length}</span><span className="ml-1 text-slate-500">truck(s)</span></td>
//                     <td className="px-5 py-4 text-slate-700">{record._count?.documents ?? 0}</td>
//                     <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${record.isClosed ? "bg-slate-100 text-slate-700" : "bg-emerald-50 text-emerald-700"}`}>{record.isClosed ? "Closed" : "Open"}</span></td>
//                     <td className="px-5 py-4 text-right"><Link to={`/terminal-loadings/${record.id}`} className="font-semibold text-emerald-700 hover:underline">View details</Link></td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}

//         {!query.isLoading && !query.isError && records.length > 0 && (
//           <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-slate-500">Page <strong className="text-slate-800">{page}</strong> of <strong className="text-slate-800">{totalPages}</strong> · {total} total records</p><div className="flex gap-2"><button disabled={page <= 1 || query.isFetching} onClick={() => setFilters((current) => ({ ...current, page: Math.max((current.page ?? 1) - 1, 1) }))} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"><ChevronLeft className="h-4 w-4" /> Previous</button><button disabled={page >= totalPages || query.isFetching} onClick={() => setFilters((current) => ({ ...current, page: (current.page ?? 1) + 1 }))} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40">Next <ChevronRight className="h-4 w-4" /></button></div></div>
//         )}
//       </section>
//     </div>
//   );
// }
import { useState, type KeyboardEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  Plus,
  Search,
  Truck,
} from "lucide-react";

import type { TerminalLoadingQuery } from "../types/terminal-loading";
import { useTerminalLoadings } from "../hooks/useTerminalLoadings";

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getStatusClasses(isClosed: boolean) {
  return isClosed
    ? "border-slate-200 bg-slate-100 text-slate-700"
    : "border-emerald-200 bg-emerald-50 text-emerald-800";
}

export default function TerminalLoadingsPage() {
  const navigate = useNavigate();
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
  const pageSize = pagination?.limit ?? filters.limit ?? 10;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const total = pagination?.total ?? 0;
  const openOnPage = records.filter((record) => !record.isClosed).length;
  const closedOnPage = records.filter((record) => record.isClosed).length;

  function changeFilter(patch: Partial<TerminalLoadingQuery>) {
    setFilters((current) => ({ ...current, ...patch, page: 1 }));
  }

  function openDetails(id: string) {
    navigate(`/terminal-loadings/${id}`);
  }

  function handleRowKeyDown(
    event: KeyboardEvent<HTMLTableRowElement>,
    id: string,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDetails(id);
    }
  }

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Page heading */}
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Terminal Loading
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-5 text-slate-500 sm:text-base sm:leading-6">
            Manage loading sessions, trucks, shipments, and container assignments.
          </p>
        </div>

        <Link
          to="/terminal-loadings/new"
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create loading record
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-3 sm:gap-4">
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
          <p className="text-xs font-medium leading-4 text-slate-500 sm:text-sm">Total records</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900 sm:mt-2 sm:text-3xl">
            {total}
          </p>
        </div>
        <div className="min-w-0 rounded-xl border border-emerald-100 bg-white p-3 shadow-sm sm:p-4">
          <p className="text-xs font-medium leading-4 text-slate-500 sm:text-sm">Open on this page</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-emerald-700 sm:mt-2 sm:text-3xl">
            {openOnPage}
          </p>
        </div>
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
          <p className="text-xs font-medium leading-4 text-slate-500 sm:text-sm">Closed on this page</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-700 sm:mt-2 sm:text-3xl">
            {closedOnPage}
          </p>
        </div>
      </div>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Search and filters */}
        <div className="flex min-w-0 flex-col gap-3 border-b border-slate-200 p-3 sm:p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative min-w-0 flex-1 md:max-w-xl">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.search ?? ""}
              onChange={(event) => changeFilter({ search: event.target.value })}
              placeholder="Search client, shipment, truck plate or container..."
              aria-label="Search terminal loading records"
              className="h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          <select
            value={filters.isClosed ?? ""}
            onChange={(event) =>
              changeFilter({
                isClosed: event.target.value
                  ? (event.target.value as "true" | "false")
                  : undefined,
              })
            }
            aria-label="Filter by loading status"
            className="h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 md:w-48"
          >
            <option value="">All records</option>
            <option value="false">Open only</option>
            <option value="true">Closed only</option>
          </select>
        </div>

        {query.isFetching && !query.isLoading && (
          <div
            className="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5 text-xs text-slate-500 sm:px-5"
            role="status"
            aria-live="polite"
          >
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Updating records...
          </div>
        )}

        {query.isLoading ? (
          <div className="flex min-h-56 items-center justify-center gap-2 px-4 py-12 text-center text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            Loading terminal loading records...
          </div>
        ) : query.isError ? (
          <div className="px-4 py-12 text-center sm:px-8">
            <p className="font-semibold text-red-700">
              Unable to load terminal loading records
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-5 text-slate-500">
              Check the API connection and your VIEW_TERMINAL_LOADINGS permission.
            </p>
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            >
              Try again
            </button>
          </div>
        ) : records.length === 0 ? (
          <div className="px-4 py-12 text-center sm:px-8 sm:py-14">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
              <Truck className="h-6 w-6 text-slate-400" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">
              No loading records found
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm leading-5 text-slate-500">
              Create a loading record to begin assigning trucks and containers.
            </p>
            <Link
              to="/terminal-loadings/new"
              className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-500/20"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create loading record
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile and tablet: full-width tappable record cards */}
            <div className="grid min-w-0 grid-cols-1 gap-3 p-3 lg:hidden sm:gap-4 sm:p-4">
              {records.map((record, index) => {
                const serialNumber = (page - 1) * pageSize + index + 1;
                const truckCount = record._count?.items ?? record.items.length;
                const documentCount = record._count?.documents ?? 0;

                return (
                  <Link
                    key={record.id}
                    to={`/terminal-loadings/${record.id}`}
                    aria-label={`Open terminal loading record ${serialNumber}: ${record.clientName}`}
                    className="group block min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-emerald-300 hover:bg-emerald-50/20 hover:shadow-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/15 active:bg-emerald-50/50 sm:p-4"
                  >
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 px-2 text-xs font-bold tabular-nums text-emerald-800 ring-1 ring-emerald-100">
                          {serialNumber}
                        </span>
                        <div className="min-w-0">
                          <p className="break-words text-sm font-bold leading-5 text-slate-900 group-hover:text-emerald-800 sm:text-base">
                            {record.clientName || "Unnamed client"}
                          </p>
                          <p className="mt-1 break-all text-[11px] leading-4 text-slate-400">
                            {record.id}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${getStatusClasses(record.isClosed)}`}
                      >
                        {record.isClosed ? "Closed" : "Open"}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                          Loading date
                        </p>
                        <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
                          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          <span className="break-words">{formatDate(record.loadingDate)}</span>
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                          Trucks
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
                          <Truck className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          {truckCount}
                        </p>
                      </div>

                      <div className="col-span-2 flex min-w-0 items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-xs text-slate-500">
                          <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {documentCount} {documentCount === 1 ? "document" : "documents"}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700">
                          View details
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Desktop: table with clickable rows */}
            <div className="hidden min-w-0 lg:block">
              <table className="w-full table-fixed text-left text-sm">
                <caption className="sr-only">Terminal loading records. Select a row to open its details.</caption>
                <colgroup>
                  <col className="w-[8%]" />
                  <col className="w-[29%]" />
                  <col className="w-[19%]" />
                  <col className="w-[15%]" />
                  <col className="w-[13%]" />
                  <col className="w-[16%]" />
                </colgroup>
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3.5 font-semibold">S/N</th>
                    <th scope="col" className="px-4 py-3.5 font-semibold">Client / Loading</th>
                    <th scope="col" className="px-4 py-3.5 font-semibold">Loading date</th>
                    <th scope="col" className="px-4 py-3.5 font-semibold">Trucks</th>
                    <th scope="col" className="px-4 py-3.5 font-semibold">Documents</th>
                    <th scope="col" className="px-4 py-3.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((record, index) => {
                    const serialNumber = (page - 1) * pageSize + index + 1;
                    const truckCount = record._count?.items ?? record.items.length;
                    const documentCount = record._count?.documents ?? 0;

                    return (
                      <tr
                        key={record.id}
                        role="link"
                        tabIndex={0}
                        aria-label={`Open terminal loading record ${serialNumber}: ${record.clientName}`}
                        onClick={() => openDetails(record.id)}
                        onKeyDown={(event) => handleRowKeyDown(event, record.id)}
                        className="cursor-pointer outline-none transition hover:bg-emerald-50/50 focus-visible:bg-emerald-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600"
                      >
                        <td className="px-4 py-4 align-middle">
                          <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-slate-100 px-2 text-xs font-bold tabular-nums text-slate-700">
                            {serialNumber}
                          </span>
                        </td>
                        <td className="px-4 py-4 align-middle">
                          <p className="break-words font-semibold text-slate-900">{record.clientName || "Unnamed client"}</p>
                          <p className="mt-1 break-all text-[11px] text-slate-400">{record.id}</p>
                        </td>
                        <td className="px-4 py-4 align-middle">
                          <span className="inline-flex min-w-0 items-center gap-2 text-slate-700">
                            <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                            <span className="break-words">{formatDate(record.loadingDate)}</span>
                          </span>
                        </td>
                        <td className="px-4 py-4 align-middle">
                          <span className="font-semibold tabular-nums text-slate-900">{truckCount}</span>
                          <span className="ml-1 text-xs text-slate-500">{truckCount === 1 ? "truck" : "trucks"}</span>
                        </td>
                        <td className="px-4 py-4 align-middle">
                          <span className="inline-flex items-center gap-1.5 text-slate-700">
                            <FileText className="h-4 w-4 text-slate-400" aria-hidden="true" />
                            {documentCount}
                          </span>
                        </td>
                        <td className="px-4 py-4 align-middle">
                          <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(record.isClosed)}`}>
                            {record.isClosed ? "Closed" : "Open"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Pagination */}
        {!query.isLoading && !query.isError && records.length > 0 && (
          <div className="flex min-w-0 flex-col gap-3 border-t border-slate-200 px-3 py-3.5 sm:px-4 sm:py-4 md:flex-row md:items-center md:justify-between">
            <p className="text-xs leading-5 text-slate-500 sm:text-sm">
              Page <strong className="text-slate-800">{page}</strong> of{" "}
              <strong className="text-slate-800">{totalPages}</strong>
              <span className="mx-1.5 text-slate-300">·</span>
              {total} total {total === 1 ? "record" : "records"}
            </p>

            <div className="grid grid-cols-2 gap-2 md:flex md:justify-end">
              <button
                type="button"
                disabled={page <= 1 || query.isFetching}
                onClick={() =>
                  setFilters((current) => ({
                    ...current,
                    page: Math.max(page - 1, 1),
                  }))
                }
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages || query.isFetching}
                onClick={() =>
                  setFilters((current) => ({
                    ...current,
                    page: Math.min(page + 1, totalPages),
                  }))
                }
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
