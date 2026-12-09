// import {
//   GateMovementStatus,
//   GateType,
//   Prisma,
// } from "../generated";

// import { prisma } from "../config/prisma";

// class GateMovementRepository {
//   /* =========================================
//      CREATE
//   ========================================= */

//   async create(
//     data: Prisma.GateMovementCreateInput
//   ) {
//     return prisma.gateMovement.create({
//       data,

//       include: {
//         documents: {
//           orderBy: {
//             uploadedAt: "desc",
//           },
//         },
//         container: {
//           include: {
//             shipment: {
//               include: {
//                 client: true,
//                 exporter: true,
//                 consignee: true,
//                 allocation: true,
//                 documents: {
//                   orderBy: {
//                     uploadedAt: "desc",
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//     });
//   }

//   /* =========================================
//      FIND BY ID
//   ========================================= */

//   async findById(id: string) {
//     return prisma.gateMovement.findUnique({
//       where: {
//         id,
//       },

//       include: {
//         documents: {
//           orderBy: {
//             uploadedAt: "desc",
//           },
//         },
//         container: {
//           include: {
//             shipment: {
//               include: {
//                 client: true,
//                 exporter: true,
//                 consignee: true,
//                 allocation: true,
//                 documents: {
//                   orderBy: {
//                     uploadedAt: "desc",
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//     });
//   }

//   /* =========================================
//      FIND ALL
//   ========================================= */

// // async findAll(params?: {
// //   gateType?: GateType;
// //   status?: GateMovementStatus;
// //   containerNumber?: string;
// //   yardStoreNumber?: string;
// //   shipmentId?: string;
// //   shipmentNumber?: string;
// // }) {
// //   /*
// //   =========================================
// //   SEARCH CHECK
// //   =========================================
// //   */

// //   const searchExists =
// //     !!params?.containerNumber ||
// //     !!params?.yardStoreNumber ||
// //     !!params?.shipmentNumber;

// //   /*
// //   =========================================
// //   SHIPMENT FILTER
// //   =========================================

// //   Build the shipment filter separately so
// //   TypeScript does not narrow the Prisma
// //   relation type incorrectly.
// //   =========================================
// //   */

// //   let shipmentWhere:
// //     | Prisma.ShipmentWhereInput
// //     | undefined;

// //   /*
// //   =========================================
// //   DEFAULT ACTIVE SHIPMENTS ONLY
// //   =========================================
// //   */

// //   if (
// //     !searchExists &&
// //     !params?.shipmentId
// //   ) {
// //     shipmentWhere = {
// //       status: {
// //         notIn: [
// //           ShipmentStatus.COMPLETED,
// //           ShipmentStatus.CANCELLED,
// //         ],
// //       },
// //     };
// //   }

// //   /*
// //   =========================================
// //   SHIPMENT NUMBER SEARCH
// //   =========================================
// //   */

// //   if (params?.shipmentNumber) {
// //     shipmentWhere = {
// //       shipmentNumber: {
// //         contains:
// //           params.shipmentNumber,
// //         mode: "insensitive",
// //       },
// //     };
// //   }

// //   /*
// //   =========================================
// //   CONTAINER FILTER
// //   =========================================

// //   Build the container filter once.
// //   =========================================
// //   */

// //   const containerWhere:
// //     Prisma.ContainerWhereInput = {
// //     ...(params?.shipmentId && {
// //       shipmentId:
// //         params.shipmentId,
// //     }),

// //     ...(shipmentWhere && {
// //       shipment: shipmentWhere,
// //     }),
// //   };

// //   /*
// //   =========================================
// //   FINAL WHERE
// //   =========================================
// //   */

// //   const where:
// //     Prisma.GateMovementWhereInput = {
// //     /*
// //     Container relationship filters
// //     */

// //     ...(Object.keys(
// //       containerWhere
// //     ).length > 0 && {
// //       container: containerWhere,
// //     }),

// //     /*
// //     =========================================
// //     GATE TYPE
// //     =========================================
// //     */

// //     ...(params?.gateType && {
// //       gateType:
// //         params.gateType,
// //     }),

// //     /*
// //     =========================================
// //     GATE STATUS
// //     =========================================
// //     */

// //     ...(params?.status && {
// //       status:
// //         params.status,
// //     }),

// //     /*
// //     =========================================
// //     CONTAINER NUMBER
// //     =========================================
// //     */

// //     ...(params?.containerNumber && {
// //       containerNumber: {
// //         contains:
// //           params.containerNumber,
// //         mode: "insensitive",
// //       },
// //     }),

// //     /*
// //     =========================================
// //     YARD / STORE NUMBER
// //     =========================================
// //     */

// //     ...(params?.yardStoreNumber && {
// //       yardStoreNumber: {
// //         contains:
// //           params.yardStoreNumber,
// //         mode: "insensitive",
// //       },
// //     }),
// //   };

