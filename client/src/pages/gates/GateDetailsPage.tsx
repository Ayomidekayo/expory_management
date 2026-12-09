import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DoorOpen,
  Edit3,
  FileText,
  Package,
  Plus,
  Ship,
  Trash2,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";

import type {
  GateMovementItem,
  GateMovementStatus,
} from "../../api/gate-movement.api";
import type { Container } from "../../types/container.type";
import {
  useCreateGateMovementItem,
  useDeleteGateMovement,
  useGateMovement,
} from "../../hooks/gates/useGateMovements";
import DeleteGateMovementModal from "../../components/gates/DeleteGateMovementModal";
import GateMovementDocumentsCard from "../../components/gates/GateMovementDocumentsCard";
import GateMovementItemForm, {
  type GateMovementItemFormValues,
} from "../../components/gates/GateMovementItemForm";
import api from "../../lib/axios";

function isContainerRecord(value: unknown): value is Container {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string" && typeof record.containerNumber === "string";
}

function extractContainers(payload: unknown): Container[] {
  if (Array.isArray(payload)) return payload.filter(isContainerRecord);
  if (!payload || typeof payload !== "object") return [];

  const record = payload as Record<string, unknown>;
  for (const key of ["data", "items", "results", "containers"]) {
    const nested = record[key];
    if (Array.isArray(nested)) return nested.filter(isContainerRecord);
    if (nested && typeof nested === "object") {
      const extracted = extractContainers(nested);
      if (extracted.length > 0) return extracted;
    }
  }
  return [];
}

function formatStatus(status: GateMovementStatus) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function getStatusClasses(status: GateMovementStatus) {
  switch (status) {
    case "CROSSED":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "CLEARED":
      return "bg-blue-50 text-blue-700 ring-blue-200";
    case "CANCELLED":
      return "bg-red-50 text-red-700 ring-red-200";
    default:
      return "bg-amber-50 text-amber-700 ring-amber-200";
  }
}

function StatusIcon({ status }: { status: GateMovementStatus }) {
  if (status === "CROSSED") return <DoorOpen size={15} />;
  if (status === "CLEARED") return <CheckCircle2 size={15} />;
  if (status === "CANCELLED") return <XCircle size={15} />;
  return <Clock3 size={15} />;
}

function formatDate(value?: string | null, dateOnly = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return dateOnly
    ? date.toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : date.toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value?.trim() || "—"}
      </p>
    </div>
  );
}

