import { useMemo, useState, type FormEvent } from "react";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { TerminalLoadingContainerSize, TerminalLoadingShipmentOption } from "../types/terminal-loading";
import { useTerminalLoadingShipments } from "../hooks/useTerminalLoadingOptions";
import { useAddTerminalLoadingItem } from "../hooks/useTerminalLoadingMutations";


interface ContainerRow {
  containerNumber: string;
  size: TerminalLoadingContainerSize;
}

interface Props {
  terminalLoadingId: string;
  onClose: () => void;
}

const inputClass = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";
const labelClass = "block text-sm font-medium text-slate-700";

export default function AddTerminalLoadingItemForm({ terminalLoadingId, onClose }: Props) {
  const [shipmentMode, setShipmentMode] = useState<"EXISTING" | "MANUAL">("EXISTING");
  const [shipmentSearch, setShipmentSearch] = useState("");
  const [shipmentId, setShipmentId] = useState("");
  const [manualShipmentNumber, setManualShipmentNumber] = useState("");
  const [frontPlateNumber, setFrontPlateNumber] = useState("");
  const [backPlateNumber, setBackPlateNumber] = useState("");
  const [remarks, setRemarks] = useState("");
  const [containers, setContainers] = useState<ContainerRow[]>([
    { containerNumber: "", size: "FT40" },
  ]);

  const shipmentsQuery = useTerminalLoadingShipments(shipmentSearch);
  const addMutation = useAddTerminalLoadingItem();
  const shipmentList = shipmentsQuery.data ?? [];
  const totalFeet = useMemo(
    () => containers.reduce((total, container) => total + (container.size === "FT20" ? 20 : 40), 0),
    [containers],
  );
  const selectedShipment = shipmentList.find((shipment) => shipment.id === shipmentId);

  function updateContainer(index: number, patch: Partial<ContainerRow>) {
    setContainers((current) => current.map((container, rowIndex) =>
      rowIndex === index ? { ...container, ...patch } : container,
    ));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedShipmentNumber = manualShipmentNumber.trim();

    if (shipmentMode === "EXISTING" && !shipmentId) {
      toast.error("Select a shipment or switch to manual entry.");
      return;
    }
    if (shipmentMode === "MANUAL" && !normalizedShipmentNumber) {
      toast.error("Enter the shipment number.");
      return;
    }
    if (containers.length === 0 || containers.some((container) => !container.size)) {
      toast.error("Add at least one container and select its size.");
      return;
    }
    if (containers.some((container) => !container.containerNumber.trim())) {
      toast.error("Enter a container number for every container.");
      return;
    }
    if (totalFeet > 80) {
      toast.error(`This truck totals ${totalFeet} feet. The maximum is 80 feet.`);
      return;
    }

    const payload = {
      ...(shipmentMode === "EXISTING" ? { shipmentId } : { shipmentNumber: normalizedShipmentNumber }),
      frontPlateNumber: frontPlateNumber.trim() || undefined,
      backPlateNumber: backPlateNumber.trim() || undefined,
      remarks: remarks.trim() || undefined,
      containers: containers.map((container) => ({
        containerNumber: container.containerNumber.trim(),
        size: container.size,
      })),
    };

    addMutation.mutate(
      { id: terminalLoadingId, payload },
      {
        onSuccess: () => {
          toast.success("Truck added to terminal loading.");
          onClose();
        },
        onError: (error: unknown) => {
          const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
          toast.error(message ?? "Unable to add this truck.");
        },
      },
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-5" role="dialog" aria-modal="true" aria-labelledby="add-truck-title">
      <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4 sm:px-6">
          <div>
            <h2 id="add-truck-title" className="text-xl font-semibold text-slate-900">Add truck to loading</h2>
            <p className="mt-1 text-sm text-slate-500">One truck entry can contain multiple containers, up to 80 feet.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold text-slate-900">Shipment information</h3>
              <div className="inline-flex rounded-lg border bg-slate-50 p-1 text-xs">
                <button type="button" onClick={() => setShipmentMode("EXISTING")} className={`rounded-md px-3 py-1.5 font-medium ${shipmentMode === "EXISTING" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"}`}>Select shipment</button>
                <button type="button" onClick={() => setShipmentMode("MANUAL")} className={`rounded-md px-3 py-1.5 font-medium ${shipmentMode === "MANUAL" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-500"}`}>Manual number</button>
              </div>
            </div>

            {shipmentMode === "EXISTING" ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  Search shipments
                  <input className={inputClass} value={shipmentSearch} onChange={(event) => setShipmentSearch(event.target.value)} placeholder="Search shipment or client..." />
                </label>
                <label className={labelClass}>
                  Shipment
                  <select className={inputClass} value={shipmentId} onChange={(event) => setShipmentId(event.target.value)}>
                    <option value="">Select shipment</option>
                    {shipmentList.map((shipment: TerminalLoadingShipmentOption) => (
                      <option key={shipment.id} value={shipment.id}>
                        {shipment.shipmentNumber}{shipment.client?.companyName ? ` — ${shipment.client.companyName}` : ""}
                      </option>
                    ))}
                  </select>
                  {shipmentsQuery.isFetching && <span className="mt-1 block text-xs text-slate-500">Loading shipment options...</span>}
                  {!shipmentsQuery.isFetching && shipmentList.length === 0 && <span className="mt-1 block text-xs text-slate-500">No matching shipments. Use manual entry if it is not in the system.</span>}
                </label>
                {selectedShipment && (
                  <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 sm:col-span-2">
                    Selected: <strong>{selectedShipment.shipmentNumber}</strong>
                    {selectedShipment.client?.companyName ? ` · ${selectedShipment.client.companyName}` : ""}
                  </div>
                )}
              </div>
            ) : (
              <label className={labelClass}>
                Shipment number
                <input className={inputClass} value={manualShipmentNumber} onChange={(event) => setManualShipmentNumber(event.target.value)} placeholder="Enter shipment number" />
              </label>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="font-semibold text-slate-900">Truck details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>Front plate number<input className={inputClass} value={frontPlateNumber} onChange={(event) => setFrontPlateNumber(event.target.value)} placeholder="e.g. ABC-123XY" /></label>
              <label className={labelClass}>Back plate number<input className={inputClass} value={backPlateNumber} onChange={(event) => setBackPlateNumber(event.target.value)} placeholder="Optional" /></label>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">Containers on this truck</h3>
                <p className="text-xs text-slate-500">Enter each container number and select its length.</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${totalFeet > 80 ? "bg-red-100 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
                {totalFeet} / 80 ft
              </span>
            </div>

            <div className="space-y-3">
              {containers.map((container, index) => (
                <div key={index} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_150px_40px] sm:items-end">
                  <label className={labelClass}>Container {index + 1} number<input className={inputClass} value={container.containerNumber} onChange={(event) => updateContainer(index, { containerNumber: event.target.value })} placeholder="Container number" /></label>
                  <label className={labelClass}>Size<select className={inputClass} value={container.size} onChange={(event) => updateContainer(index, { size: event.target.value as TerminalLoadingContainerSize })}><option value="FT20">20 feet</option><option value="FT40">40 feet</option></select></label>
                  <button type="button" onClick={() => setContainers((current) => current.filter((_, rowIndex) => rowIndex !== index))} disabled={containers.length === 1} className="flex h-10 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30" aria-label={`Remove container ${index + 1}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setContainers((current) => [...current, { containerNumber: "", size: "FT20" }])} className="inline-flex items-center gap-2 rounded-lg border border-dashed border-emerald-300 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50">
              <Plus className="h-4 w-4" /> Add another container
            </button>
            {totalFeet > 80 && <p className="text-sm font-medium text-red-600">This truck exceeds the 80-foot maximum. Remove or resize a container.</p>}
          </section>

          <label className={labelClass}>Remarks<textarea className={inputClass} rows={3} value={remarks} onChange={(event) => setRemarks(event.target.value)} placeholder="Optional notes about this truck or loading..." /></label>

          <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={addMutation.isPending || totalFeet > 80} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
              {addMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Add truck
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
