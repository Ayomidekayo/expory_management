import {
  CalendarDays,
  Check,
  ChevronsUpDown,
  Container as ContainerIcon,
  Loader2,
  Truck,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";

import type { GateMovementStatus, GateType } from "../../api/gate-movement.api";
import type { Container } from "../../types/container.type";
import GateContainerPreview from "./GateContainerPreview";

export interface GateMovementItemFormValues {
  itemDate: string;
  containerId?: string;
  containerNumber: string;
  yardStoreNumber?: string;
  truckFrontPlate: string;
  truckBackPlate: string;
  gateType: GateType;
  status: GateMovementStatus;
  notes?: string;
}

interface Props {
  containers: Container[];
  loadingContainers?: boolean;
  loading?: boolean;
  initialValues?: Partial<GateMovementItemFormValues>;
  submitLabel?: string;
  onSubmit: (values: GateMovementItemFormValues) => void;
  onCancel: () => void;
}

function getTodayLocalDate() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export default function GateMovementItemForm({
  containers,
  loadingContainers = false,
  loading = false,
  initialValues,
  submitLabel = "Add gate item",
  onSubmit,
  onCancel,
}: Props) {
  const [containerSearch, setContainerSearch] = useState("");
  const [containerOpen, setContainerOpen] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState<Container | null>(() =>
    containers.find((container) => container.id === initialValues?.containerId) ?? null,
  );
  const [containerNumber, setContainerNumber] = useState(initialValues?.containerNumber ?? "");
  const [itemDate, setItemDate] = useState(initialValues?.itemDate?.slice(0, 10) ?? getTodayLocalDate());
  const [yardStoreNumber, setYardStoreNumber] = useState(initialValues?.yardStoreNumber ?? "");
  const [truckFrontPlate, setTruckFrontPlate] = useState(initialValues?.truckFrontPlate ?? "");
  const [truckBackPlate, setTruckBackPlate] = useState(initialValues?.truckBackPlate ?? "");
  const [gateType, setGateType] = useState<GateType>(initialValues?.gateType ?? "TERMINAL_GATE");
  const [status, setStatus] = useState<GateMovementStatus>(initialValues?.status ?? "PENDING");
  const [notes, setNotes] = useState(initialValues?.notes ?? "");

  const filteredContainers = useMemo(() => {
    const search = containerSearch.trim().toLowerCase();
    if (!search) return containers;
    return containers.filter((container) =>
      container.containerNumber.toLowerCase().includes(search),
    );
  }, [containers, containerSearch]);

  function selectContainer(container: Container) {
    setSelectedContainer(container);
    setContainerNumber(container.containerNumber);
    setContainerOpen(false);
    setContainerSearch("");
  }

  function switchToManualEntry() {
    setSelectedContainer(null);
    setContainerNumber("");
    setContainerOpen(false);
    setContainerSearch("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!containerNumber.trim() || !itemDate || !truckFrontPlate.trim() || !truckBackPlate.trim()) return;
    onSubmit({
      itemDate: new Date(`${itemDate}T00:00:00`).toISOString(),
      containerId: selectedContainer?.id,
      containerNumber: containerNumber.trim().toUpperCase(),
      yardStoreNumber: yardStoreNumber.trim() || undefined,
      truckFrontPlate: truckFrontPlate.trim().toUpperCase(),
      truckBackPlate: truckBackPlate.trim().toUpperCase(),
      gateType,
      status,
      notes: notes.trim() || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <ContainerIcon size={20} />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-slate-900">Container information</h2>
            <p className="mt-1 text-sm text-slate-500">Select an existing container or enter its number manually.</p>
          </div>
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          <div className="min-w-0">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Existing container</label>
            <div className="relative">
              <button
                type="button"
                aria-expanded={containerOpen}
                onClick={() => setContainerOpen((current) => !current)}
                className="flex min-h-12 w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-left text-sm outline-none transition hover:border-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              >
                <span className={`min-w-0 truncate ${selectedContainer ? "font-medium text-slate-900" : "text-slate-500"}`}>
                  {selectedContainer?.containerNumber ?? "Search and select a container"}
                </span>
                <ChevronsUpDown size={17} className="shrink-0 text-slate-400" />
              </button>

              {containerOpen && (
                <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-200 p-3">
                    <input
                      value={containerSearch}
                      onChange={(event) => setContainerSearch(event.target.value)}
                      autoFocus
                      placeholder="Search container number..."
                      className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                    />
                  </div>
                  <div className="max-h-60 overflow-y-auto p-2">
                    {loadingContainers ? (
                      <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-slate-500">
                        <Loader2 size={17} className="animate-spin" /> Loading containers...
                      </div>
                    ) : filteredContainers.length === 0 ? (
                      <p className="px-4 py-6 text-center text-sm text-slate-500">No containers found.</p>
                    ) : filteredContainers.map((container) => (
                      <button
                        key={container.id}
                        type="button"
                        onClick={() => selectContainer(container)}
                        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-slate-50"
                      >
                        <span className="min-w-0">
                          <span className="block break-all text-sm font-semibold text-slate-900">{container.containerNumber}</span>
                          <span className="mt-0.5 block text-xs text-slate-500">{container.containerSize} · {container.containerType}</span>
                        </span>
                        {selectedContainer?.id === container.id && <Check size={17} className="shrink-0 text-emerald-600" />}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-slate-200 p-2">
                    <button type="button" onClick={switchToManualEntry} className="min-h-11 w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                      Enter container manually
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="gate-item-container-number" className="mb-2 block text-sm font-semibold text-slate-700">Container number <span className="text-red-500">*</span></label>
              <input
                id="gate-item-container-number"
                value={containerNumber}
                onChange={(event) => {
                  setContainerNumber(event.target.value);
                  if (selectedContainer && event.target.value !== selectedContainer.containerNumber) setSelectedContainer(null);
                }}
                placeholder="e.g. MSCU1234567"
                required
                className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 px-4 py-3 text-sm uppercase outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              />
              <p className="mt-1.5 text-xs text-slate-500">Automatically filled when an existing container is selected.</p>
            </div>
            <div className="min-w-0">
              <label htmlFor="gate-item-date" className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <CalendarDays size={16} className="text-slate-400" /> Item date <span className="text-red-500">*</span>
              </label>
              <input
                id="gate-item-date"
                type="date"
                value={itemDate}
                onChange={(event) => setItemDate(event.target.value)}
                required
                className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
              />
            </div>
          </div>

          {selectedContainer && <GateContainerPreview container={selectedContainer} />}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700"><Truck size={20} /></div>
          <div><h2 className="font-semibold text-slate-900">Yard and truck details</h2><p className="text-sm text-slate-500">Enter the storage location and truck registration.</p></div>
        </div>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6">
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="gate-yard-store" className="mb-2 block text-sm font-semibold text-slate-700">Yard / store number</label>
            <input id="gate-yard-store" value={yardStoreNumber} onChange={(event) => setYardStoreNumber(event.target.value)} placeholder="e.g. YD-102" className="min-h-12 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
          </div>
          <div className="min-w-0">
            <label htmlFor="gate-front-plate" className="mb-2 block text-sm font-semibold text-slate-700">Truck front plate <span className="text-red-500">*</span></label>
            <input id="gate-front-plate" value={truckFrontPlate} onChange={(event) => setTruckFrontPlate(event.target.value)} placeholder="e.g. ABC-123XY" required className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 px-4 py-3 text-sm uppercase outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
          </div>
          <div className="min-w-0">
            <label htmlFor="gate-back-plate" className="mb-2 block text-sm font-semibold text-slate-700">Truck back plate <span className="text-red-500">*</span></label>
            <input id="gate-back-plate" value={truckBackPlate} onChange={(event) => setTruckBackPlate(event.target.value)} placeholder="e.g. KJA-456AA" required className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 px-4 py-3 text-sm uppercase outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-4 sm:px-6">
          <h2 className="font-semibold text-slate-900">Gate details</h2>
          <p className="mt-1 text-sm text-slate-500">Specify the gate, item status and any notes.</p>
        </div>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6">
          <div className="min-w-0">
            <label htmlFor="gate-item-type" className="mb-2 block text-sm font-semibold text-slate-700">Gate type</label>
            <select id="gate-item-type" value={gateType} onChange={(event) => setGateType(event.target.value as GateType)} className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200">
              <option value="TERMINAL_GATE">Terminal Gate</option>
              <option value="ECOWAS_GATE">ECOWAS Gate</option>
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="gate-item-status" className="mb-2 block text-sm font-semibold text-slate-700">Status</label>
            <select id="gate-item-status" value={status} onChange={(event) => setStatus(event.target.value as GateMovementStatus)} className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200">
              <option value="PENDING">Pending</option>
              <option value="CLEARED">Cleared</option>
              <option value="CROSSED">Crossed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="gate-item-notes" className="mb-2 block text-sm font-semibold text-slate-700">Notes <span className="font-normal text-slate-400">(optional)</span></label>
            <textarea id="gate-item-notes" value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} maxLength={2000} placeholder="Add information about this gate entry..." className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" />
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button type="button" onClick={onCancel} disabled={loading} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">Cancel</button>
        <button type="submit" disabled={loading || !containerNumber.trim() || !itemDate || !truckFrontPlate.trim() || !truckBackPlate.trim()} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
          {loading && <Loader2 size={17} className="animate-spin" />}
          {loading ? "Saving item..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
