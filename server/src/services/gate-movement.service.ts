// import {
//   GateMovementStatus,
// } from "../generated";

// import gateMovementRepository from "../Repository/gate-movement.repository";
// import containerRepository from "../Repository/container.repository";

// import {
//   CreateGateMovementDto,
//   UpdateGateMovementDto,
// } from "../validations/gate-movement.validation";

// class GateMovementService {
//   /*
//   =========================================
//   CREATE
//   =========================================
//   */

//   async create(
//     data: CreateGateMovementDto
//   ) {
//     let containerId:
//       | string
//       | undefined =
//       data.containerId;

//     let containerNumber =
//       data.containerNumber;

//     /*
//      * If an existing container was selected,
//      * validate it and use its actual
//      * container number.
//      */

//     if (data.containerId) {
//       const container =
//         await containerRepository.findById(
//           data.containerId
//         );

//       if (!container) {
//         throw new Error(
//           "Selected container not found."
//         );
//       }

//       containerId =
//         container.id;

//       containerNumber =
//         container.containerNumber;
//     }

//     /*
//      * If no existing container was selected,
//      * the supplied container number is used
//      * as a manual entry.
//      */

//     const status =
//       data.status ?? "PENDING";

//     const now = new Date();

//     let clearedAt:
//       | Date
//       | undefined;

//     let crossedAt:
//       | Date
//       | undefined;

//     if (
//       status === "CLEARED" ||
//       status === "CROSSED"
//     ) {
//       clearedAt = now;
//     }

//     if (status === "CROSSED") {
//       crossedAt = now;
//     }

//     return gateMovementRepository.create({
//       container: containerId
//         ? {
//             connect: {
//               id: containerId,
//             },
//           }
//         : undefined,

//       containerNumber,

//       yardStoreNumber:
//         data.yardStoreNumber || null,

//       truckFrontPlate:
//         data.truckFrontPlate,

//       truckBackPlate:
//         data.truckBackPlate,

//       gateType: data.gateType,

//       status,

//       clearedAt,

//       crossedAt,

//       notes:
//         data.notes || null,
//     });
//   }

//   /*
//   =========================================
//   FIND ALL
//   =========================================
//   */

//   async findAll(params?: {
//     gateType?: any;
//     status?: any;
//     containerNumber?: string;
//     yardStoreNumber?: string;
//   }) {
//     return gateMovementRepository.findAll(
//       params
//     );
//   }

//   /*
//   =========================================
//   FIND ONE
//   =========================================
//   */

//   async findById(id: string) {
//     const movement =
//       await gateMovementRepository.findById(
//         id
//       );

//     if (!movement) {
//       throw new Error(
//         "Gate movement not found."
//       );
//     }

//     return movement;
//   }

//   /*
//   =========================================
//   UPDATE
//   =========================================
//   */

//   async update(
//     id: string,
//     data: UpdateGateMovementDto
//   ) {
//     const existing =
//       await this.findById(id);

//     let containerId =
//       existing.containerId ??
//       undefined;

//     let containerNumber =
//       data.containerNumber;

//     /*
//      * If a new existing container
//      * has been selected.
//      */

//     if (data.containerId) {
//       const container =
//         await containerRepository.findById(
//           data.containerId
//         );

//       if (!container) {
//         throw new Error(
//           "Selected container not found."
//         );
//       }

//       containerId =
//         container.id;

//       containerNumber =
//         container.containerNumber;
//     }

//     /*
//      * If container selection was removed,
//      * allow manual container number.
//      */

//     const status =
//       data.status;

//     const now = new Date();

//     let clearedAt:
//       | Date
//       | null = existing.clearedAt;

//     let crossedAt:
//       | Date
//       | null = existing.crossedAt;

//     if (
//       status === "PENDING" ||
//       status === "CANCELLED"
//     ) {
//       clearedAt = null;
//       crossedAt = null;
//     }

