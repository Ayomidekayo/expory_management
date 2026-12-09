
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Container,
  FileText,
  Loader2,
  LockKeyhole,
  Package,
  PencilLine,
  Printer,
  ShieldCheck,
  Trash2,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../../../components/ui/button";
import AgentTransitAddItemForm from "../../components/agent-transit/AgentTransitAddItemForm";
import AgentTransitDocumentPanel from "../../components/agent-transit/AgentTransitDocumentPanel";
import {
  useAddAgentTransitItem,
  useAgentTransit,
  useCreateAgentTransitPayment,
  useDeleteAgentTransit,
  useDeleteAgentTransitItem,
  useRequestAgentTransitItemEdit,
  useReviewAgentTransitItemEdit,
} from "../../hooks/agent-transit/useAgentTransits";
import { useAuthStore } from "../../../../store/auth.store";
import type { AgentTransitItemFormValues } from "../../validations/agent-transit-form.schema";
import type { CreateAgentTransitItemPayload } from "../../api/agent-transit.api";
import type { AgentTransitItem } from "../../types/agent-transit";
import AgentTransitLanguageSwitcher from "../../components/language/AgentTransitLanguageSwitcher";
import { agentTransitI18n, AgentTransitI18nProvider } from "../../components/i18n/agentTransitI18n";
import { printAgentTransit } from "../../utils/printAgentTransit";





function dateLabel(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat(
        (agentTransitI18n.resolvedLanguage || "en").startsWith("fr")
          ? "fr-FR"
          : "en-GB",
        { day: "2-digit", month: "short", year: "numeric" },
      ).format(date);
}

function money(value: string | number, currency: string) {
  const amount = Number(value);
  const safe = Number.isFinite(amount) ? amount : 0;
  const normalized = currency === "CFA" ? "XOF" : currency || "NGN";
  try {
    return new Intl.NumberFormat(
      (agentTransitI18n.resolvedLanguage || "en").startsWith("fr")
        ? "fr-FR"
        : "en-NG",
      { style: "currency", currency: normalized, maximumFractionDigits: 2 },
    ).format(safe);
  } catch {
    return `${currency} ${safe.toLocaleString((agentTransitI18n.resolvedLanguage || "en").startsWith("fr") ? "fr-FR" : "en-NG", { maximumFractionDigits: 2 })}`;
  }
}

function Info({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value == null || value === "" ? "—" : value}
      </p>
    </div>
  );
}

