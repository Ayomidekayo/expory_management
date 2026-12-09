
import { useFieldArray, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CalendarDays,
  Loader2,
  Package,
  Plus,
  Save,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { Button } from "../../../../components/ui/button";
import { useAuthStore } from "../../../../store/auth.store";
import { Input } from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";

import { AgentTransitItemFields } from "./AgentTransitItemFields";

import {
  agentTransitFormSchema,
  type AgentTransitFormValues,
} from "../../validations/agent-transit-form.schema";

interface Props {
  onSubmit: (
    values: AgentTransitFormValues,
  ) => void | Promise<void>;

  isSubmitting?: boolean;
}

const today = () => {
  const date = new Date();
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  );

  return localDate.toISOString().slice(0, 10);
};

const newItem: AgentTransitFormValues["items"][number] = {
  itemType: "TRUCK",

  containerId: "",
  containerName: "",
  containerNumber: "",
  sealNumber: "",
  containerType: undefined,
  containerSize: undefined,

  truckName: "",
  frontPlateNumber: "",
  backPlateNumber: "",

  origin: "",
  destination: "",
  transportMode: "ROAD",

  transporter: "",
  transitInvoice: "",
  agentNumber: "",
  goodsName: "",
  goodsDescription: "",

  quantity: undefined as unknown as number,
  unitPrice: undefined as unknown as number,
  currency: "NGN",
};

const fieldClass =
  "h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

export default function AgentTransitForm({
  onSubmit,
  isSubmitting = false,
}: Props) {
  const { t } = useTranslation("agentTransit");

  const user = useAuthStore(
    (state) =>
      (state as any).user as
        | { role?: string }
        | undefined,
  );

  const defaults: AgentTransitFormValues = {
    ownerName: "",
    transitDate: today(),
    agentId: "",
    items: [{ ...newItem }],
  };

  const form = useForm<AgentTransitFormValues>({
    resolver: zodResolver(agentTransitFormSchema) as any,
    defaultValues: defaults,
    mode: "onBlur",
  });

  const {
    fields,
    append,
    remove,
  } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const submit = form.handleSubmit(async (values) => {
    // The backend requires an owning agent ID when
    // an administrator or staff member creates a record.
    if (
      user?.role !== "AGENT" &&
      !values.agentId?.trim()
    ) {
      form.setError("agentId", {
        type: "manual",
        message: t(
          "Please enter the registered Agent user ID.",
        ),
      });

      return;
    }

    await onSubmit(values);
  });

  return (
    <form onSubmit={submit} className="space-y-7">
      {/* Parent transit information */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-4 sm:px-6">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
            <ShieldCheck size={21} />
          </span>

          <div>
            <h2 className="font-bold text-slate-900">
              {t("Transit information")}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {t(
                "Only the essential details for this transit record.",
              )}
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-6">

          {/* Transit date */}
          <div className="min-w-0 space-y-1.5">
            <Label
              htmlFor="transitDate"
              className="text-sm font-semibold text-slate-700"
            >
              {t("Transit date *")}
            </Label>

            <div className="relative">
              <Input
                id="transitDate"
                type="date"
                className={`${fieldClass} pr-10`}
                disabled={isSubmitting}
                {...form.register("transitDate")}
              />

              <CalendarDays
                size={17}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {form.formState.errors.transitDate && (
              <p className="text-xs text-red-600" role="alert">
                {form.formState.errors.transitDate.message}
              </p>
            )}
          </div>

          {/* Owner name */}
          <div className="min-w-0 space-y-1.5">
            <Label
              htmlFor="ownerName"
              className="text-sm font-semibold text-slate-700"
            >
              {t("Owner name *")}
            </Label>

            <Input
              id="ownerName"
              className={fieldClass}
              placeholder={t("Owner / customer name")}
              disabled={isSubmitting}
              {...form.register("ownerName")}
            />

            {form.formState.errors.ownerName && (
              <p className="text-xs text-red-600" role="alert">
                {form.formState.errors.ownerName.message}
              </p>
            )}
          </div>

          {/* Agent assignment for staff/admin */}
          {user?.role !== "AGENT" && (
            <div className="space-y-1.5 sm:col-span-2">
              <Label
                htmlFor="agentId"
                className="text-sm font-semibold text-slate-700"
              >
                {t("Assigned Agent ID")}{" "}
                <span className="font-normal text-slate-400">
                  ({t("staff/admin only")})
                </span>
              </Label>

              <Input
                id="agentId"
                className={fieldClass}
                placeholder={t("Registered Agent user ID")}
                disabled={isSubmitting}
                {...form.register("agentId")}
              />

              <p className="text-xs text-slate-500">
                {t(
                  "Only needed when staff create a record for an Agent.",
                )}
              </p>

              {form.formState.errors.agentId && (
                <p className="text-xs text-red-600" role="alert">
                  {form.formState.errors.agentId.message}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Transit items */}
      <section className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
              <Package size={21} />
            </span>

            <div>
              <h2 className="font-bold text-slate-900">
                {t("Transit items")}
              </h2>

              <p className="mt-1 max-w-xl text-sm leading-5 text-slate-500">
                {t(
                  "Goods names and pricing are recorded separately for each truck or container.",
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting || fields.length >= 100}
              onClick={() =>
                append({
                  ...newItem,
                  itemType: "TRUCK",
                })
              }
              className="h-10 rounded-xl border-emerald-200 px-4 text-emerald-800 hover:bg-emerald-50"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              <Truck className="mr-1.5 h-4 w-4" />
              {t("Add truck")}
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting || fields.length >= 100}
              onClick={() =>
                append({
                  ...newItem,
                  itemType: "CONTAINER",
                })
              }
              className="h-10 rounded-xl border-emerald-200 px-4 text-emerald-800 hover:bg-emerald-50"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              <Package className="mr-1.5 h-4 w-4" />
              {t("Add container")}
            </Button>
          </div>
        </div>

        <div className="space-y-5">
          {fields.map((field, index) => (
            <AgentTransitItemFields
              key={field.id}
              index={index}
              control={form.control}
              register={form.register}
              setValue={form.setValue}
              errors={form.formState.errors}
              canRemove={fields.length > 1}
              onRemove={() => remove(index)}
              disabled={isSubmitting}
            />
          ))}
        </div>

        {form.formState.errors.items?.message && (
          <p className="text-sm text-red-600" role="alert">
            {form.formState.errors.items.message}
          </p>
        )}

        {form.formState.errors.items?.root?.message && (
          <p className="text-sm text-red-600" role="alert">
            {form.formState.errors.items.root.message}
          </p>
        )}
      </section>

      {/* Submission */}
      <div className="flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-lg text-xs leading-5 text-slate-500">
          {t(
            "The date each item is added is recorded automatically. Agents can request corrections after submission.",
          )}
        </p>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="min-h-12 w-full rounded-xl bg-emerald-700 px-7 font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("Saving transit...")}
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {t("Create Agent Transit")}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