//     if (status === "CLEARED") {
//       clearedAt =
//         existing.clearedAt ??
//         now;

//       crossedAt = null;
//     }

//     if (status === "CROSSED") {
//       clearedAt =
//         existing.clearedAt ??
//         now;

//       crossedAt =
//         existing.crossedAt ??
//         now;
//     }

//     return gateMovementRepository.update(
//       id,
//       {
//         container: data.containerId
//           ? {
//               connect: {
//                 id: containerId,
//               },
//             }
//           : {
//               disconnect: true,
//             },

//         containerNumber,

//         yardStoreNumber:
//           data.yardStoreNumber ||
//           null,

//         truckFrontPlate:
//           data.truckFrontPlate,

//         truckBackPlate:
//           data.truckBackPlate,

//         gateType:
//           data.gateType,

//         status,

//         clearedAt,

//         crossedAt,

//         notes:
//           data.notes || null,
//       }
//     );
//   }

//   /*
//   =========================================
//   UPDATE STATUS
//   =========================================
//   */

//   async updateStatus(
//     id: string,
//     status: GateMovementStatus
//   ) {
//     const existing =
//       await this.findById(id);

//     const now = new Date();

//     let clearedAt =
//       existing.clearedAt;

//     let crossedAt =
//       existing.crossedAt;

//     if (
//       status === "PENDING" ||
//       status === "CANCELLED"
//     ) {
//       clearedAt = null;
//       crossedAt = null;
//     }

//     if (status === "CLEARED") {
//       clearedAt =
//         existing.clearedAt ??
//         now;

//       crossedAt = null;
//     }

//     if (status === "CROSSED") {
//       clearedAt =
//         existing.clearedAt ??
//         now;

//       crossedAt =
//         existing.crossedAt ??
//         now;
//     }

//     return gateMovementRepository.update(
//       id,
//       {
//         status,
//         clearedAt,
//         crossedAt,
//       }
//     );
//   }

//   /*
//   =========================================
//   DELETE
//   =========================================
//   */

//   async delete(id: string) {
//     await this.findById(id);

//     return gateMovementRepository.delete(
//       id
//     );
//   }

//   /*
//   =========================================
//   STATISTICS
//   =========================================
//   */

//   async getStatistics() {
//     const [
//       total,
//       pending,
//       cleared,
//       crossed,
//       cancelled,
//       terminalGate,
//       ecowasGate,
//     ] = await Promise.all([
//       gateMovementRepository.count(),

//       gateMovementRepository.count({
//         status: "PENDING",
//       }),

//       gateMovementRepository.count({
//         status: "CLEARED",
//       }),

//       gateMovementRepository.count({
//         status: "CROSSED",
//       }),

//       gateMovementRepository.count({
//         status: "CANCELLED",
//       }),

//       gateMovementRepository.count({
//         gateType: "TERMINAL_GATE",
//       }),

//       gateMovementRepository.count({
//         gateType: "ECOWAS_GATE",
//       }),
//     ]);

//     return {
//       total,
//       pending,
//       cleared,
//       crossed,
//       cancelled,
//       terminalGate,
//       ecowasGate,
//     };
//   }
// }

// export default new GateMovementService();

import {
  GateMovementStatus,
  Prisma,
} from "../generated";

import gateMovementRepository from "../Repository/gate-movement.repository";
import containerRepository from "../Repository/container.repository";

import type {
  CreateGateMovementDto,
  UpdateGateMovementDto,
  CreateGateMovementItemDto,
  UpdateGateMovementItemDto,
  GateMovementQuery,
} from "../validations/gate-movement.validation";

class GateMovementService {
  /* =========================================
     CREATE PARENT GATE MOVEMENT
  ========================================= */

