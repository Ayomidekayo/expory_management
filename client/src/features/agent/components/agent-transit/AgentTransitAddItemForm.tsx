import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { z } from "zod";
import { Button } from "../../../../components/ui/button";
import { AgentTransitItemFields } from "./AgentTransitItemFields";
import { agentTransitItemFormSchema, type AgentTransitItemFormValues } from "../../validations/agent-transit-form.schema";

const schema = z.object({ item: agentTransitItemFormSchema });
const newItem = {
  transitNumber: "", itemType: "TRUCK" as const, containerId: "", containerName: "", containerNumber: "", sealNumber: "",
  truckName: "", frontPlateNumber: "", backPlateNumber: "", origin: "", destination: "", transportMode: "ROAD" as const,
  transporter: "", transitInvoice: "", agentNumber: "", goodsDescription: "", quantity: undefined, unitPrice: undefined, currency: "NGN" as const,
};

export default function AgentTransitAddItemForm({
  onSubmit,
  isSubmitting,
}: {
  onSubmit: (value: AgentTransitItemFormValues) => Promise<void> | void;
  isSubmitting?: boolean;
}) {
  const { t } = useTranslation("agentTransit");
  const form = useForm<{ item: AgentTransitItemFormValues }>({
    resolver: zodResolver(schema) as any,
    defaultValues: { item: newItem as AgentTransitItemFormValues },
  });

  return (
    <form onSubmit={form.handleSubmit((values) => onSubmit(values.item))} className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 sm:p-5">
      <AgentTransitItemFields
        index={0}
        namePrefix="item"
        control={form.control}
        register={form.register}
        setValue={form.setValue}
        errors={{ items: [form.formState.errors.item] } as any}
        disabled={isSubmitting}
      />
      <div className="flex justify-end"><Button type="submit" disabled={isSubmitting} className="bg-emerald-700 hover:bg-emerald-800">{isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />} {t("Add item")}</Button></div>
    </form>
  );
}
