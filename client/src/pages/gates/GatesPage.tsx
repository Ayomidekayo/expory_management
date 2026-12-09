import { Loader2, Plus, RefreshCw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  useDeleteGateMovement,
  useGateMovements,
  useGateStatistics,
} from "../../hooks/gates/useGateMovements";
import GateStatisticsCards from "../../components/gates/GateStatisticsCards";
import GateMovementsTable from "../../components/gates/GateMovementsTable";
import DeleteGateMovementModal from "../../components/gates/DeleteGateMovementModal";

import type {
  GateMovement,
  GateMovementStatus,
  GateType,
} from "../../api/gate-movement.api";

export default function GatesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [gateType, setGateType] = useState<GateType | "">("");
  const [status, setStatus] = useState<GateMovementStatus | "">("");
  const [currentPage, setCurrentPage] = useState(1);
  const [movementToDelete, setMovementToDelete] = useState<GateMovement | null>(null);
  const pageLimit = 10;

  const filters = useMemo(() => ({
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(gateType ? { gateType } : {}),
    ...(status ? { status } : {}),
  }), [search, gateType, status]);

  const {
    data: movementsResponse,
    isLoading,
    isFetching,
    refetch,
  } = useGateMovements(filters);

  const movements = movementsResponse?.data ?? [];
  const { data: statisticsResponse, isLoading: statisticsLoading } = useGateStatistics();
  const deleteMovement = useDeleteGateMovement();

  const sortedMovements = useMemo(() => [...movements].sort((a, b) => {
    const dateA = new Date(a.gateDate).getTime();
    const dateB = new Date(b.gateDate).getTime();
    return dateB - dateA;
  }), [movements]);

  const total = sortedMovements.length;
  const totalPages = Math.max(Math.ceil(total / pageLimit), 1);
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageLimit;
  const paginatedMovements = sortedMovements.slice(startIndex, startIndex + pageLimit);
  const hasPreviousPage = safeCurrentPage > 1;
  const hasNextPage = safeCurrentPage < totalPages;

  function changeSearch(value: string) {
    setSearch(value);
    setCurrentPage(1);
  }

  function changeGateType(value: GateType | "") {
    setGateType(value);
    setCurrentPage(1);
  }

  function changeStatus(value: GateMovementStatus | "") {
    setStatus(value);
    setCurrentPage(1);
  }

  function confirmDelete() {
    if (!movementToDelete) return;
    deleteMovement.mutate(movementToDelete.id, {
      onSuccess: () => {
        setMovementToDelete(null);
        if (paginatedMovements.length === 1 && safeCurrentPage > 1) {
          setCurrentPage((page) => Math.max(page - 1, 1));
        }
      },
    });
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-5 sm:space-y-6">
      <header className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Gate Movements</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
            Manage client gate records and the individual truck/container entries recorded under each date.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/gates/create")}
          className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
        >
          <Plus size={18} /> Create Gate Movement
        </button>
      </header>

      <GateStatisticsCards statistics={statisticsResponse?.data} isLoading={statisticsLoading} />

      <section aria-label="Filter gate movements" className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_190px_190px_auto]">
          <label className="relative block min-w-0">
            <span className="sr-only">Search gate movements</span>
            <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
              placeholder="Search client, container or truck plate..."
              className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </label>

          <label className="min-w-0">
            <span className="sr-only">Filter by gate type</span>
            <select value={gateType} onChange={(event) => changeGateType(event.target.value as GateType | "")} className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200">
              <option value="">All gate types</option>
              <option value="TERMINAL_GATE">Terminal Gate</option>
              <option value="ECOWAS_GATE">ECOWAS Gate</option>
            </select>
          </label>

          <label className="min-w-0">
            <span className="sr-only">Filter by item status</span>
            <select value={status} onChange={(event) => changeStatus(event.target.value as GateMovementStatus | "")} className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200">
              <option value="">All item statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CLEARED">Cleared</option>
              <option value="CROSSED">Crossed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </label>

          <button type="button" onClick={() => void refetch()} disabled={isFetching} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60">
            <RefreshCw size={17} className={isFetching ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </section>

      {isFetching && !isLoading && (
        <div className="flex items-center gap-2 text-sm text-slate-500" aria-live="polite">
          <Loader2 className="h-4 w-4 animate-spin" /> Refreshing Gate Movements...
        </div>
      )}

      <GateMovementsTable
        movements={paginatedMovements}
        isLoading={isLoading}
        currentPage={safeCurrentPage}
        pageLimit={pageLimit}
        onDelete={setMovementToDelete}
      />

      {!isLoading && total > 0 && (
        <nav aria-label="Gate movement pagination" className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <p className="text-center text-sm text-slate-500 sm:text-left">
            Page <strong className="text-slate-900">{safeCurrentPage}</strong> of <strong className="text-slate-900">{totalPages}</strong>
            <span className="mx-2 text-slate-300">·</span>{total} {total === 1 ? "record" : "records"}
          </p>
          <div className="flex w-full gap-2 sm:w-auto">
            <button type="button" disabled={!hasPreviousPage || isFetching} onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))} className="min-h-11 flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-28 sm:flex-none">Previous</button>
            <button type="button" disabled={!hasNextPage || isFetching} onClick={() => setCurrentPage((page) => Math.min(page + 1, totalPages))} className="min-h-11 flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-28 sm:flex-none">Next</button>
          </div>
        </nav>
      )}

      <DeleteGateMovementModal
        open={Boolean(movementToDelete)}
        clientName={movementToDelete?.clientName}
        itemCount={movementToDelete?._count?.items ?? movementToDelete?.items?.length ?? 0}
        loading={deleteMovement.isPending}
        onClose={() => {
          if (!deleteMovement.isPending) setMovementToDelete(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
