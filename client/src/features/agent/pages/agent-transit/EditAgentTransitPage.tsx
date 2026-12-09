import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { Link, useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft, CalendarDays, Container, Loader2, Save, Truck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "../../../../components/ui/button";
import { Input } from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";
import {
  useAgentTransit,
  useUpdateAgentTransit,
} from "../../hooks/agent-transit/useAgentTransits";
import type { CreateAgentTransitPayload } from "../../api/agent-transit.api";
import AgentTransitLanguageSwitcher from "../../components/language/AgentTransitLanguageSwitcher";
import { AgentTransitI18nProvider } from "../../components/i18n/agentTransitI18n";

const editSchema = z.object({
  ownerName: z.string().trim().min(1, "Owner name is required."),
  transitDate: z.string().min(1, "Transit date is required."),
});

type EditValues = z.infer<typeof editSchema>;

const fieldClass = "h-11 w-full rounded-xl border-slate-300 bg-white text-sm focus-visible:ring-emerald-600";

function dateInput(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function money(value: string | number, currency: string) {
  const amount = Number(value);
  const safe = Number.isFinite(amount) ? amount : 0;
  const code = currency === "CFA" ? "XOF" : currency || "NGN";
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: code,
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `${currency} ${safe.toLocaleString("en-NG")}`;
  }
}


function EditAgentTransitPageContent() {
  const { t, i18n } = useTranslation("agentTransit");
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: transit, isLoading, isError, refetch } = useAgentTransit(id);
  const updateMutation = useUpdateAgentTransit();

  const form = useForm<EditValues>({
    resolver: zodResolver(editSchema),
    defaultValues: { ownerName: "", transitDate: "" },
  });

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isDirty },
  } = form;

  useEffect(() => {
    if (!transit) return;
    reset({
      ownerName: transit.ownerName ?? "",
      transitDate: dateInput(transit.transitDate),
    });
  }, [transit, reset]);

  const onSubmit = async (values: EditValues) => {
    if (!id) return;
    const payload: Partial<CreateAgentTransitPayload> = {
      ownerName: values.ownerName.trim(),
      transitDate: values.transitDate,
    };

    try {
      await updateMutation.mutateAsync({ id, payload });
      toast.success(t("Agent Transit information updated successfully."));
      navigate(`/agent-transits/${id}`, { replace: true });
    } catch (error: unknown) {
      const apiMessage = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(
        apiMessage ??
          (error instanceof Error ? error.message : t("Unable to update Agent Transit.")),
      );
    }
  };

  if (!id) {
    return <PageMessage title={t("Invalid Agent Transit ID")} message={t("The record reference is missing.")} onBack={() => navigate("/agent-transits")} />;
  }

  if (isLoading) {
    return (
      <main className="flex min-h-[50vh] items-center justify-center gap-3 bg-[#F2F8F4] px-4">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
        <span className="text-sm font-medium text-slate-500">{t("Loading Agent Transit details...")}</span>
      </main>
    );
  }

  if (isError || !transit) {
    return (
      <PageMessage
        title={t("Unable to load Agent Transit")}
        message={t("The record may not exist, or your account may not have permission to edit it.")}
        onBack={() => navigate("/agent-transits")}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <main className="min-h-full w-full min-w-0 overflow-x-clip bg-[#F2F8F4] px-3 py-5 text-slate-900 sm:px-5 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-5 sm:space-y-6">
        <div>
          <Link
            to={`/agent-transits/${id}`}
            className="mb-3 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-800"
          >
            <ArrowLeft size={17} /> Back to Agent Transit details
          </Link>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">{t("Agent Transit management")}</p>
              <h1 className="mt-1 break-words text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{t("Edit transit record")}</h1>
              <p className="mt-1 text-sm text-slate-500">{t("Update the transit date and owner information. Existing item references, prices and payment records remain unchanged.")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AgentTransitLanguageSwitcher compact />
              <span className="w-fit rounded-full border border-emerald-100 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800">
                {transit.ownerName}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          <p className="font-bold">{t("Item and payment protection")}</p>
          <p className="mt-1">{t("This page changes the parent transit information only. It does not change submitted truck/container details, item prices, payment history or lock status. Handle item corrections through the item edit workflow and the appropriate staff permissions.")}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <section className="space-y-5 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><CalendarDays size={19} /></span>
              <div>
                <h2 className="font-bold text-slate-900">{t("Transit information")}</h2>
                <p className="mt-0.5 text-xs text-slate-500">{t("Edit the main record details.")}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="transitDate">{t("Transit date *")}</Label>
                <Input id="transitDate" type="date" className={fieldClass} {...register("transitDate")} />
                {errors.transitDate && <p className="text-xs text-rose-600">{errors.transitDate.message}</p>}
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="ownerName">{t("Owner name *")}</Label>
                <Input id="ownerName" className={fieldClass} placeholder={t("Owner / customer name")} {...register("ownerName")} />
                {errors.ownerName && <p className="text-xs text-rose-600">{errors.ownerName.message}</p>}
              </div>
</div>
          </section>

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Truck size={19} /></span>
              <div>
                <h2 className="font-bold text-slate-900">{t("Existing transit items")}</h2>
                <p className="mt-0.5 text-xs text-slate-500">{t("These child records are not modified by this form.")}</p>
              </div>
            </div>

            {transit.items.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">{t("No items have been added to this transit record.")}</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {transit.items.map((item) => (
                  <article key={item.id} className="min-w-0 rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-800">
                          {item.itemType === "TRUCK" ? <Truck size={17} /> : <Container size={17} />}
                        </span>
                        <div className="min-w-0">
                          <p className="break-all text-sm font-bold text-slate-900">{item.transitNumber}</p>
                          <p className="text-xs text-slate-500">{t(item.itemType)} · {t("Added")}: {new Date(item.itemDate).toLocaleDateString(i18n.language.startsWith("fr") ? "fr-FR" : "en-GB")}</p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${item.paymentStatus === "PAID" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>{item.paymentStatus.replaceAll("_", " ")}</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                      <div><p className="text-slate-400">{t("From")}</p><p className="mt-1 break-words font-semibold text-slate-700">{item.origin}</p></div>
                      <div><p className="text-slate-400">{t("To")}</p><p className="mt-1 break-words font-semibold text-slate-700">{item.destination}</p></div>
                    </div>
                    {item.goodsName && (
                      <p className="mt-3 text-xs leading-5 text-slate-700">
                        <span className="font-semibold">{t("Goods name")}:</span> {item.goodsName}
                      </p>
                    )}
                    {item.goodsDescription && (
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-500">
                        <span className="font-semibold">{t("Goods description")}:</span> {item.goodsDescription}
                      </p>
                    )}
                    <p className="mt-3 border-t border-slate-100 pt-3 text-sm font-extrabold text-emerald-800">{money(item.totalPrice, item.currency)}</p>
                  </article>
                ))}
              </div>
            )}
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <Button type="button" variant="outline" onClick={() => navigate(`/agent-transits/${id}`)} className="min-h-11">{t("Cancel")}</Button>
            <Button type="submit" disabled={updateMutation.isPending || !isDirty} className="min-h-11 bg-emerald-700 px-6 font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">
              {updateMutation.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("Saving changes...")}</> : <><Save className="mr-2 h-4 w-4" />{t("Save transit changes")}</>}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}

function PageMessage({
  title,
  message,
  onBack,
  onRetry,
}: {
  title: string;
  message: string;
  onBack: () => void;
  onRetry?: () => void;
}) {
  const { t } = useTranslation("agentTransit");

  return (
    <main className="flex min-h-[50vh] items-center justify-center bg-[#F2F8F4] px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <h1 className="text-xl font-extrabold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">{message}</p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <Button type="button" variant="outline" onClick={onBack}>{t("Back to Agent Transit")}</Button>
          {onRetry && <Button type="button" onClick={onRetry} className="bg-emerald-700 hover:bg-emerald-800">{t("Try again")}</Button>}
        </div>
      </div>
    </main>
  );
}


export default function EditAgentTransitPage() {
  return (
    <AgentTransitI18nProvider>
      <EditAgentTransitPageContent />
    </AgentTransitI18nProvider>
  );
}