function Status({ value }: { value: string }) {
  const { t } = useTranslation("agentTransit");
  const classes: Record<string, string> = {
    UNPAID: "border-rose-200 bg-rose-50 text-rose-700",
    ADVANCE: "border-amber-200 bg-amber-50 text-amber-800",
    PARTIALLY_PAID: "border-blue-200 bg-blue-50 text-blue-700",
    PAID: "border-emerald-200 bg-emerald-50 text-emerald-800",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold ${classes[value] ?? "border-slate-200 bg-slate-50 text-slate-600"}`}
    >
      {t(value)}
    </span>
  );
}

function itemPayload(
  value: AgentTransitItemFormValues,
): CreateAgentTransitItemPayload {
  const optional = (input?: string) => input?.trim() || null;
  return {
    itemType: value.itemType,
    ...(value.itemType === "CONTAINER"
      ? {
          containerId: optional(value.containerId),
          containerName: optional(value.containerName),
          containerNumber: optional(value.containerNumber),
          sealNumber: optional(value.sealNumber),
          containerType: value.containerType || null,
          containerSize: value.containerSize || null,
        }
      : {
          truckName: optional(value.truckName),
          frontPlateNumber: optional(value.frontPlateNumber),
          backPlateNumber: optional(value.backPlateNumber),
        }),
    origin: value.origin.trim(),
    destination: value.destination.trim(),
    transportMode: value.transportMode,
    transporter: optional(value.transporter),
    transitInvoice: optional(value.transitInvoice),
    agentNumber: optional(value.agentNumber),
    goodsName: value.goodsName.trim(),
    goodsDescription: optional(value.goodsDescription),
    quantity: value.quantity,
    unitPrice: value.unitPrice,
    currency: value.currency,
  };
}

function AgentTransitDetailsPageContent() {
  const { t } = useTranslation("agentTransit");
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore(
    (state) =>
      (state as any).user as
        { role?: string; permissions?: string[] } | undefined,
  );
  const isAdmin = user?.role === "ADMIN";
  const isAgent = user?.role === "AGENT";
  const can = (permission: string) =>
    isAdmin || Boolean(user?.permissions?.includes(permission));

  const { data: transit, isLoading, isError, refetch } = useAgentTransit(id);
  const addItemMutation = useAddAgentTransitItem();
  const deleteTransitMutation = useDeleteAgentTransit();
  const deleteItemMutation = useDeleteAgentTransitItem();
  const paymentMutation = useCreateAgentTransitPayment();
  const editRequestMutation = useRequestAgentTransitItemEdit();
  const reviewMutation = useReviewAgentTransitItemEdit();

  const [showAddItem, setShowAddItem] = useState(false);
  const [paymentItem, setPaymentItem] = useState<AgentTransitItem | null>(null);
  const [requestItem, setRequestItem] = useState<AgentTransitItem | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentType, setPaymentType] = useState<"ADVANCE" | "REGULAR">(
    "REGULAR",
  );
  const [paymentDate, setPaymentDate] = useState(
    new Date().toLocaleDateString("en-CA"),
  );
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentDescription, setPaymentDescription] = useState("");

  const financialSummary = useMemo(() => {
    const summary: Record<
      string,
      { price: number; paid: number; balance: number; items: number }
    > = {};
    transit?.items.forEach((item) => {
      const currency = item.currency || "NGN";
      if (!summary[currency])
        summary[currency] = { price: 0, paid: 0, balance: 0, items: 0 };
      const price = Number(item.totalPrice) || 0;
      const paid =
        item.payments?.reduce(
          (sum, payment) => sum + (Number(payment.amount) || 0),
          0,
        ) ?? 0;
      summary[currency].price += price;
      summary[currency].paid += paid;
      summary[currency].balance += Math.max(0, price - paid);
      summary[currency].items += 1;
    });
    return summary;
  }, [transit]);

  const resetPayment = () => {
    setPaymentAmount("");
    setPaymentType("REGULAR");
    setPaymentDate(new Date().toLocaleDateString("en-CA"));
    setPaymentMethod("");
    setPaymentReference("");
    setPaymentDescription("");
    setPaymentItem(null);
  };

  const handlePayment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!paymentItem) return;
    const amount = Number(paymentAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error(t("Enter a valid payment amount greater than zero."));
      return;
    }
    try {
      await paymentMutation.mutateAsync({
        itemId: paymentItem.id,
        payload: {
          amount,
          paymentType,
          paymentDate: paymentDate || undefined,
          paymentMethod: paymentMethod.trim() || undefined,
          reference: paymentReference.trim() || undefined,
          description: paymentDescription.trim() || undefined,
        },
      });
      toast.success(t("Payment recorded successfully."));
      resetPayment();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ??
          error?.message ??
          t("Unable to record payment."),
      );
    }
  };

  const handleAddItem = async (value: AgentTransitItemFormValues) => {
    if (!transit) return;
    try {
      await addItemMutation.mutateAsync({
        id: transit.id,
        payload: itemPayload(value),
      });
      toast.success(t("Transit item added successfully."));
      setShowAddItem(false);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ??
          error?.message ??
          t("Unable to add transit item."),
      );
    }
  };

  const handleDeleteTransit = async () => {
    if (
      !transit ||
      !window.confirm(
        t(
          "Delete this Agent Transit record? Its child items, payment history and attached document records will also be deleted.",
        ),
      )
    )
      return;
    try {
      await deleteTransitMutation.mutateAsync(transit.id);
      toast.success(t("Agent Transit record deleted."));
      navigate("/agent-transits", { replace: true });
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ??
          t("Unable to delete Agent Transit record."),
      );
    }
  };

  const handleDeleteItem = async (item: AgentTransitItem) => {
    if (
      !window.confirm(
        t(
          "Delete item {{number}}? Its payment history, edit requests and document records will also be deleted.",
          { number: item.transitNumber },
        ),
      )
    )
      return;
    try {
      await deleteItemMutation.mutateAsync(item.id);
      toast.success(t("Transit item deleted."));
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ?? t("Unable to delete transit item."),
      );
    }
  };

  const handleRequestEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!requestItem) return;
    const form = new FormData(event.currentTarget);
    const requestedChanges: Record<string, unknown> = {};
    ["origin", "destination", "goodsName", "goodsDescription"].forEach((key) => {
      const value = String(form.get(key) ?? "").trim();
      if (value) requestedChanges[key] = value;
    });
    for (const key of ["quantity", "unitPrice"] as const) {
      const raw = String(form.get(key) ?? "").trim();
      if (!raw) continue;
      const parsed = Number(raw);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        toast.error(t("Enter a valid {{field}} greater than zero.", { field: t(key) }));
        return;
      }
      requestedChanges[key] = parsed;
    }
    if (Object.keys(requestedChanges).length === 0) {
      toast.error(t("Enter at least one field you want changed."));
      return;
    }
    const reason = String(form.get("reason") ?? "").trim();
    try {
      await editRequestMutation.mutateAsync({
        itemId: requestItem.id,
        payload: { reason, requestedChanges },
      });
      toast.success(t("Item change request submitted for review."));
      setRequestItem(null);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ??
          error?.message ??
          t("Unable to submit change request."),
      );
    }
  };

  const handleReview = async (
    requestId: string,
    decision: "APPROVED" | "REJECTED",
  ) => {
    const reviewerNote = window.prompt(t("Optional review note:")) ?? "";
    try {
      await reviewMutation.mutateAsync({
        requestId,
        payload: { decision, reviewerNote: reviewerNote.trim() || undefined },
      });
      toast.success(
        t("Edit request {{decision}}.", {
          decision: t(decision.toLowerCase()),
        }),
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ??
          error?.message ??
          t("Unable to review edit request."),
      );
    }
  };

  if (isLoading)
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 bg-[#F2F8F4]">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
        <span className="text-sm text-slate-500">
          {t("Loading Agent Transit record...")}
        </span>
      </div>
    );
  if (isError || !transit)
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <FileText className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          {t("Agent Transit record not found")}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {t(
            "The record may not exist or your account may not have access to it.",
          )}
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Button variant="outline" onClick={() => navigate("/agent-transits")}>
            {t("Back to records")}
          </Button>
          <Button
            onClick={() => void refetch()}
            className="bg-emerald-700 hover:bg-emerald-800"
          >
            {t("Try again")}
          </Button>
        </div>
      </div>
    );

  const itemCount = transit.items.length;
  const paidCount = transit.items.filter(
    (item) => item.paymentStatus === "PAID",
  ).length;
  const lockedCount = transit.items.filter((item) => item.isLocked).length;
  const canAddItem = isAgent || can("CREATE_AGENT_TRANSIT_ITEM");
  const canUpload = can("UPLOAD_AGENT_TRANSIT_DOCUMENT");
  const canRecordPayment = !isAgent && can("MANAGE_AGENT_TRANSIT_PAYMENTS");
  const canRequestEdit = isAgent || can("REQUEST_AGENT_TRANSIT_ITEM_EDIT");
  const canReviewEdit = !isAgent && can("REVIEW_AGENT_TRANSIT_ITEM_EDITS");
  const canDeleteParent = !isAgent && can("DELETE_AGENT_TRANSIT");

  return (
    <main className="agent-transit-details min-h-full w-full min-w-0 overflow-x-clip bg-[#F2F8F4] px-3 py-5 text-slate-900 sm:px-5 sm:py-7 lg:px-8">
      <style>{`@media print { .no-print { display:none !important; } .agent-transit-details { background:white !important; padding:0 !important; } .print-break { break-inside: avoid; } }`}</style>
      <div className="mx-auto max-w-7xl space-y-5 sm:space-y-6">
        <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <AgentTransitLanguageSwitcher compact />
            <Link
              to="/agent-transits"
              className="inline-flex min-h-10 w-fit items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-800"
            >
              <ArrowLeft size={17} />
              {t("Back to Agent Transit")}
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => printAgentTransit(transit)}
              className="border-emerald-100 text-emerald-800"
            >
              <Printer className="mr-2 h-4 w-4" />
              {t("Print / Save PDF")}
            </Button>
            {canDeleteParent && (
              <Button
                type="button"
                variant="outline"
                disabled={deleteTransitMutation.isPending}
                onClick={() => void handleDeleteTransit()}
                className="border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {t("Delete record")}
              </Button>
            )}
          </div>
        </div>

        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#052E24] via-[#065F46] to-[#047857] p-5 text-white shadow-[0_16px_42px_rgba(6,78,59,0.12)] sm:p-7 lg:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-emerald-300/10 blur-3xl" />
          <div className="relative flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-100">
                <Package size={14} />
                {t("Agent Transit record")}
              </span>
              <h1 className="mt-4 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">
                {transit.ownerName}
              </h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-emerald-100/75">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={13} />
                  {t("Transit date: {{date}}", {
                    date: dateLabel(transit.transitDate),
                  })}
                </span>
              </p>
            </div>
            <span className="w-fit rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-emerald-50">
              {t(itemCount === 1 ? "{{count}} item" : "{{count}} items", {
                count: itemCount,
              })}
            </span>
          </div>
          <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/[0.08] p-3">
              <p className="text-xs text-emerald-100/70">{t("Total items")}</p>
              <p className="mt-1 text-2xl font-extrabold">{itemCount}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.08] p-3">
              <p className="text-xs text-emerald-100/70">{t("Fully paid")}</p>
              <p className="mt-1 text-2xl font-extrabold">{paidCount}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.08] p-3">
              <p className="text-xs text-emerald-100/70">{t("Locked items")}</p>
              <p className="mt-1 text-2xl font-extrabold">{lockedCount}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.08] p-3">
              <p className="text-xs text-emerald-100/70">{t("Documents")}</p>
              <p className="mt-1 text-2xl font-extrabold">
                {transit._count?.documents ?? transit.documents?.length ?? 0}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
              <FileText size={19} />
            </span>
            <div>
              <h2 className="font-bold text-slate-900">
                {t("Transit information")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("Owner, agent and transit date details.")}
              </p>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Info label={t("Owner name")} value={transit.ownerName} />
            <Info label={t("Agent")} value={transit.agent?.name} />
            <Info label={t("Agent email")} value={transit.agent?.email} />
            <Info label={t("Transit date")} value={dateLabel(transit.transitDate)} />
            <Info label={t("Created")} value={dateLabel(transit.createdAt)} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
              <Wallet size={19} />
            </span>
            <div>
              <h2 className="font-bold text-slate-900">
                {t("Financial summary")}
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  "Full item values, recorded payments and outstanding balances, grouped by currency.",
                )}
              </p>
            </div>
          </div>
          {Object.keys(financialSummary).length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              {t("No items or financial records have been added yet.")}
            </p>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {Object.entries(financialSummary).map(([currency, values]) => (
                <div
                  key={currency}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">
                      {t("{{currency}} totals", { currency })}
                    </h3>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                      {t("{{count}} items", { count: values.items })}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        {t("Total item price")}
                      </p>
                      <p className="mt-1 break-words text-sm font-bold">
                        {money(values.price, currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">
                        {t("Total paid")}
                      </p>
                      <p className="mt-1 break-words text-sm font-bold text-emerald-700">
                        {money(values.paid, currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">
                        {t("Outstanding")}
                      </p>
                      <p className="mt-1 break-words text-sm font-bold text-amber-700">
                        {money(values.balance, currency)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <AgentTransitDocumentPanel
          transitId={transit.id}
          documents={transit.documents ?? []}
          canUpload={canUpload}
        />

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950">
                {t("Transit items")}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {t(
                  "Each truck or container has its own full price, payment history, lock status and supporting documents.",
                )}
              </p>
            </div>
            {canAddItem && (
              <Button
                type="button"
                onClick={() => setShowAddItem((value) => !value)}
                className="no-print min-h-11 bg-emerald-700 hover:bg-emerald-800"
              >
                {showAddItem ? (
                  <X className="mr-2 h-4 w-4" />
                ) : (
                  <Truck className="mr-2 h-4 w-4" />
                )}
                {showAddItem ? t("Close item form") : t("Add transit item")}
              </Button>
            )}
          </div>
          {showAddItem && (
            <AgentTransitAddItemForm
              onSubmit={handleAddItem}
              isSubmitting={addItemMutation.isPending}
            />
          )}
          {transit.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Package className="mx-auto h-9 w-9 text-slate-300" />
              <p className="mt-3 font-semibold text-slate-700">
                {t("No transit items")}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {t("Add the truck or container details for this record.")}
              </p>
            </div>
          ) : (
            transit.items.map((item, index) => {
              const paid =
                item.payments?.reduce(
                  (sum, payment) => sum + (Number(payment.amount) || 0),
                  0,
                ) ?? 0;
              const price = Number(item.totalPrice) || 0;
              const balance = Math.max(0, price - paid);
              const progress =
                price > 0 ? Math.min(100, (paid / price) * 100) : 0;
              return (
                <article
                  key={item.id}
                  className="print-break overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex flex-col gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-emerald-50/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
                        {item.itemType === "TRUCK" ? (
                          <Truck size={21} />
                        ) : (
                          <Container size={21} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="break-all font-extrabold text-slate-900">
                            {t("Item {{index}}: {{number}}", {
                              index: index + 1,
                              number: item.transitNumber,
                            })}
                          </h3>
                          <span className="rounded-full bg-slate-200 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-700">
                            {t(item.itemType)}
                          </span>
                          {item.isLocked && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700">
                              <LockKeyhole size={11} />
                              {t("Locked")}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.origin} → {item.destination} ·{" "}
                          {t(item.transportMode)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Status value={item.paymentStatus} />
                      {isAdmin && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={deleteItemMutation.isPending}
                          onClick={() => void handleDeleteItem(item)}
                          className="no-print border-rose-200 text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                          {t("Delete item")}
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="space-y-5 p-4 sm:p-5">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {item.itemType === "TRUCK" ? (
                        <>
                          <Info
                            label={t("Truck name")}
                            value={item.truckName}
                          />
                          <Info
                            label={t("Front plate")}
                            value={item.frontPlateNumber}
                          />
                          <Info
                            label={t("Back plate")}
                            value={item.backPlateNumber}
                          />
                        </>
                      ) : (
                        <>
                          <Info
                            label={t("Container name")}
                            value={item.containerName}
                          />
                          <Info
                            label={t("Container number")}
                            value={
                              item.containerNumber ??
                              item.container?.containerNumber
                            }
                          />
                          <Info
                            label={t("Seal number")}
                            value={
                              item.sealNumber ?? item.container?.sealNumber
                            }
                          />
                          <Info
                            label={t("Container type / size")}
                            value={[item.containerType, item.containerSize]
                              .filter(Boolean)
                              .join(" · ")}
                          />
                        </>
                      )}
                      <Info label={t("Origin")} value={item.origin} />
                      <Info label={t("Destination")} value={item.destination} />
                      <Info
                        label={t("Transport mode")}
                        value={t(item.transportMode)}
                      />
                      <Info label={t("Transporter")} value={item.transporter} />
                      <Info
                        label={t("Transit invoice")}
                        value={item.transitInvoice}
                      />
                      <Info
                        label={t("Agent number")}
                        value={item.agentNumber}
                      />
                      <Info label={t("Item added date")} value={dateLabel(item.itemDate)} />
                      <Info label={t("Quantity")} value={item.quantity} />
                      <Info
                        label={t("Unit price")}
                        value={
                          item.unitPrice == null
                            ? "—"
                            : money(item.unitPrice, item.currency)
                        }
                      />
                      <Info
                        label={t("Total item price")}
                        value={money(item.totalPrice, item.currency)}
                      />
                    </div>
                    {item.goodsName && (
                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          {t("Goods name")}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                          {item.goodsName}
                        </p>
                      </div>
                    )}
                    {item.goodsDescription && (
                      <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          {t("Goods description")}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                          {item.goodsDescription}
                        </p>
                      </div>
                    )}

                    <div className="rounded-xl border border-slate-200 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {t("Payment progress")}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {t("{{paid}} paid of {{price}}", {
                              paid: money(paid, item.currency),
                              price: money(price, item.currency),
                            })}
                          </p>
                        </div>
                        <p className="text-right">
                          <span className="block text-xs text-slate-500">
                            {t("Outstanding")}
                          </span>
                          <span className="mt-1 block text-base font-extrabold text-amber-700">
                            {money(balance, item.currency)}
                          </span>
                        </p>
                      </div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="no-print mt-4 flex flex-wrap gap-2">
                        {canRecordPayment && balance > 0 && (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setPaymentItem(item)}
                            className="bg-emerald-700 hover:bg-emerald-800"
                          >
                            <CircleDollarSign className="mr-1.5 h-4 w-4" />
                            {t("Record payment")}
                          </Button>
                        )}
                        {canRequestEdit && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setRequestItem(item)}
                            className="border-amber-200 text-amber-800 hover:bg-amber-50"
                          >
                            <PencilLine className="mr-1.5 h-4 w-4" />
                            {t("Request item change")}
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Wallet size={17} className="text-emerald-700" />
                        <h4 className="text-sm font-bold text-slate-900">
                          {t("Payment history")}
                        </h4>
                      </div>
                      {!item.payments?.length ? (
                        <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                          {t("No payments have been recorded for this item.")}
                        </p>
                      ) : (
                        <div className="overflow-x-auto rounded-xl border border-slate-100">
                          <table className="w-full min-w-[640px] text-left text-xs">
                            <thead className="bg-slate-50 text-slate-500">
                              <tr>
                                <th className="px-3 py-3">{t("Date")}</th>
                                <th className="px-3 py-3">{t("Type")}</th>
                                <th className="px-3 py-3">{t("Amount")}</th>
                                <th className="px-3 py-3">{t("Method")}</th>
                                <th className="px-3 py-3">{t("Reference")}</th>
                                <th className="px-3 py-3">
                                  {t("Recorded by")}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {item.payments.map((payment) => (
                                <tr key={payment.id}>
                                  <td className="px-3 py-3 whitespace-nowrap">
                                    {dateLabel(payment.paymentDate)}
                                  </td>
                                  <td className="px-3 py-3">
                                    {t(payment.paymentType)}
                                  </td>
                                  <td className="px-3 py-3 font-bold text-emerald-800">
                                    {money(payment.amount, item.currency)}
                                  </td>
                                  <td className="px-3 py-3">
                                    {payment.paymentMethod || "—"}
                                  </td>
                                  <td className="px-3 py-3">
                                    {payment.reference || "—"}
                                  </td>
                                  <td className="px-3 py-3">
                                    {payment.recordedBy?.name || "—"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {item.editRequests && item.editRequests.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <ShieldCheck size={17} className="text-emerald-700" />
                          <h4 className="text-sm font-bold text-slate-900">
                            {t("Item change requests")}
                          </h4>
                        </div>
                        {item.editRequests.map((request) => (
                          <div
                            key={request.id}
                            className="rounded-xl border border-slate-200 p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${request.status === "PENDING" ? "bg-amber-50 text-amber-800" : request.status === "APPROVED" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}
                              >
                                {t(request.status)}
                              </span>
                              <span className="text-xs text-slate-400">
                                {dateLabel(request.createdAt)}
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-slate-700">
                              {request.reason}
                            </p>
                            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                              {JSON.stringify(
                                request.requestedChanges,
                                null,
                                2,
                              )}
                            </pre>
                            {request.reviewerNote && (
                              <p className="mt-2 text-xs text-slate-500">
                                {t("Reviewer note: {{note}}", {
                                  note: request.reviewerNote,
                                })}
                              </p>
                            )}
                            {canReviewEdit && request.status === "PENDING" && (
                              <div className="no-print mt-3 flex flex-wrap gap-2">
                                <Button
                                  size="sm"
                                  disabled={reviewMutation.isPending}
                                  onClick={() =>
                                    void handleReview(request.id, "APPROVED")
                                  }
                                  className="bg-emerald-700 hover:bg-emerald-800"
                                >
                                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                                  {t("Approve")}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={reviewMutation.isPending}
                                  onClick={() =>
                                    void handleReview(request.id, "REJECTED")
                                  }
                                  className="border-rose-200 text-rose-700 hover:bg-rose-50"
                                >
                                  <X className="mr-1.5 h-3.5 w-3.5" />
                                  {t("Reject")}
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <AgentTransitDocumentPanel
                      itemId={item.id}
                      documents={item.documents ?? []}
                      canUpload={canUpload}
                    />
                  </div>
                </article>
              );
            })
          )}
        </section>
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
          <LockKeyhole size={16} className="mt-0.5 shrink-0" />
          <p>
            {t(
              "Agents can view submitted item details but cannot edit or delete them directly. Payment recording is restricted to staff with the relevant permission. Fully paid items should be locked automatically by the backend payment workflow.",
            )}
          </p>
        </div>
      </div>

      {paymentItem && (
        <div
          className="no-print fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="record-agent-payment-title"
        >
          <form
            onSubmit={handlePayment}
            className="my-auto w-full max-w-lg space-y-4 rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="record-agent-payment-title"
                  className="text-lg font-extrabold text-slate-900"
                >
                  {t("Record item payment")}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {paymentItem.transitNumber} · {t("Outstanding")}{" "}
                  {money(
                    Math.max(
                      0,
                      Number(paymentItem.totalPrice) -
                        (paymentItem.payments?.reduce(
                          (sum, p) => sum + Number(p.amount),
                          0,
                        ) ?? 0),
                    ),
                    paymentItem.currency,
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={resetPayment}
                aria-label={t("Close payment dialog")}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">{t("Amount *")}</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={paymentAmount}
                  onChange={(event) => setPaymentAmount(event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">
                  {t("Payment type *")}
                </label>
                <select
                  value={paymentType}
                  onChange={(event) =>
                    setPaymentType(event.target.value as "ADVANCE" | "REGULAR")
                  }
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="REGULAR">{t("Regular")}</option>
                  <option value="ADVANCE">{t("Advance")}</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">
                  {t("Payment date")}
                </label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(event) => setPaymentDate(event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold">
                  {t("Payment method")}
                </label>
                <input
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  placeholder={t("Bank transfer, cash...")}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-semibold">
                  {t("Reference")}
                </label>
                <input
                  value={paymentReference}
                  onChange={(event) => setPaymentReference(event.target.value)}
                  placeholder={t("Transaction reference")}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-semibold">
                  {t("Description / notes")}
                </label>
                <textarea
                  rows={2}
                  value={paymentDescription}
                  onChange={(event) =>
                    setPaymentDescription(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  placeholder={t("Optional payment note")}
                />
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={resetPayment}>
                {t("Cancel")}
              </Button>
              <Button
                type="submit"
                disabled={paymentMutation.isPending}
                className="bg-emerald-700 hover:bg-emerald-800"
              >
                {paymentMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("Save payment")}
              </Button>
            </div>
          </form>
        </div>
      )}

      {requestItem && (
        <div
          className="no-print fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="request-agent-item-edit-title"
        >
          <form
            onSubmit={handleRequestEdit}
            className="my-auto w-full max-w-xl space-y-4 rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="request-agent-item-edit-title"
                  className="text-lg font-extrabold text-slate-900"
                >
                  {t("Request item changes")}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {requestItem.transitNumber}.{" "}
                  {t("Only complete the fields that need correction.")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRequestItem(null)}
                aria-label={t("Close change request")}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["origin", "destination", "goodsName"] as const).map((field) => (
                <div key={field} className="space-y-1.5">
                  <label className="text-sm font-semibold capitalize">
                    {t("Requested {{field}}", { field: t(field) })}
                  </label>
                  <input
                    name={field}
                    type="text"
                    defaultValue={field === "goodsName" ? requestItem.goodsName ?? "" : undefined}
                    placeholder={t("New {{field}}", { field: t(field) })}
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
              ))}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-semibold">
                  {t("Requested goods description")}
                </label>
                <textarea
                  name="goodsDescription"
                  rows={3}
                  defaultValue={requestItem.goodsDescription ?? ""}
                  placeholder={t("Add additional information about the goods")}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              {(["quantity", "unitPrice"] as const).map((field) => (
                <div key={field} className="space-y-1.5">
                  <label className="text-sm font-semibold capitalize">
                    {t("Requested {{field}}", { field: t(field) })}
                  </label>
                  <input
                    name={field}
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder={t("Current: {{value}}", { value: field === "quantity" ? requestItem.quantity ?? "—" : requestItem.unitPrice ?? "—" })}
                    className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold">
                {t("Reason for request *")}
              </label>
              <textarea
                name="reason"
                required
                minLength={5}
                rows={3}
                placeholder={t("Explain why this correction is needed")}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRequestItem(null)}
              >
                {t("Cancel")}
              </Button>
              <Button
                type="submit"
                disabled={editRequestMutation.isPending}
                className="bg-emerald-700 hover:bg-emerald-800"
              >
                {editRequestMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("Submit request")}
              </Button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

export default function AgentTransitDetailsPage() {
  return (
    <AgentTransitI18nProvider>
      <AgentTransitDetailsPageContent />
    </AgentTransitI18nProvider>
  );
}
