import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { useCreateDocument } from "../../hooks/document/useCreateDocument";
import type { CreateDocumentInput } from "../../validations/document.validation";
import DocumentForm from "../../components/documents/DocumentForm";
import { queryClient } from "../../app/query-client";

type DocumentAttachTarget =
  | "CLIENT"
  | "EXPORTER"
  | "CONSIGNEE"
  | "ALLOCATION"
  | "SHIPMENT"
  | "CONTAINER"
  | "PACKING_LIST"
  | "INVOICE"
  | "TRANSIT"
  | "TRANSPORT"
  | "TRANSPORTER"
  | "TRANSIT_MOVEMENT"
  | "GATE_MOVEMENT"
  | "AGENT_TRANSIT"
  | "AGENT_TRANSIT_ITEM"
  | "TERMINAL_LOADING"
  | "TERMINAL_LOADING_ITEM";

function isSafeInternalPath(value: string | null): value is string {
  return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}

export default function CreateDocumentPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Existing document attachment IDs.
  const allocationId = searchParams.get("allocationId");
  const shipmentId = searchParams.get("shipmentId");
  const containerId = searchParams.get("containerId");
  const packingListId = searchParams.get("packingListId");
  const transitId = searchParams.get("transitId");
  const invoiceId = searchParams.get("invoiceId");
  const exporterId = searchParams.get("exporterId");
  const clientId = searchParams.get("clientId");
  const consigneeId = searchParams.get("consigneeId");

  // Operational document attachment IDs.
  const transportId = searchParams.get("transportId");
  const transporterId = searchParams.get("transporterId");
  const transitMovementId = searchParams.get("transitMovementId");
  const gateMovementId = searchParams.get("gateMovementId");

  // Agent Transit attachment IDs.
  const agentTransitId = searchParams.get("agentTransitId");
  const agentTransitItemId = searchParams.get("agentTransitItemId");

  // Terminal Loading attachment IDs.
  const terminalLoadingId = searchParams.get("terminalLoadingId");
  const terminalLoadingItemId = searchParams.get("terminalLoadingItemId");

  // Optional URL supplied by the originating details page.
  const returnTo = searchParams.get("returnTo");
  const createMutation = useCreateDocument();

  // Item-level targets take precedence over their parent-level targets.
  const attachTo: DocumentAttachTarget = agentTransitItemId
    ? "AGENT_TRANSIT_ITEM"
    : terminalLoadingItemId
      ? "TERMINAL_LOADING_ITEM"
      : agentTransitId
        ? "AGENT_TRANSIT"
        : terminalLoadingId
          ? "TERMINAL_LOADING"
          : transportId
            ? "TRANSPORT"
            : transporterId
              ? "TRANSPORTER"
              : gateMovementId
                ? "GATE_MOVEMENT"
                : transitMovementId
                  ? "TRANSIT_MOVEMENT"
                  : clientId
                    ? "CLIENT"
                    : exporterId
                      ? "EXPORTER"
                      : consigneeId
                        ? "CONSIGNEE"
                        : allocationId
                          ? "ALLOCATION"
                          : shipmentId
                            ? "SHIPMENT"
                            : containerId
                              ? "CONTAINER"
                              : packingListId
                                ? "PACKING_LIST"
                                : invoiceId
                                  ? "INVOICE"
                                  : transitId
                                    ? "TRANSIT"
                                    : "SHIPMENT";

  async function onSubmit(values: CreateDocumentInput) {
    try {
      const formData = new FormData();

      // Required fields.
      formData.append("file", values.file);
      formData.append("type", values.type);

      if (values.remarks?.trim()) {
        formData.append("remarks", values.remarks.trim());
      }

      // URL parameter takes precedence over the value coming from the form.
      const finalClientId = clientId ?? values.clientId;
      const finalExporterId = exporterId ?? values.exporterId;
      const finalConsigneeId = consigneeId ?? values.consigneeId;
      const finalAllocationId = allocationId ?? values.allocationId;
      const finalShipmentId = shipmentId ?? values.shipmentId;
      const finalContainerId = containerId ?? values.containerId;
      const finalPackingListId = packingListId ?? values.packingListId;
      const finalInvoiceId = invoiceId ?? values.invoiceId;
      const finalTransitId = transitId ?? values.transitId;

      // Attach the document to only the selected logical owner.
      // Agent Transit item retains its existing parent-child association.
      // Terminal Loading item sends only its item ID so the document has
      // exactly one owner; terminalLoadingId remains available for refresh/navigation.
      switch (attachTo) {
        case "AGENT_TRANSIT_ITEM": {
          if (agentTransitItemId) {
            formData.append("agentTransitItemId", agentTransitItemId);
          }
          if (agentTransitId) {
            formData.append("agentTransitId", agentTransitId);
          }
          break;
        }

        case "AGENT_TRANSIT": {
          if (agentTransitId) formData.append("agentTransitId", agentTransitId);
          break;
        }

        case "TERMINAL_LOADING_ITEM": {
          if (terminalLoadingItemId) {
            formData.append("terminalLoadingItemId", terminalLoadingItemId);
          }
          break;
        }

        case "TERMINAL_LOADING": {
          if (terminalLoadingId) {
            formData.append("terminalLoadingId", terminalLoadingId);
          }
          break;
        }

        case "TRANSPORT": {
          if (transportId) formData.append("transportId", transportId);
          break;
        }

        case "TRANSPORTER": {
          if (transporterId) formData.append("transporterId", transporterId);
          break;
        }

        case "TRANSIT_MOVEMENT": {
          if (transitMovementId) {
            formData.append("transitMovementId", transitMovementId);
          }
          break;
        }

        case "GATE_MOVEMENT": {
          if (gateMovementId) formData.append("gateMovementId", gateMovementId);
          break;
        }

        case "CLIENT": {
          if (finalClientId) formData.append("clientId", finalClientId);
          break;
        }

        case "EXPORTER": {
          if (finalExporterId) formData.append("exporterId", finalExporterId);
          break;
        }

        case "CONSIGNEE": {
          if (finalConsigneeId) formData.append("consigneeId", finalConsigneeId);
          break;
        }

        case "ALLOCATION": {
          if (finalAllocationId) formData.append("allocationId", finalAllocationId);
          break;
        }

        case "SHIPMENT": {
          if (finalShipmentId) formData.append("shipmentId", finalShipmentId);
          break;
        }

        case "CONTAINER": {
          if (finalContainerId) formData.append("containerId", finalContainerId);
          break;
        }

        case "PACKING_LIST": {
          if (finalPackingListId) {
            formData.append("packingListId", finalPackingListId);
          }
          break;
        }

        case "INVOICE": {
          if (finalInvoiceId) formData.append("invoiceId", finalInvoiceId);
          break;
        }

        case "TRANSIT": {
          if (finalTransitId) formData.append("transitId", finalTransitId);
          break;
        }
      }

      // Keep this useful during development; avoid logging file contents.
      if (import.meta.env.DEV) {
        console.log("Document upload fields:", {
          attachTo,
          type: values.type,
          terminalLoadingId,
          terminalLoadingItemId,
          transitMovementId,
        });
      }

      await createMutation.mutateAsync(formData);

      // Refresh the associated Transit Movement.
      if (transitMovementId) {
        await queryClient.invalidateQueries({
          queryKey: ["transit-movements", "detail", transitMovementId],
        });
        await queryClient.invalidateQueries({
          queryKey: ["transit-movements", "list"],
        });
      }

      // Refresh the parent Terminal Loading detail and list after either
      // a parent-level upload or a truck/item-level upload.
      if (terminalLoadingId) {
        await queryClient.invalidateQueries({
          queryKey: ["terminal-loadings", "detail", terminalLoadingId],
        });
        await queryClient.invalidateQueries({
          queryKey: ["terminal-loadings", "list"],
        });
      } else if (terminalLoadingItemId) {
        // Fallback for an item URL without its parent ID.
        await queryClient.invalidateQueries({
          queryKey: ["terminal-loadings"],
        });
      }

      toast.success("Document uploaded successfully.");

      // Prefer the exact originating page when a safe internal path is given.
      if (isSafeInternalPath(returnTo)) {
        navigate(returnTo);
        return;
      }

      // Existing document owner navigation.
      if (clientId) {
        navigate(`/clients/${clientId}`);
        return;
      }
      if (exporterId) {
        navigate(`/exporters/${exporterId}`);
        return;
      }
      if (consigneeId) {
        navigate(`/consignees/${consigneeId}`);
        return;
      }
      if (allocationId) {
        navigate(`/allocations/${allocationId}`);
        return;
      }
      if (shipmentId) {
        navigate(`/shipments/${shipmentId}`);
        return;
      }
      if (containerId) {
        navigate(`/containers/${containerId}`);
        return;
      }
      if (packingListId) {
        navigate(`/packing-lists/${packingListId}`);
        return;
      }
      if (invoiceId) {
        navigate(`/invoices/${invoiceId}`);
        return;
      }
      if (transitId) {
        navigate(`/transits/${transitId}`);
        return;
      }

      // Operational document owner navigation.
      if (transportId) {
        navigate(`/transports/${transportId}`);
        return;
      }
      if (transporterId) {
        navigate(`/transporters/${transporterId}`);
        return;
      }
      if (transitMovementId) {
        navigate(`/transit-movements/${transitMovementId}`);
        return;
      }
      if (gateMovementId) {
        navigate(`/gates/${gateMovementId}`);
        return;
      }

      // Terminal Loading item uploads return to their parent details page.
      if (terminalLoadingId) {
        navigate(`/terminal-loadings/${terminalLoadingId}`);
        return;
      }
      if (terminalLoadingItemId) {
        navigate("/terminal-loadings");
        return;
      }

      // Agent Transit item uploads return to the parent transit details page.
      if (agentTransitId) {
        navigate(`/agent-transits/${agentTransitId}`);
        return;
      }
      if (agentTransitItemId) {
        navigate("/agent-transits");
        return;
      }

      navigate("/documents");
    } catch (error: unknown) {
      console.error("Document upload error:", error);

      const message =
        (
          error as {
            response?: {
              data?: {
                message?: string;
              };
            };
          }
        )?.response?.data?.message ?? "Failed to upload document.";

      toast.error(message);
    }
  }

  const documentDefaultValues = {
    attachTo,

    clientId: clientId ?? "",
    exporterId: exporterId ?? "",
    consigneeId: consigneeId ?? "",
    allocationId: allocationId ?? "",
    shipmentId: shipmentId ?? "",
    containerId: containerId ?? "",
    packingListId: packingListId ?? "",
    invoiceId: invoiceId ?? "",
    transitId: transitId ?? "",

    // Agent Transit attachment defaults.
    agentTransitId: agentTransitId ?? "",
    agentTransitItemId: agentTransitItemId ?? "",

    // Operational attachment defaults.
    transportId: transportId ?? "",
    transporterId: transporterId ?? "",
    transitMovementId: transitMovementId ?? "",
    gateMovementId: gateMovementId ?? "",

    // Terminal Loading attachment defaults.
    terminalLoadingId: terminalLoadingId ?? "",
    terminalLoadingItemId: terminalLoadingItemId ?? "",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Upload Document</h1>
        <p className="text-muted-foreground">
          Upload a supporting export document.
        </p>
      </div>

      <DocumentForm
        defaultValues={documentDefaultValues as never}
        onSubmit={onSubmit}
        loading={createMutation.isPending}
      />
    </div>
  );
}
