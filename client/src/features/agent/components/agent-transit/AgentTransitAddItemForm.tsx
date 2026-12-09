import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { z } from "zod";

import { Button } from "../../../../components/ui/button";
import { AgentTransitItemFields } from "./AgentTransitItemFields";
import {
  agentTransitItemFormSchema,
  type AgentTransitFormValues,
  type AgentTransitItemFormValues,
} from "../../validations/agent-transit-form.schema";

// AgentTransitItemFields is designed to work with the parent form's
// `items.${number}` structure, so this small form uses the same structure.
const schema = z.object({
  items: z.array(agentTransitItemFormSchema).length(1),
});

const newItem = {
  itemType: "TRUCK" as const,
  containerId: "",
  containerName: "",
  containerNumber: "",
  sealNumber: "",
  truckName: "",
  frontPlateNumber: "",
  backPlateNumber: "",
  origin: "",
  destination: "",
  transportMode: "ROAD" as const,
  transporter: "",
  transitInvoice: "",
  agentNumber: "",
  goodsName: "",
  goodsDescription: "",
  currency: "NGN" as const,
} satisfies Partial<AgentTransitItemFormValues>;

export default function AgentTransitAddItemForm({
  onSubmit,
  isSubmitting,
}: {
  onSubmit: (value: AgentTransitItemFormValues) => Promise<void> | void;
  isSubmitting?: boolean;
}) {
  const { t } = useTranslation("agentTransit");

  const form = useForm<AgentTransitFormValues>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      items: [newItem],
    },
  });

  const handleSubmit = async (values: AgentTransitFormValues) => {
    const item = values.items[0];
    if (!item) return;
    await onSubmit(item);
  };

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 sm:p-5"
    >
      <AgentTransitItemFields
        index={0}
        namePrefix="items.0"
        control={form.control}
        register={form.register}
        setValue={form.setValue}
        errors={form.formState.errors}
        disabled={isSubmitting}
      />

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-emerald-700 hover:bg-emerald-800"
        >
          {isSubmitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Plus className="mr-2 h-4 w-4" />
          )}
          {t("Add item")}
        </Button>
      </div>
    </form>
  );
}