// //   /*
// //   =========================================
// //   FETCH GATE MOVEMENTS
// //   =========================================
// //   */

// //   return prisma.gateMovement.findMany({
// //     where,

// //     include: {
// //       container: {
// //         include: {
// //           shipment: {
// //             select: {
// //               id: true,

// //               shipmentNumber: true,

// //               shipmentDate: true,

// //               status: true,

// //               transportMode: true,

// //               bookingNumber: true,

// //               shippingLine: true,

// //               vesselName: true,

// //               voyageNumber: true,

// //               client: {
// //                 select: {
// //                   id: true,
// //                   companyName: true,
// //                 },
// //               },

// //               exporter: {
// //                 select: {
// //                   id: true,
// //                   name: true,
// //                 },
// //               },

// //               consignee: {
// //                 select: {
// //                   id: true,
// //                   name: true,
// //                 },
// //               },

// //               allocation: true,
// //             },
// //           },
// //         },
// //       },
// //     },

// //     orderBy: {
// //       createdAt: "desc",
// //     },
// //   });
// // }/* =========================================
  

// /* =========================================
//    FIND ALL
// ========================================= */

// async findAll(params?: {
//   gateType?: GateType;
//   status?: GateMovementStatus;
//   containerNumber?: string;
//   yardStoreNumber?: string;
//   shipmentId?: string;
//   shipmentNumber?: string;
//   search?: string;
// }) {
//   const search = params?.search?.trim();

//   /*
//   =========================================
//   CONTAINER FILTER
//   =========================================
//   */

//   const containerWhere: Prisma.ContainerWhereInput = {
//     ...(params?.shipmentId && {
//       shipmentId: params.shipmentId,
//     }),

//     /*
//     Search container number OR shipment number.

//     NOTE:
//     yardStoreNumber is NOT here because
//     it belongs to GateMovement.
//     */

//     ...(search && {
//       OR: [
//         {
//           containerNumber: {
//             contains: search,
//             mode: "insensitive",
//           },
//         },

//         {
//           shipment: {
//             shipmentNumber: {
//               contains: search,
//               mode: "insensitive",
//             },
//           },
//         },
//       ],
//     }),

//     /*
//     Explicit shipment number filter
//     */

//     ...(params?.shipmentNumber && {
//       shipment: {
//         shipmentNumber: {
//           contains: params.shipmentNumber,
//           mode: "insensitive",
//         },
//       },
//     }),
//   };

//   /*
//   =========================================
//   FINAL WHERE
//   =========================================
//   */

//   const where: Prisma.GateMovementWhereInput = {
//     /*
//     Container relationship filters
//     */

//     ...(Object.keys(containerWhere).length > 0 && {
//       container: containerWhere,
//     }),

//     /*
//     Gate type
//     */

//     ...(params?.gateType && {
//       gateType: params.gateType,
//     }),

//     /*
//     Gate status
//     */

//     ...(params?.status && {
//       status: params.status,
//     }),

//     /*
//     Container number
//     */

//     ...(params?.containerNumber && {
//       containerNumber: {
//         contains: params.containerNumber,
//         mode: "insensitive",
//       },
//     }),

//     /*
//     Yard / Store number

//     IMPORTANT:
//     This belongs directly to GateMovement.
//     */

//     ...(params?.yardStoreNumber && {
//       yardStoreNumber: {
//         contains: params.yardStoreNumber,
//         mode: "insensitive",
//       },
//     }),
//   };

//   /*
//   =========================================
//   FETCH GATE MOVEMENTS
//   =========================================

//   Gate movements remain visible even when
//   their shipment is COMPLETED or CANCELLED.
//   =========================================
//   */

//   return prisma.gateMovement.findMany({
//     where,

//     include: {
//       container: {
//         include: {
//           shipment: {
//             select: {
//               id: true,
//               shipmentNumber: true,
//               shipmentDate: true,
//               status: true,
//               transportMode: true,
//               bookingNumber: true,
//               shippingLine: true,
//               vesselName: true,
//               voyageNumber: true,

//               client: {
//                 select: {
//                   id: true,
//                   companyName: true,
//                 },
//               },

//               exporter: {
//                 select: {
//                   id: true,
//                   name: true,
//                 },
//               },

//               consignee: {
//                 select: {
//                   id: true,
//                   name: true,
//                 },
//               },

//               allocation: true,
//             },
//           },
//         },
//       },
//     },

//     orderBy: {
//       createdAt: "desc",
//     },
//   });
// }

//   /* =========================================
//      UPDATE STATUS
//   ========================================= */

//   async updateStatus(
//     id: string,
//     status: GateMovementStatus
//   ) {
//     const data: Prisma.GateMovementUpdateInput = {
//       status,
//     };