  async create(data: CreateGateMovementDto) {
    return gateMovementRepository.create({
      clientName: data.clientName.trim(),
      gateDate: data.gateDate ?? new Date(),
      notes: data.notes?.trim() || null,
      ...(data.clientId
        ? { client: { connect: { id: data.clientId } } }
        : {}),
    });
  }

  /* =========================================
     FIND ALL PARENT RECORDS
  ========================================= */

  async findAll(params?: GateMovementQuery) {
    return gateMovementRepository.findAll(params);
  }

  /* =========================================
     FIND PARENT BY ID
  ========================================= */

  async findById(id: string) {
    const movement = await gateMovementRepository.findById(id);
    if (!movement) {
      throw new Error("Gate movement not found.");
    }
    return movement;
  }

  /* =========================================
     UPDATE PARENT
  ========================================= */

  async update(id: string, data: UpdateGateMovementDto) {
    await this.findById(id);

    const updateData: Prisma.GateMovementUpdateInput = {
      ...(data.clientName !== undefined
        ? { clientName: data.clientName.trim() }
        : {}),
      ...(data.gateDate !== undefined
        ? { gateDate: data.gateDate }
        : {}),
      ...(data.notes !== undefined
        ? { notes: data.notes?.trim() || null }
        : {}),
    };

    if (data.clientId !== undefined) {
      updateData.client = data.clientId
        ? { connect: { id: data.clientId } }
        : { disconnect: true };
    }

    return gateMovementRepository.update(id, updateData);
  }

  /* =========================================
     CREATE INDIVIDUAL ITEM
  ========================================= */

  async createItem(
    gateMovementId: string,
    data: CreateGateMovementItemDto,
  ) {
    await this.findById(gateMovementId);

    let containerNumber = data.containerNumber?.trim() ?? "";
    if (data.containerId) {
      const container = await containerRepository.findById(data.containerId);
      if (!container) {
        throw new Error("Selected container not found.");
      }
      containerNumber = container.containerNumber;
    }

    if (!containerNumber) {
      throw new Error("Container number is required.");
    }

    const status = data.status ?? GateMovementStatus.PENDING;
    const now = new Date();
    const clearedAt =
      status === GateMovementStatus.CLEARED || status === GateMovementStatus.CROSSED
        ? now
        : null;
    const crossedAt = status === GateMovementStatus.CROSSED ? now : null;

    return gateMovementRepository.createItem({
      gateMovement: { connect: { id: gateMovementId } },
      itemDate: data.itemDate ?? now,
      containerNumber,
      ...(data.containerId
        ? { container: { connect: { id: data.containerId } } }
        : {}),
      yardStoreNumber: data.yardStoreNumber?.trim() || null,
      truckFrontPlate: data.truckFrontPlate.trim(),
      truckBackPlate: data.truckBackPlate.trim(),
      gateType: data.gateType,
      status,
      clearedAt,
      crossedAt,
      notes: data.notes?.trim() || null,
    });
  }

  /* =========================================
     FIND INDIVIDUAL ITEM
  ========================================= */

  async findItemById(itemId: string) {
    const item = await gateMovementRepository.findItemById(itemId);
    if (!item) {
      throw new Error("Gate movement item not found.");
    }
    return item;
  }

  /* =========================================
     UPDATE INDIVIDUAL ITEM
  ========================================= */

