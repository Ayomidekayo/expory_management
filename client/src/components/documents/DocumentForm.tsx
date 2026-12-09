
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Form } from "../ui/form";

import {
  createDocumentSchema,
  type CreateDocumentInput,
} from "../../validations/document.validation";

import DocumentInformation from "./sections/DocumentInformation";
import RelatedRecordInformation from "./sections/RelatedRecordInformation";
import FileUploadSection from "./sections/FileUploadSection";
import RemarksSection from "./sections/RemarksSection";
import FormActions from "./sections/FormActions";

interface Props {
  defaultValues?: Partial<CreateDocumentInput>;
  isEditing?: boolean;
  loading?: boolean;

  onSubmit: (values: CreateDocumentInput) => void;
}

export default function DocumentForm({
  defaultValues,
  isEditing = false,
  loading = false,
  onSubmit,
}: Props) {
  /*
  =====================================
  FORM INITIALIZATION
  =====================================
  */

  const form = useForm<CreateDocumentInput>({
    resolver: zodResolver(createDocumentSchema),
    mode: "onChange",

    defaultValues: {
      type: "OTHER",
      attachTo: "SHIPMENT",

      exporterId: "",
      clientId: "",
      consigneeId: "",

      allocationId: "",
      shipmentId: "",
      containerId: "",
      packingListId: "",
      transitId: "",
      invoiceId: "",

      // Operational records.
      transportId: "",
      transporterId: "",
      gateId: "",
      transitMovementId: "",

      // Agent Transit records.
      agentTransitId: "",
      agentTransitItemId: "",
      terminalLoadingId: "",
      terminalLoadingItemId: "",
      remarks: "",

      ...defaultValues,
    },
  });

  /*
  =====================================
  RESET FORM WHEN DEFAULT VALUES CHANGE
  =====================================
  */

  useEffect(() => {
    if (!defaultValues) return;

    form.reset({
      type: defaultValues.type ?? "OTHER",

      attachTo: defaultValues.attachTo ?? "SHIPMENT",

      // Existing records.
      allocationId: defaultValues.allocationId ?? "",
      shipmentId: defaultValues.shipmentId ?? "",
      exporterId: defaultValues.exporterId ?? "",
      clientId: defaultValues.clientId ?? "",
      consigneeId: defaultValues.consigneeId ?? "",
      containerId: defaultValues.containerId ?? "",
      packingListId: defaultValues.packingListId ?? "",
      transitId: defaultValues.transitId ?? "",
      invoiceId: defaultValues.invoiceId ?? "",

      // Operational records.
      transportId: defaultValues.transportId ?? "",
      transporterId: defaultValues.transporterId ?? "",
      gateId: defaultValues.gateId ?? "",
      transitMovementId: defaultValues.transitMovementId ?? "",

      // Agent Transit records.
      agentTransitId: defaultValues.agentTransitId ?? "",
      agentTransitItemId: defaultValues.agentTransitItemId ?? "",
      terminalLoadingId: defaultValues.terminalLoadingId ?? "",
      terminalLoadingItemId: defaultValues.terminalLoadingItemId ?? "",

      remarks: defaultValues.remarks ?? "",

      // Preserve other supplied form values.
      ...(defaultValues.file
        ? { file: defaultValues.file }
        : {}),
    });
  }, [defaultValues, form]);

  /*
  =====================================
  WATCH ATTACHMENT FIELDS
  =====================================
  */

  const exporterId = form.watch("exporterId");
  const clientId = form.watch("clientId");
  const consigneeId = form.watch("consigneeId");

  const allocationId = form.watch("allocationId");
  const shipmentId = form.watch("shipmentId");
  const containerId = form.watch("containerId");
  const packingListId = form.watch("packingListId");
  const invoiceId = form.watch("invoiceId");
  const transitId = form.watch("transitId");

  // Operational records.
  const transportId = form.watch("transportId");
  const transporterId = form.watch("transporterId");
  const gateId = form.watch("gateId");
  const transitMovementId = form.watch("transitMovementId");

  // Agent Transit records.
  const agentTransitId = form.watch("agentTransitId");
  const agentTransitItemId = form.watch("agentTransitItemId");

  /*
  =====================================
  CHECK WHETHER OPENED FROM DETAILS
  =====================================

  When a user comes from a record details
  page, they should not have to select the
  related record again.
  */

  const openedFromDetails = Boolean(
    exporterId ||
    clientId ||
    consigneeId ||
    allocationId ||
    shipmentId ||
    containerId ||
    packingListId ||
    invoiceId ||
    transitId ||
    transportId ||
    transporterId ||
    gateId ||
    transitMovementId ||
    agentTransitId ||
    agentTransitItemId
  );

  /*
  =====================================
  RENDER
  =====================================
  */

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-8"
      >
        <DocumentInformation form={form} />

        {!openedFromDetails && (
          <RelatedRecordInformation form={form} />
        )}

        <FileUploadSection form={form} />

        <RemarksSection form={form} />

        <FormActions
          loading={loading}
          isEditing={isEditing}
        />
      </form>
    </Form>
  );
}
