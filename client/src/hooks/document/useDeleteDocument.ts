import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteDocument } from "../../api/document.api";

export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteDocument,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["documents"],
      });
      queryClient.invalidateQueries({
        queryKey: ["invoice"],
      });

      queryClient.invalidateQueries({
        queryKey: ["invoices"],
      });

      queryClient.invalidateQueries({
        queryKey: ["allocation"],
      });


      queryClient.invalidateQueries({
        queryKey: ["gate_Movement"],
      });
      queryClient.invalidateQueries({
        queryKey: ["gateMovements"],
      });
      
      queryClient.invalidateQueries({
        queryKey: ["transit_Movement"],

      });

      queryClient.invalidateQueries({
        queryKey: ["transit_Movements"],
      });
      queryClient.invalidateQueries({
        queryKey: ["transporters"],
      });

      queryClient.invalidateQueries({
        queryKey: ["transporter"],
      });

      queryClient.invalidateQueries({
        queryKey: ["transport"],
      });
queryClient.invalidateQueries({
        queryKey: ["transports"],
      });

      queryClient.invalidateQueries({
        queryKey: ["terminalLoading"],
      });
      queryClient.invalidateQueries({
        queryKey: ["terminalLoadings"],
      });

      queryClient.invalidateQueries({
        queryKey: ["shipment"],
      });

      queryClient.invalidateQueries({
        queryKey: ["shipments"],
      });
      

       queryClient.invalidateQueries({
        queryKey: ["packingList"],
      });
      queryClient.invalidateQueries({
        queryKey: ["packingLists"],
      });

      queryClient.invalidateQueries({
        queryKey: ["container"],
      });

      queryClient.invalidateQueries({
        queryKey: ["containers"],
      });
       queryClient.invalidateQueries({
        queryKey: ["transit"],
      });
      queryClient.invalidateQueries({
        queryKey: ["transits"],
      });

      queryClient.invalidateQueries({
        queryKey: ["exporter"],
      });

      queryClient.invalidateQueries({
        queryKey: ["exporters"],
      });

       queryClient.invalidateQueries({
        queryKey: ["client"],
      });

      queryClient.invalidateQueries({
        queryKey: ["clients"],
      });

       queryClient.invalidateQueries({
        queryKey: ["consignee"],
      });

      queryClient.invalidateQueries({
        queryKey: ["consignees"],
      });
    },
  });
}