  async updateItem(
    gateMovementId: string,
    itemId: string,
    data: UpdateGateMovementItemDto,
  ) {
    const existing = await this.findItemById(itemId);
    if (existing.gateMovement.id !== gateMovementId) {
      throw new Error("Gate movement item does not belong to this gate movement.");
    }
    const updateData: Prisma.GateMovementItemUpdateInput = {};

    if (data.itemDate !== undefined) updateData.itemDate = data.itemDate;
    if (data.yardStoreNumber !== undefined) {
      updateData.yardStoreNumber = data.yardStoreNumber?.trim() || null;
    }
    if (data.truckFrontPlate !== undefined) {
      updateData.truckFrontPlate = data.truckFrontPlate.trim();
    }
    if (data.truckBackPlate !== undefined) {
      updateData.truckBackPlate = data.truckBackPlate.trim();
    }
    if (data.gateType !== undefined) updateData.gateType = data.gateType;
    if (data.notes !== undefined) updateData.notes = data.notes?.trim() || null;

    if (data.containerId !== undefined) {
      if (data.containerId) {
        const container = await containerRepository.findById(data.containerId);
        if (!container) {
          throw new Error("Selected container not found.");
        }
        updateData.container = { connect: { id: container.id } };
        updateData.containerNumber = container.containerNumber;
      } else {
        updateData.container = { disconnect: true };
        if (data.containerNumber !== undefined) {
          updateData.containerNumber = data.containerNumber.trim();
        }
      }
    } else if (data.containerNumber !== undefined) {
      updateData.containerNumber = data.containerNumber.trim();
    }

    if (data.status !== undefined) {
      Object.assign(updateData, this.getStatusTimestamps(data.status, existing));
      updateData.status = data.status;
    }

    return gateMovementRepository.updateItem(itemId, updateData);
  }

  /* =========================================
     UPDATE ITEM STATUS
  ========================================= */

  async updateItemStatus(
    gateMovementId: string,
    itemId: string,
    status: GateMovementStatus,
  ) {
    const existing = await this.findItemById(itemId);
    if (existing.gateMovement.id !== gateMovementId) {
      throw new Error("Gate movement item does not belong to this gate movement.");
    }
    return gateMovementRepository.updateItem(itemId, {
      status,
      ...this.getStatusTimestamps(status, existing),
    });
  }

  private getStatusTimestamps(
    status: GateMovementStatus,
    existing: { clearedAt: Date | null; crossedAt: Date | null },
  ) {
    const now = new Date();

    if (
      status === GateMovementStatus.PENDING ||
      status === GateMovementStatus.CANCELLED
    ) {
      return { clearedAt: null, crossedAt: null };
    }

    if (status === GateMovementStatus.CLEARED) {
      return {
        clearedAt: existing.clearedAt ?? now,
        crossedAt: null,
      };
    }

    return {
      clearedAt: existing.clearedAt ?? now,
      crossedAt: existing.crossedAt ?? now,
    };
  }

  /* =========================================
     DELETE INDIVIDUAL ITEM
  ========================================= */

  async deleteItem(gateMovementId: string, itemId: string) {
    const existing = await this.findItemById(itemId);
    if (existing.gateMovement.id !== gateMovementId) {
      throw new Error("Gate movement item does not belong to this gate movement.");
    }
    return gateMovementRepository.deleteItem(itemId);
  }

  /* =========================================
     DELETE PARENT
  ========================================= */

  async delete(id: string) {
    await this.findById(id);
    return gateMovementRepository.delete(id);
  }

  /* =========================================
     STATISTICS
  ========================================= */

  async getStatistics() {
    const [
      total,
      totalItems,
      pending,
      cleared,
      crossed,
      cancelled,
      terminalGate,
      ecowasGate,
    ] = await Promise.all([
      gateMovementRepository.count(),
      gateMovementRepository.countItems(),
      gateMovementRepository.countItems({ status: GateMovementStatus.PENDING }),
      gateMovementRepository.countItems({ status: GateMovementStatus.CLEARED }),
      gateMovementRepository.countItems({ status: GateMovementStatus.CROSSED }),
      gateMovementRepository.countItems({ status: GateMovementStatus.CANCELLED }),
      gateMovementRepository.countItems({ gateType: "TERMINAL_GATE" }),
      gateMovementRepository.countItems({ gateType: "ECOWAS_GATE" }),
    ]);

    return {
      total,
      totalItems,
      pending,
      cleared,
      crossed,
      cancelled,
      terminalGate,
      ecowasGate,
    };
  }
}

export default new GateMovementService();