//     // Preserve both timestamps as a movement progresses through the gates.
//     if (status === GateMovementStatus.CLEARED) {
//       data.clearedAt = new Date();
//     }

//     if (status === GateMovementStatus.CROSSED) {
//       data.crossedAt = new Date();
//     }

//     return this.update(id, data);
//   }

//   /* =========================================
//      UPDATE
//   ========================================= */

//   async update(
//     id: string,
//     data: Prisma.GateMovementUpdateInput
//   ) {
//     return prisma.gateMovement.update({
//       where: {
//         id,
//       },

//       data,

//       include: {
//         documents: {
//           orderBy: {
//             uploadedAt: "desc",
//           },
//         },
//         container: {
//           include: {
//             shipment: {
//               include: {
//                 client: true,
//                 exporter: true,
//                 consignee: true,
//                 allocation: true,
//                 documents: {
//                   orderBy: {
//                     uploadedAt: "desc",
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//     });
//   }

//   /* =========================================
//      DELETE
//   ========================================= */

//   async delete(id: string) {
//     return prisma.gateMovement.delete({
//       where: {
//         id,
//       },
//     });
//   }

//   /* =========================================
//      COUNT
//   ========================================= */

//   async count(params?: {
//     gateType?: GateType;
//     status?: GateMovementStatus;
//   }) {
//     return prisma.gateMovement.count({
//       where: {
//         ...(params?.gateType && {
//           gateType:
//             params.gateType,
//         }),

//         ...(params?.status && {
//           status:
//             params.status,
//         }),
//       },
//     });
//   }
// }

// export default new GateMovementRepository();

import {
  GateMovementStatus,
  GateType,
  Prisma,
} from "../generated";

import { prisma } from "../config/prisma";
import type { GateMovementQuery } from "../validations/gate-movement.validation";

const listInclude = {
  client: {
    select: {
      id: true,
      companyName: true,
    },
  },
  items: {
    select: {
      id: true,
      itemDate: true,
      containerNumber: true,
      yardStoreNumber: true,
      truckFrontPlate: true,
      truckBackPlate: true,
      gateType: true,
      status: true,
      clearedAt: true,
      crossedAt: true,
      container: {
        select: {
          id: true,
          containerNumber: true,
          containerSize: true,
          shipment: {
            select: {
              id: true,
              shipmentNumber: true,
              shipmentDate: true,
              status: true,
              transportMode: true,
              bookingNumber: true,
              shippingLine: true,
              vesselName: true,
              voyageNumber: true,
              client: {
                select: {
                  id: true,
                  companyName: true,
                },
              },
              exporter: {
                select: {
                  id: true,
                  name: true,
                },
              },
              consignee: {
                select: {
                  id: true,
                  name: true,
                },
              },
              allocation: true,
            },
          },
        },
      },
    },
    orderBy: {
      itemDate: Prisma.SortOrder.desc,
    },
  },
  _count: {
    select: {
      items: true,
    },
  },
} satisfies Prisma.GateMovementInclude;

const detailsInclude = {
  client: {
    select: {
      id: true,
      companyName: true,
      contactPerson: true,
      phone: true,
      email: true,
    },
  },
  documents: {
    orderBy: {
      uploadedAt: Prisma.SortOrder.desc,
    },
  },
  items: {
    orderBy: {
      itemDate: Prisma.SortOrder.desc,
    },
    include: {
      container: {
        include: {
          shipment: {
            select: {
              id: true,
              shipmentNumber: true,
              shipmentDate: true,
              status: true,
              transportMode: true,
              bookingNumber: true,
              shippingLine: true,
              vesselName: true,
              voyageNumber: true,
              client: {
                select: {
                  id: true,
                  companyName: true,
                },
              },
              exporter: {
                select: {
                  id: true,
                  name: true,
                },
              },
              consignee: {
                select: {
                  id: true,
                  name: true,
                },
              },
              allocation: true,
            },
          },
        },
      },
    },
  },
  _count: {
    select: {
      items: true,
    },
  },
} satisfies Prisma.GateMovementInclude;

