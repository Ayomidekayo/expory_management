import {
  Building2,
  FileText,
  Package,
  Ship,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import type { Container } from "../../types/container.type";

interface Props {
  container: Container;
}

export default function GateContainerPreview({ container }: Props) {
  const shipment = container.shipment;

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-200/70 text-slate-700">
          <Package className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-900">Container information</h3>
          <p className="mt-0.5 text-sm text-slate-500">Details retrieved from the selected container record.</p>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <InfoItem icon={Package} label="Container" value={container.containerNumber} />
        <InfoItem icon={FileText} label="Shipment" value={shipment?.shipmentNumber} />
        <InfoItem icon={Building2} label="Client" value={shipment?.client?.companyName} />
        <InfoItem icon={UserRound} label="Exporter" value={shipment?.exporter?.name} />
        <InfoItem icon={UserRound} label="Consignee" value={shipment?.consignee?.name} />
        <InfoItem icon={Ship} label="Shipping line" value={container.shippingLine} />
      </div>
    </section>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
        <Icon className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </div>
      <p className="mt-2 break-words text-sm font-semibold text-slate-900">{value || "—"}</p>
    </div>
  );
}
