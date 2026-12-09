import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  DoorOpen,
  MoreHorizontal,
  Pencil,
  Package,
  Trash2,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import type {
  GateMovement,
  GateMovementStatus,
  GateType,
} from "../../api/gate-movement.api";

interface Props {
  movements: GateMovement[];
  isLoading?: boolean;
  currentPage?: number;
  pageLimit?: number;
  onDelete: (movement: GateMovement) => void;
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function gateLabel(gateType: GateType) {
  return gateType === "ECOWAS_GATE" ? "ECOWAS" : "Terminal";
}

function statusClasses(status: GateMovementStatus) {
  switch (status) {
    case "CROSSED": return "bg-emerald-50 text-emerald-700";
    case "CLEARED": return "bg-blue-50 text-blue-700";
    case "CANCELLED": return "bg-red-50 text-red-700";
    default: return "bg-amber-50 text-amber-700";
  }
}

function StatusIcon({ status }: { status: GateMovementStatus }) {
  if (status === "CROSSED") return <DoorOpen size={13} />;
  if (status === "CLEARED") return <CheckCircle2 size={13} />;
  if (status === "CANCELLED") return <XCircle size={13} />;
  return <Clock3 size={13} />;
}

function getItemCount(movement: GateMovement) {
  return movement._count?.items ?? movement.items?.length ?? 0;
}

function getStatusCounts(movement: GateMovement) {
  const items = movement.items ?? [];
  return {
    pending: items.filter((item) => item.status === "PENDING").length,
    cleared: items.filter((item) => item.status === "CLEARED").length,
    crossed: items.filter((item) => item.status === "CROSSED").length,
    cancelled: items.filter((item) => item.status === "CANCELLED").length,
  };
}

function getGateNames(movement: GateMovement) {
  const gates = new Set((movement.items ?? []).map((item) => item.gateType));
  return Array.from(gates).map(gateLabel);
}

function ItemStatusSummary({ movement }: { movement: GateMovement }) {
  const count = getItemCount(movement);
  const statuses = getStatusCounts(movement);
  if (!count) return <span className="text-xs text-slate-400">No items yet</span>;

  return (
    <div className="flex flex-wrap gap-1.5">
      {statuses.pending > 0 && <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700">{statuses.pending} pending</span>}
      {statuses.cleared > 0 && <span className="rounded-full bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700">{statuses.cleared} cleared</span>}
      {statuses.crossed > 0 && <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">{statuses.crossed} crossed</span>}
      {statuses.cancelled > 0 && <span className="rounded-full bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700">{statuses.cancelled} cancelled</span>}
    </div>
  );
}

function RecordActions({
  movement,
  onEdit,
  onDelete,
  mobile = false,
}: {
  movement: GateMovement;
  onEdit: () => void;
  onDelete: () => void;
  mobile?: boolean;
}) {
  return (
    <div
      className={mobile ? "grid grid-cols-2 gap-2" : "flex items-center justify-end gap-1.5"}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:border-0 sm:px-2 sm:text-sm"
        aria-label={`Edit Gate Movement for ${movement.clientName}`}
        title="Edit parent record"
      >
        <Pencil size={15} /> {mobile && <span>Edit</span>}
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 sm:px-2 sm:text-sm"
        aria-label={`Delete Gate Movement for ${movement.clientName}`}
        title="Delete parent record and its items"
      >
        <Trash2 size={15} /> {mobile && <span>Delete</span>}
      </button>
    </div>
  );
}

export default function GateMovementsTable({
  movements,
  isLoading = false,
  currentPage = 1,
  pageLimit = 10,
  onDelete,
}: Props) {
  const navigate = useNavigate();

  const openDetails = (movement: GateMovement) => navigate(`/gates/${movement.id}`);
  const openEdit = (movement: GateMovement) => navigate(`/gates/${movement.id}/edit`);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-20 animate-pulse rounded-xl bg-slate-100" />)}
        </div>
      </div>
    );
  }

  if (!movements.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center sm:py-16">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100"><MoreHorizontal className="text-slate-400" /></div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">No Gate Movements found</h3>
        <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">Create a Gate Movement parent record to start adding individual truck and container entries.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mobile and tablet: tappable cards. */}
      <div className="grid min-w-0 gap-3 lg:hidden">
        {movements.map((movement, index) => {
          const serial = (currentPage - 1) * pageLimit + index + 1;
          const itemCount = getItemCount(movement);
          const gates = getGateNames(movement);
          return (
            <article
              key={movement.id}
              role="link"
              tabIndex={0}
              aria-label={`Open Gate Movement for ${movement.clientName}`}
              onClick={() => openDetails(movement)}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openDetails(movement);
                }
              }}
              className="min-w-0 cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500 sm:p-5"
            >
              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Gate Movement #{serial}</p>
                  <h3 className="mt-1 break-words text-base font-bold text-slate-900">{movement.clientName}</h3>
                  <p className="mt-1 text-xs text-slate-500">Record date: {formatDate(movement.gateDate)}</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700">
                  <Package size={13} /> {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Gate date</p>
                  <p className="mt-1 break-words text-sm font-medium text-slate-800">{formatDate(movement.gateDate)}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Gate types</p>
                  <p className="mt-1 break-words text-sm font-medium text-slate-800">{gates.length ? gates.join(", ") : "Not assigned"}</p>
                </div>
                <div className="col-span-2 min-w-0 sm:col-span-1">
                  <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">Item status</p>
                  <ItemStatusSummary movement={movement} />
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <RecordActions movement={movement} onEdit={() => openEdit(movement)} onDelete={() => onDelete(movement)} mobile />
              </div>
              <p className="mt-2 text-center text-[11px] font-medium text-slate-400">Tap card to view all items</p>
            </article>
          );
        })}
      </div>

      {/* Laptop/desktop: the whole row opens the details page. */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="w-16 px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">S/N</th>
                <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Client</th>
                <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Gate date</th>
                <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Items</th>
                <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Gate types</th>
                <th className="min-w-[230px] px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Item status summary</th>
                <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {movements.map((movement, index) => {
                const serial = (currentPage - 1) * pageLimit + index + 1;
                const itemCount = getItemCount(movement);
                const gates = getGateNames(movement);
                return (
                  <tr
                    key={movement.id}
                    role="link"
                    tabIndex={0}
                    aria-label={`Open Gate Movement for ${movement.clientName}`}
                    onClick={() => openDetails(movement)}
                    onKeyDown={(event) => {
                      if (event.target !== event.currentTarget) return;
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openDetails(movement);
                      }
                    }}
                    className="cursor-pointer transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500"
                  >
                    <td className="px-4 py-4 text-sm font-medium text-slate-500">{serial}</td>
                    <td className="max-w-[260px] px-4 py-4">
                      <p className="break-words text-sm font-semibold text-slate-900">{movement.clientName}</p>
                      <p className="mt-1 text-xs text-slate-400">{movement.id}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-700">
                      <span className="inline-flex items-center gap-2"><CalendarDays size={15} className="text-slate-400" />{formatDate(movement.gateDate)}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"><Package size={13} />{itemCount}</span>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-700">{gates.length ? gates.join(", ") : "—"}</td>
                    <td className="px-4 py-4"><ItemStatusSummary movement={movement} /></td>
                    <td className="px-4 py-4">
                      <RecordActions movement={movement} onEdit={() => openEdit(movement)} onDelete={() => onDelete(movement)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
