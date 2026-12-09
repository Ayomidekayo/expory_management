
import { Prisma, PrismaClient } from "../generated";

import {
  CreateTransporterDto,
  transporterInclude,
  TransporterQuery,
  TransporterWithRelations,
} from "../types/transporter.types";

/*
=====================================
DOCUMENT RESPONSE TYPES
=====================================
*/

type OperationalDocumentRecord = Prisma.DocumentGetPayload<{}>;

type TransporterShipment = NonNullable<
  TransporterWithRelations["shipment"]
>;

export type TransporterWithDocuments = Omit<
  TransporterWithRelations,
  "shipment"
> & {
  documents: OperationalDocumentRecord[];

  shipment:
    | (TransporterShipment & {
        documents: OperationalDocumentRecord[];
      })
    | null;
};

export class TransporterRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /*
  =====================================
  ATTACH TRANSPORTER AND SHIPMENT DOCUMENTS
  =====================================

  Uses the existing Prisma relationships.

  Does not modify or replace transporterInclude.
  This preserves all existing included relations.
  */

  private async attachDocuments(
    transporter: TransporterWithRelations,
  ): Promise<TransporterWithDocuments> {
    const [documents, shipmentDocuments] = await Promise.all([
      // Documents uploaded directly to this Transporter.
      this.prisma.document.findMany({
        where: {
          transporterId: transporter.id,
        },
        orderBy: {
          uploadedAt: Prisma.SortOrder.desc,
        },
      }),

      // Documents uploaded to the associated Shipment.
      transporter.shipment?.id
        ? this.prisma.document.findMany({
            where: {
              shipmentId: transporter.shipment.id,
            },
            orderBy: {
              uploadedAt: Prisma.SortOrder.desc,
            },
          })
        : Promise.resolve([] as OperationalDocumentRecord[]),
    ]);

    return {
      ...transporter,
      documents,

      shipment: transporter.shipment
        ? {
            ...transporter.shipment,
            documents: shipmentDocuments,
          }
        : null,
    };
  }

  /*
  =====================================
  LIST TRANSPORTERS
  =====================================
  */

  async findAll(query: TransporterQuery) {
    const {
      page,
      limit,
      search,
      shipmentId,
      status,
      itemType,
      sortBy,
      sortOrder,
    } = query;

    const conditions: Prisma.TransporterWhereInput[] = [];

    if (shipmentId) {
      conditions.push({
        shipmentId,
      });
    }

    if (search?.trim()) {
      conditions.push({
        OR: [
          {
            transportNumber: {
              contains: search.trim(),
              mode: "insensitive",
            },
          },
          {
            truckOwnerName: {
              contains: search.trim(),
              mode: "insensitive",
            },
          },
          {
            shipment: {
              is: {
                shipmentNumber: {
                  contains: search.trim(),
                  mode: "insensitive",
                },
              },
            },
          },
          {
            items: {
              some: {
                OR: [
                  {
                    frontPlateNumber: {
                      contains: search.trim(),
                      mode: "insensitive",
                    },
                  },
                  {
                    backPlateNumber: {
                      contains: search.trim(),
                      mode: "insensitive",
                    },
                  },
                  {
                    containerNumber: {
                      contains: search.trim(),
                      mode: "insensitive",
                    },
                  },
                  {
                    name: {
                      contains: search.trim(),
                      mode: "insensitive",
                    },
                  },
                ],
              },
            },
          },
        ],
      });
    }

    if (status || itemType) {
      const itemFilter: Prisma.TransporterItemWhereInput = {};

      if (status) {
        itemFilter.status = status;
      }

      if (itemType) {
        itemFilter.itemType = itemType;
      }

      conditions.push({
        items: {
          some: itemFilter,
        },
      });
    }

    const where: Prisma.TransporterWhereInput =
      conditions.length > 0
        ? {
            AND: conditions,
          }
        : {};

    let orderBy: Prisma.TransporterOrderByWithRelationInput;

    switch (sortBy) {
      case "transportDate":
        orderBy = {
          transportDate: sortOrder,
        };
        break;

      case "transportNumber":
        orderBy = {
          transportNumber: sortOrder,
        };
        break;

      default:
        orderBy = {
          createdAt: sortOrder,
        };
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.transporter.findMany({
        where,
        include: transporterInclude,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),

      this.prisma.transporter.count({
        where,
      }),
    ]);

    return {
      data,

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /*
  =====================================
  FIND TRANSPORTER BY ID
  =====================================

  Returns the existing transporter relations
  plus direct and shipment documents.
  */

  async findById(
    id: string,
  ): Promise<TransporterWithDocuments | null> {
    const transporter = await this.prisma.transporter.findUnique({
      where: {
        id,
      },
      include: transporterInclude,
    });

    if (!transporter) {
      return null;
    }

    return this.attachDocuments(transporter);
  }

  /*
  =====================================
  FIND BY TRANSPORT NUMBER
  =====================================
  */

  async findByTransportNumber(transportNumber: string) {
    return this.prisma.transporter.findUnique({
      where: {
        transportNumber,
      },
    });
  }

  /*
  =====================================
  FIND LATEST TRANSPORTER
  =====================================
  */

  async findLatestTransporter(year: number) {
    return this.prisma.transporter.findFirst({
      where: {
        transportNumber: {
          startsWith: `TPR-${year}-`,
        },
      },

      orderBy: {
        transportNumber: "desc",
      },

      select: {
        transportNumber: true,
      },
    });
  }

  /*
  =====================================
  CREATE TRANSPORTER
  =====================================
  */

  async create(
    input: CreateTransporterDto & {
      transportNumber: string;
    },
  ) {
    const data: Prisma.TransporterCreateInput = {
      transportNumber: input.transportNumber,

      transportDate: input.transportDate,

      truckOwnerName: input.truckOwnerName,

      remarks: input.remarks ?? null,

      shipment: input.shipmentId
        ? {
            connect: {
              id: input.shipmentId,
            },
          }
        : undefined,

      items: {
        create: input.items.map((item) => ({
          itemDate: item.itemDate,

          itemType: item.itemType,

          name: item.name ?? null,

          frontPlateNumber: item.frontPlateNumber ?? null,

          backPlateNumber: item.backPlateNumber ?? null,

          containerName: item.containerName ?? null,

          containerNumber: item.containerNumber ?? null,

          status: item.status,

          chargeAmount: new Prisma.Decimal(item.chargeAmount),

          chargeCurrency: item.chargeCurrency,

          paymentStatus: item.paymentStatus,

          remarks: item.remarks ?? null,
        })),
      },
    };

    const transporter = await this.prisma.transporter.create({
      data,
      include: transporterInclude,
    });

    return this.attachDocuments(transporter);
  }

  /*
  =====================================
  UPDATE TRANSPORTER
  =====================================
  */

  async update(
    id: string,
    data: Prisma.TransporterUncheckedUpdateInput,
  ) {
    const transporter = await this.prisma.transporter.update({
      where: {
        id,
      },
      data,
      include: transporterInclude,
    });

    return this.attachDocuments(transporter);
  }

  /*
  =====================================
  DELETE TRANSPORTER
  =====================================
  */

  async delete(id: string) {
    return this.prisma.transporter.delete({
      where: {
        id,
      },
    });
  }

  /*
  =====================================
  FIND TRANSPORTER ITEM
  =====================================
  */

  async findItemById(
    transporterId: string,
    itemId: string,
  ) {
    return this.prisma.transporterItem.findFirst({
      where: {
        id: itemId,
        transporterId,
      },

      include: {
        payments: true,
      },
    });
  }

  /*
  =====================================
  CREATE TRANSPORTER ITEM
  =====================================
  */

  async createItem(
    data: Prisma.TransporterItemUncheckedCreateInput,
  ) {
    return this.prisma.transporterItem.create({
      data,

      include: {
        payments: true,
      },
    });
  }

  /*
  =====================================
  UPDATE TRANSPORTER ITEM
  =====================================
  */

  async updateItem(
    itemId: string,
    data: Prisma.TransporterItemUncheckedUpdateInput,
  ) {
    return this.prisma.transporterItem.update({
      where: {
        id: itemId,
      },

      data,

      include: {
        payments: true,
      },
    });
  }

  /*
  =====================================
  DELETE TRANSPORTER ITEM
  =====================================
  */

  async deleteItem(itemId: string) {
    return this.prisma.transporterItem.delete({
      where: {
        id: itemId,
      },
    });
  }

  /*
  =====================================
  GET ITEM PAYMENT HISTORY
  =====================================
  */

  async getItemPayments(
    transporterId: string,
    itemId: string,
  ) {
    return this.prisma.transporterPayment.findMany({
      where: {
        transportItemId: itemId,

        transporterItem: {
          transporterId,
        },
      },

      include: {
        recordedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },

      orderBy: {
        paymentDate: "desc",
      },
    });
  }

  /*
  =====================================
  CREATE PAYMENT
  =====================================
  */

  async createPayment(
    data: Prisma.TransporterPaymentUncheckedCreateInput,
  ) {
    return this.prisma.transporterPayment.create({
      data,

      include: {
        recordedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }
}