function StatusPill({ status }: { status: GateMovementStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusClasses(status)}`}
    >
      <StatusIcon status={status} />
      {formatStatus(status)}
    </span>
  );
}

function TimelineItem({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 rounded-full bg-slate-100 p-2 text-slate-500">
        <CalendarDays size={14} />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="mt-0.5 text-xs text-slate-500">{formatDate(value)}</p>
      </div>
    </div>
  );
}

function GateItemCard({ item, index }: { item: GateMovementItem; index: number }) {
  const shipment = item.container?.shipment;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Package size={19} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Entry {index + 1} · {formatDate(item.itemDate, true)}
            </p>
            <h3 className="mt-1 break-words text-lg font-bold text-slate-900">
              {item.containerNumber || item.container?.containerNumber || "Manual container entry"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {item.gateType === "ECOWAS_GATE" ? "ECOWAS Gate" : "Terminal Gate"}
            </p>
          </div>
        </div>
        <StatusPill status={item.status} />
      </div>

      <div className="grid gap-6 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
        <section className="min-w-0 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Truck size={17} className="text-slate-400" /> Truck information
          </div>
          <InfoItem label="Front plate" value={item.truckFrontPlate} />
          <InfoItem label="Back plate" value={item.truckBackPlate} />
          <InfoItem label="Yard / store number" value={item.yardStoreNumber} />
        </section>

        <section className="min-w-0 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Package size={17} className="text-slate-400" /> Container information
          </div>
          <InfoItem label="Container number" value={item.containerNumber} />
          <InfoItem label="Container ID" value={item.container?.id || item.containerId} />
          <InfoItem
            label="Container size / type"
            value={[item.container?.containerSize, item.container?.containerType]
              .filter(Boolean)
              .join(" / ")}
          />
        </section>

        <section className="min-w-0 space-y-4 sm:col-span-2 xl:col-span-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Ship size={17} className="text-slate-400" /> Shipment information
          </div>
          <InfoItem label="Shipment number" value={shipment?.shipmentNumber || "Not linked"} />
          <InfoItem label="Shipment status" value={shipment?.status} />
          <InfoItem label="Transport mode" value={shipment?.transportMode} />
        </section>
      </div>

      <div className="grid gap-4 border-t border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-3 sm:px-6">
        <TimelineItem label="Entry created" value={item.createdAt || item.itemDate} />
        <TimelineItem label="Cleared" value={item.clearedAt} />
        <TimelineItem label="Crossed" value={item.crossedAt} />
      </div>

      {item.notes?.trim() && (
        <div className="border-t border-slate-100 px-4 py-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Entry notes</p>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
            {item.notes}
          </p>
        </div>
      )}
    </article>
  );
}

export default function GateDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [addItemOpen, setAddItemOpen] = useState(false);

  const {
    data: response,
    isLoading,
    isError,
  } = useGateMovement(id);
  const deleteMovement = useDeleteGateMovement();
  const createItem = useCreateGateMovementItem();
  const movement = response?.data;
  const items = movement?.items ?? [];

  const {
    data: containers = [],
    isLoading: isLoadingContainers,
    isError: isContainersError,
  } = useQuery({
    queryKey: ["gate-container-options"],
    queryFn: async () => {
      const { data } = await api.get<unknown>("/containers", {
        params: { limit: 100 },
      });
      return extractContainers(data);
    },
    staleTime: 5 * 60 * 1000,
    enabled: addItemOpen,
  });

  function handleCreateItem(values: GateMovementItemFormValues) {
    if (!movement) return;

    createItem.mutate(
      {
        gateMovementId: movement.id,
        payload: values,
      },
      {
        onSuccess: () => setAddItemOpen(false),
      },
    );
  }

  function handleDelete() {
    if (!movement) return;
    deleteMovement.mutate(movement.id, {
      onSuccess: () => {
        setDeleteOpen(false);
        navigate("/gates");
      },
    });
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-52 animate-pulse rounded-xl bg-slate-200" />
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (isError || !movement) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <h2 className="text-lg font-semibold text-red-800">Gate movement not found</h2>
        <p className="mt-2 text-sm text-red-600">
          The gate movement may have been deleted or the requested ID is invalid.
        </p>
        <button
          type="button"
          onClick={() => navigate("/gates")}
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <ArrowLeft size={17} /> Back to Gates
        </button>
      </div>
    );
  }

  const statusCounts = items.reduce(
    (counts, item) => {
      counts[item.status] += 1;
      return counts;
    },
    { PENDING: 0, CLEARED: 0, CROSSED: 0, CANCELLED: 0 } as Record<GateMovementStatus, number>,
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <button
            type="button"
            onClick={() => navigate("/gates")}
            className="mt-1 shrink-0 rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-50"
            aria-label="Back to gates"
          >
            <ArrowLeft size={19} />
          </button>
          <div className="min-w-0">
            <p className="text-sm text-slate-500">Gate Movement</p>
            <h1 className="mt-0.5 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {movement.clientName}
            </h1>
            <p className="mt-1 text-sm text-slate-500">Parent record and its individual truck/container entries.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 sm:pl-12 lg:pl-0">
          <button
            type="button"
            onClick={() => navigate(`/gates/${movement.id}/edit`)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Edit3 size={17} /> Edit parent
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            <Trash2 size={17} /> Delete parent
          </button>
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <FileText size={18} className="text-slate-400" /> Parent record information
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <InfoItem label="Client" value={movement.clientName} />
          <InfoItem label="Linked client" value={movement.client?.companyName || "Not linked"} />
          <InfoItem label="Gate date" value={formatDate(movement.gateDate, true)} />
          <InfoItem label="Number of entries" value={String(movement._count?.items ?? items.length)} />
        </div>
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {(["PENDING", "CLEARED", "CROSSED", "CANCELLED"] as GateMovementStatus[]).map((status) => (
            <span key={status} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              {formatStatus(status)}: {statusCounts[status]}
            </span>
          ))}
        </div>
        <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <TimelineItem label="Parent created" value={movement.createdAt} />
          <TimelineItem label="Last updated" value={movement.updatedAt} />
        </div>
        {movement.notes?.trim() && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Parent notes</p>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{movement.notes}</p>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Truck / container entries</h2>
            <p className="mt-1 text-sm text-slate-500">
              Each entry has its own date, gate type, status, vehicle and container information.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-semibold text-slate-500">{items.length} {items.length === 1 ? "entry" : "entries"}</p>
            <button
              type="button"
              onClick={() => setAddItemOpen(true)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
            >
              <Plus size={17} /> Add truck / container
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Package size={22} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">No entries added yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              This parent record is ready for its first truck or container entry.
            </p>
            <button
              type="button"
              onClick={() => setAddItemOpen(true)}
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
            >
              <Plus size={17} /> Add first entry
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, index) => (
              <GateItemCard key={item.id} item={item} index={index} />
            ))}
          </div>
        )}
      </section>

      <GateMovementDocumentsCard movement={movement} />

      {addItemOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !createItem.isPending) {
              setAddItemOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-gate-item-title"
            className="flex max-h-[96dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl bg-slate-50 shadow-2xl sm:max-h-[92dvh] sm:rounded-2xl"
          >
            <div className="sticky top-0 z-20 flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 sm:py-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {movement.clientName} · Gate movement
                </p>
                <h2 id="add-gate-item-title" className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                  Add truck / container entry
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Record one truck visit and its container details under this parent record.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddItemOpen(false)}
                disabled={createItem.isPending}
                aria-label="Close add entry dialog"
                className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-6">
              <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                <CalendarDays size={17} className="shrink-0" />
                <span>Parent gate date: <strong>{formatDate(movement.gateDate, true)}</strong>. Enter the actual date for this individual gate entry below.</span>
              </div>

              {isContainersError && (
                <p role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  Existing container options could not be loaded. You can still enter the container number manually.
                </p>
              )}

              {createItem.isError && (
                <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  Unable to add this entry. Check the details and try again.
                </p>
              )}

              <GateMovementItemForm
                containers={containers}
                loadingContainers={isLoadingContainers}
                loading={createItem.isPending}
                submitLabel="Add entry to gate movement"
                onSubmit={handleCreateItem}
                onCancel={() => setAddItemOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      <DeleteGateMovementModal
        open={deleteOpen}
        clientName={movement.clientName}
        itemCount={movement._count?.items ?? items.length}
        loading={deleteMovement.isPending}
        onClose={() => {
          if (!deleteMovement.isPending) setDeleteOpen(false);
        }}
        onConfirm={handleDelete}
      />
    </div>
  );
}