const itemInclude = {
  container: {
    include: {
      shipment: {
        select: {
          id: true,
          shipmentNumber: true,
          shipmentDate: true,
          status: true,
          client: {
            select: {
              id: true,
              companyName: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.GateMovementItemInclude;

class GateMovementRepository {
  /* =========================================
     CREATE PARENT
  ========================================= */

  async create(data: Prisma.GateMovementCreateInput) {
    return prisma.gateMovement.create({
      data,
      include: detailsInclude,
    });
  }

  /* =========================================
     FIND PARENT BY ID
  ========================================= */

  async findById(id: string) {
    return prisma.gateMovement.findUnique({
      where: { id },
      include: detailsInclude,
    });
  }

  /* =========================================
     FIND ALL PARENTS
  ========================================= */

  async findAll(params?: GateMovementQuery) {
    const conditions: Prisma.GateMovementWhereInput[] = [];

    if (params?.clientName) {
      conditions.push({
        clientName: {
          contains: params.clientName,
          mode: "insensitive",
        },
      });
    }

    if (params?.fromDate || params?.toDate) {
      const gateDate: Prisma.DateTimeFilter = {};
      if (params.fromDate) gateDate.gte = params.fromDate;
      if (params.toDate) {
        const end = new Date(params.toDate);
        end.setHours(23, 59, 59, 999);
        gateDate.lte = end;
      }
      conditions.push({ gateDate });
    }

    const containerWhere: Prisma.ContainerWhereInput = {
      ...(params?.shipmentId ? { shipmentId: params.shipmentId } : {}),
      ...(params?.shipmentNumber
        ? {
            shipment: {
              is: {
                shipmentNumber: {
                  contains: params.shipmentNumber,
                  mode: "insensitive",
                },
              },
            },
          }
        : {}),
    };

    const itemWhere: Prisma.GateMovementItemWhereInput = {
      ...(params?.gateType ? { gateType: params.gateType } : {}),
      ...(params?.status ? { status: params.status } : {}),
      ...(params?.containerNumber
        ? {
            containerNumber: {
              contains: params.containerNumber,
              mode: "insensitive",
            },
          }
        : {}),
      ...(params?.yardStoreNumber
        ? {
            yardStoreNumber: {
              contains: params.yardStoreNumber,
              mode: "insensitive",
            },
          }
        : {}),
      ...(Object.keys(containerWhere).length > 0
        ? { container: { is: containerWhere } }
        : {}),
    };

    if (Object.keys(itemWhere).length > 0) {
      conditions.push({ items: { some: itemWhere } });
    }

    const search = params?.search?.trim();
    if (search) {
      conditions.push({
        OR: [
          {
            clientName: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            items: {
              some: {
                OR: [
                  { containerNumber: { contains: search, mode: "insensitive" } },
                  { yardStoreNumber: { contains: search, mode: "insensitive" } },
                  { truckFrontPlate: { contains: search, mode: "insensitive" } },
                  { truckBackPlate: { contains: search, mode: "insensitive" } },
                  {
                    container: {
                      is: {
                        shipment: {
                          is: {
                            shipmentNumber: {
                              contains: search,
                              mode: "insensitive",
                            },
                          },
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        ],
      });
    }

    const where: Prisma.GateMovementWhereInput = conditions.length
      ? { AND: conditions }
      : {};

    return prisma.gateMovement.findMany({
      where,
      include: listInclude,
      orderBy: [
        { gateDate: Prisma.SortOrder.desc },
        { createdAt: Prisma.SortOrder.desc },
      ],
    });
  }

  /* =========================================
     UPDATE PARENT
  ========================================= */

  async update(id: string, data: Prisma.GateMovementUpdateInput) {
    return prisma.gateMovement.update({
      where: { id },
      data,
      include: detailsInclude,
    });
  }

  /* =========================================
     DELETE PARENT
  ========================================= */

  async delete(id: string) {
    return prisma.gateMovement.delete({
      where: { id },
    });
  }

  /* =========================================
     CREATE ITEM
  ========================================= */

  async createItem(data: Prisma.GateMovementItemCreateInput) {
    return prisma.gateMovementItem.create({
      data,
      include: itemInclude,
    });
  }

  /* =========================================
     FIND ITEM
  ========================================= */

  async findItemById(id: string) {
    return prisma.gateMovementItem.findUnique({
      where: { id },
      include: {
        ...itemInclude,
        gateMovement: {
          select: {
            id: true,
            clientName: true,
            gateDate: true,
          },
        },
      },
    });
  }

  /* =========================================
     UPDATE ITEM
  ========================================= */

  async updateItem(id: string, data: Prisma.GateMovementItemUpdateInput) {
    return prisma.gateMovementItem.update({
      where: { id },
      data,
      include: itemInclude,
    });
  }

  /* =========================================
     DELETE ITEM
  ========================================= */

  async deleteItem(id: string) {
    return prisma.gateMovementItem.delete({
      where: { id },
    });
  }

  /* =========================================
     COUNTS
  ========================================= */

  async count() {
    return prisma.gateMovement.count();
  }

  async countItems(params?: {
    gateType?: GateType;
    status?: GateMovementStatus;
  }) {
    return prisma.gateMovementItem.count({
      where: {
        ...(params?.gateType ? { gateType: params.gateType } : {}),
        ...(params?.status ? { status: params.status } : {}),
      },
    });
  }
}

export default new GateMovementRepository();
