import { z } from "zod";
import { GateMovementStatus, GateType } from "../generated";

const nullableId = z.string().trim().min(1).nullable().optional();
const nullableText = z.string().trim().nullable().optional();
const dateInput = z.coerce.date();

/* =========================================
   PARENT GATE MOVEMENT
========================================= */

export const createGateMovementSchema = z.object({
  clientId: nullableId,
  clientName: z.string().trim().min(1, "Client name is required."),
  gateDate: dateInput.optional(),
  notes: nullableText,
});

export const updateGateMovementSchema = z.object({
  clientId: nullableId,
  clientName: z.string().trim().min(1).optional(),
  gateDate: dateInput.optional(),
  notes: nullableText,
});

/* =========================================
   GATE MOVEMENT ITEM
========================================= */

export const createGateMovementItemSchema = z.object({
  itemDate: dateInput.optional(),
  containerId: nullableId,
  containerNumber: z.string().trim().optional(),
  yardStoreNumber: nullableText,
  truckFrontPlate: z.string().trim().min(1, "Front plate is required."),
  truckBackPlate: z.string().trim().min(1, "Back plate is required."),
  gateType: z.nativeEnum(GateType),
  status: z.nativeEnum(GateMovementStatus).optional(),
  notes: nullableText,
}).refine(
  (data) => Boolean(data.containerId || data.containerNumber?.trim()),
  {
    message: "Select a container or enter a container number.",
    path: ["containerNumber"],
  },
);

export const updateGateMovementItemSchema = z.object({
  itemDate: dateInput.optional(),
  containerId: nullableId,
  containerNumber: z.string().trim().optional(),
  yardStoreNumber: nullableText,
  truckFrontPlate: z.string().trim().min(1).optional(),
  truckBackPlate: z.string().trim().min(1).optional(),
  gateType: z.nativeEnum(GateType).optional(),
  status: z.nativeEnum(GateMovementStatus).optional(),
  notes: nullableText,
});

export const updateGateMovementItemStatusSchema = z.object({
  status: z.nativeEnum(GateMovementStatus),
});

/* =========================================
   LIST QUERY
========================================= */

export const gateMovementQuerySchema = z.object({
  search: z.string().trim().optional(),
  clientName: z.string().trim().optional(),
  gateType: z.nativeEnum(GateType).optional(),
  status: z.nativeEnum(GateMovementStatus).optional(),
  containerNumber: z.string().trim().optional(),
  yardStoreNumber: z.string().trim().optional(),
  shipmentId: z.string().trim().optional(),
  shipmentNumber: z.string().trim().optional(),
  fromDate: dateInput.optional(),
  toDate: dateInput.optional(),
});

export type CreateGateMovementDto = z.infer<typeof createGateMovementSchema>;
export type UpdateGateMovementDto = z.infer<typeof updateGateMovementSchema>;
export type CreateGateMovementItemDto = z.infer<typeof createGateMovementItemSchema>;
export type UpdateGateMovementItemDto = z.infer<typeof updateGateMovementItemSchema>;
export type GateMovementQuery = z.infer<typeof gateMovementQuerySchema>;
