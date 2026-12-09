import { Prisma } from "../generated";
import { prisma } from "../config/prisma";

import type {
  AgentTransitQuery,
} from "../validations/agent-transit-query.validation";
import type {
  AgentTransitItemEditChanges,
  CreateAgentTransitDto,
  CreateAgentTransitItemDto,
  UpdateAgentTransitDto,
} from "../validations/agent-transit.validation";

const paymentInclude = {
  recordedBy: {
    select: { id: true, name: true, email: true },
  },
};

const itemDetailsInclude = {
  container: true,
  payments: {
    include: paymentInclude,
    orderBy: { paymentDate: Prisma.SortOrder.desc },
  },
  documents: {
    orderBy: { uploadedAt: Prisma.SortOrder.desc },
    include: {
      uploadedBy: {
        select: { id: true, name: true, email: true },
      },
    },
  },
  editRequests: {
    orderBy: { createdAt: Prisma.SortOrder.desc },
    include: {
      requestedBy: { select: { id: true, name: true, email: true } },
      reviewedBy: { select: { id: true, name: true, email: true } },
    },
  },
  lockedBy: { select: { id: true, name: true, email: true } },
  lockEvents: {
    orderBy: { createdAt: Prisma.SortOrder.desc },
    include: {
      actor: { select: { id: true, name: true, email: true } },
    },
  },
} satisfies Prisma.AgentTransitItemInclude;

const detailsInclude = {
  agent: { select: { id: true, name: true, email: true } },
  items: {
    orderBy: { createdAt: Prisma.SortOrder.asc },
    include: itemDetailsInclude,
  },
  documents: {
    orderBy: { uploadedAt: Prisma.SortOrder.desc },
    include: {
      uploadedBy: {
        select: { id: true, name: true, email: true },
      },
    },
  },
  _count: { select: { items: true, documents: true } },
} satisfies Prisma.AgentTransitInclude;

export type AgentTransitDetails = Prisma.AgentTransitGetPayload<{
  include: typeof detailsInclude;
}>;

/**
 * Generates an item-level transit number using a PostgreSQL sequence.
 * Sequence allocation is atomic, so concurrent item creations cannot
 * receive the same number.
 */
async function generateAgentTransitItemNumber(): Promise<string> {
  const rows = await prisma.$queryRaw<Array<{ sequence: bigint }>>`
    SELECT nextval('agent_transit_item_number_seq') AS sequence
  `;

  const sequence = rows[0]?.sequence;

  if (sequence === undefined) {
    throw new Error("Unable to generate Agent Transit item number.");
  }

  const year = new Date().getFullYear();

  return `ATI-${year}-${sequence.toString().padStart(5, "0")}`;
}

export const agentTransitRepository = {
  async findContainer(containerId: string) {
    return prisma.container.findUnique({
      where: { id: containerId },
      select: {
        id: true,
        containerNumber: true,
        sealNumber: true,
        containerType: true,
        containerSize: true,
      },
    });
  },

  async findAgent(agentId: string) {
    return prisma.user.findFirst({
      where: { id: agentId, role: "AGENT", isActive: true },
      select: { id: true, name: true, email: true },
    });
  },

  async create(data: CreateAgentTransitDto, agentId: string) {
  return prisma.agentTransit.create({
    data: {
      ownerName: data.ownerName,
      agentId,
      transitDate: data.transitDate
        ? new Date(data.transitDate)
        : new Date(),
    },
    include: detailsInclude,
  });
},

  async findAll(query: AgentTransitQuery, scope: { agentId?: string }) {
    const { page, limit, search, agentId, sortBy, sortOrder } = query;
    const term = search?.trim();

    const where: Prisma.AgentTransitWhereInput = {
      ...(scope.agentId ? { agentId: scope.agentId } : {}),
      // Only administrators/staff with the all-records permission may use this filter.
      ...(agentId && !scope.agentId ? { agentId } : {}),
      ...(term
        ? {
            OR: [
              { ownerName: { contains: term, mode: "insensitive" } },
              {
                agent: {
                  is: { name: { contains: term, mode: "insensitive" } },
                },
              },
              {
                items: {
                  some: {
                    OR: [
                      { transitNumber: { contains: term, mode: "insensitive" } },
                      { containerNumber: { contains: term, mode: "insensitive" } },
                      { frontPlateNumber: { contains: term, mode: "insensitive" } },
                      { backPlateNumber: { contains: term, mode: "insensitive" } },
                      { origin: { contains: term, mode: "insensitive" } },
                      { destination: { contains: term, mode: "insensitive" } },
                      { goodsName: { contains: term, mode: "insensitive" } },
                      { goodsDescription: { contains: term, mode: "insensitive" } },
                      { truckName: { contains: term, mode: "insensitive" } },
                    ],
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.agentTransit.findMany({
        where,
        include: {
          agent: { select: { id: true, name: true, email: true } },
          items: {
            select: {
              id: true,
              transitNumber: true,
              itemType: true,
              containerNumber: true,
              frontPlateNumber: true,
              backPlateNumber: true,
              itemDate: true,
              goodsName: true,
              goodsDescription: true,
              truckName: true,
              quantity: true,
              unitPrice: true,
              totalPrice: true,
              currency: true,
              paymentStatus: true,
            },
          },
          _count: { select: { items: true, documents: true } },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.agentTransit.count({ where }),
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
  },

  async findById(id: string, scope: { agentId?: string }) {
    return prisma.agentTransit.findFirst({
      where: {
        id,
        ...(scope.agentId ? { agentId: scope.agentId } : {}),
      },
      include: detailsInclude,
    });
  },

  async update(id: string, data: UpdateAgentTransitDto, scope: { agentId?: string }) {
    const { transitDate, ...fields } = data;
    const existing = await prisma.agentTransit.findFirst({
      where: { id, ...(scope.agentId ? { agentId: scope.agentId } : {}) },
      select: { id: true },
    });

    if (!existing) return null;

    return prisma.agentTransit.update({
      where: { id },
      data: {
        ...fields,
        ...(transitDate !== undefined ? { transitDate: new Date(transitDate) } : {}),
      },
      include: detailsInclude,
    });
  },

  async delete(id: string, scope: { agentId?: string }) {
    const existing = await prisma.agentTransit.findFirst({
      where: { id, ...(scope.agentId ? { agentId: scope.agentId } : {}) },
      select: { id: true },
    });
    if (!existing) return null;

    // Prisma/PostgreSQL cascades remove child items, their payments/edit requests,
    // and database document rows. External stored files need storage cleanup separately.
    return prisma.agentTransit.delete({ where: { id } });
  },

  async findItem(itemId: string, scope: { agentId?: string }) {
    return prisma.agentTransitItem.findFirst({
      where: {
        id: itemId,
        ...(scope.agentId ? { agentTransit: { is: { agentId: scope.agentId } } } : {}),
      },
      include: {
        ...itemDetailsInclude,
        agentTransit: {
          select: { id: true, agentId: true, ownerName: true },
        },
      },
    });
  },

  async createItem(agentTransitId: string, data: CreateAgentTransitItemDto) {
    const isTruck = data.itemType === "TRUCK";
    const isContainer = data.itemType === "CONTAINER";
    const transitNumber = await generateAgentTransitItemNumber();

    return prisma.agentTransitItem.create({
      data: {
        agentTransitId,
        transitNumber,
        itemType: data.itemType,
        containerId: isContainer ? data.containerId ?? null : null,
        containerName: isContainer ? data.containerName ?? null : null,
        containerNumber: isContainer ? data.containerNumber ?? null : null,
        sealNumber: isContainer ? data.sealNumber ?? null : null,
        containerType: isContainer ? data.containerType ?? null : null,
        containerSize: isContainer ? data.containerSize ?? null : null,
        truckName: isTruck ? data.truckName ?? null : null,
        frontPlateNumber: isTruck ? data.frontPlateNumber ?? null : null,
        backPlateNumber: isTruck ? data.backPlateNumber ?? null : null,
        origin: data.origin,
        destination: data.destination,
        transportMode: data.transportMode,
        transporter: data.transporter ?? null,
        transitInvoice: data.transitInvoice ?? null,
        agentNumber: data.agentNumber ?? null,
        itemDate: new Date(),
        goodsName: data.goodsName,
        goodsDescription: data.goodsDescription ?? null,
        quantity: new Prisma.Decimal(data.quantity),
        unitPrice: new Prisma.Decimal(data.unitPrice),
        totalPrice: new Prisma.Decimal(data.quantity).mul(new Prisma.Decimal(data.unitPrice)).toDecimalPlaces(2),
        currency: data.currency,
        paymentStatus: "UNPAID",
      },
      include: {
        ...itemDetailsInclude,
        agentTransit: {
          select: { id: true, agentId: true, ownerName: true },
        },
      },
    });
  },

  async findItemForLock(itemId: string) {
    return prisma.agentTransitItem.findUnique({
      where: { id: itemId },
      select: {
        id: true,
        isLocked: true,
        lockSource: true,
        paymentStatus: true,
      },
    });
  },


async updateItemLock(
  itemId: string,
  isLocked: boolean,
  actorUserId: string,
  reason: string,
) {
  return prisma.$transaction(
    async (tx) => {
      const existing = await tx.agentTransitItem.findUnique({
        where: { id: itemId },
        select: {
          id: true,
          isLocked: true,
          lockSource: true,
          paymentStatus: true,
        },
      });

      if (!existing) {
        throw new Error("AGENT_TRANSIT_ITEM_NOT_FOUND");
      }

      // A fully paid item must never be manually unlocked.
      // Keep this check inside the transaction to protect against
      // payment updates occurring between the service check and this update.
      if (
        !isLocked &&
        (
          existing.paymentStatus === "PAID" ||
          existing.lockSource === "PAYMENT_COMPLETED"
        )
      ) {
        throw new Error("AGENT_TRANSIT_ITEM_PAYMENT_LOCKED");
      }

      // No state change required. Return the existing item details.
      if (existing.isLocked === isLocked) {
        return tx.agentTransitItem.findUniqueOrThrow({
          where: { id: itemId },
          include: itemDetailsInclude,
        });
      }

      const now = new Date();

      // If a paid item somehow reaches this method unlocked,
      // restore its automatic payment lock rather than creating
      // a manual administrator lock.
      const isPaymentAutoLock =
        isLocked && existing.paymentStatus === "PAID";

      const automaticLockReason =
        "Automatically locked after full payment.";

      await tx.agentTransitItem.update({
        where: { id: itemId },
        data: isLocked
          ? {
              isLocked: true,
              lockedAt: now,
              lockedById: isPaymentAutoLock ? null : actorUserId,
              lockSource: isPaymentAutoLock
                ? "PAYMENT_COMPLETED"
                : "ADMIN",
              lockReason: isPaymentAutoLock
                ? automaticLockReason
                : reason,
            }
          : {
              isLocked: false,
              lockedAt: null,
              lockedById: null,
              lockSource: null,
              lockReason: null,
            },
      });

      // Keep a permanent audit history of manual and automatic locks.
      await tx.agentTransitItemLockEvent.create({
        data: {
          agentTransitItemId: itemId,
          actorUserId: isPaymentAutoLock ? null : actorUserId,
          action: isPaymentAutoLock
            ? "AUTO_LOCKED"
            : isLocked
              ? "LOCKED"
              : "UNLOCKED",
          reason: isPaymentAutoLock
            ? automaticLockReason
            : reason,
        },
      });

      return tx.agentTransitItem.findUniqueOrThrow({
        where: { id: itemId },
        include: itemDetailsInclude,
      });
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    },
  );
},


  async updateItem(itemId: string, changes: AgentTransitItemEditChanges) {
    return prisma.$transaction(async (tx) => {
      const item = await tx.agentTransitItem.findUnique({
        where: { id: itemId },
        include: { payments: true },
      });

      if (!item) return null;
      if (item.isLocked) throw new Error("AGENT_TRANSIT_ITEM_LOCKED");

      const totalPaid = item.payments.reduce(
        (total, payment) => total.plus(payment.amount),
        new Prisma.Decimal(0),
      );

      const nextCurrency = changes.currency ?? item.currency;
      if (item.payments.length > 0 && nextCurrency !== item.currency) {
        throw new Error("Currency cannot be changed after payments have been recorded.");
      }

      const repricing = changes.quantity !== undefined || changes.unitPrice !== undefined;
      const nextQuantity = changes.quantity !== undefined
        ? new Prisma.Decimal(changes.quantity)
        : item.quantity;
      const nextUnitPrice = changes.unitPrice !== undefined
        ? new Prisma.Decimal(changes.unitPrice)
        : item.unitPrice;

      if (repricing && (nextQuantity == null || nextUnitPrice == null)) {
        throw new Error("Both quantity and unit price are required to calculate the total item price.");
      }

      const nextTotalPrice = repricing
        ? nextQuantity!.mul(nextUnitPrice!).toDecimalPlaces(2)
        : item.totalPrice;

      if (nextTotalPrice.lessThan(totalPaid)) {
        throw new Error("The calculated item price cannot be less than the amount already paid.");
      }

      const hasRegularPayment = item.payments.some(
        (payment) => payment.paymentType === "REGULAR",
      );
      const paymentStatus = totalPaid.greaterThanOrEqualTo(nextTotalPrice)
        ? "PAID"
        : totalPaid.equals(0)
          ? "UNPAID"
          : hasRegularPayment
            ? "PARTIALLY_PAID"
            : "ADVANCE";

      const { quantity, unitPrice, currency, ...otherChanges } = changes;
      const shouldAutoLock = paymentStatus === "PAID";
      const now = new Date();

      await tx.agentTransitItem.update({
        where: { id: itemId },
        data: {
          ...otherChanges,
          ...(quantity !== undefined ? { quantity: new Prisma.Decimal(quantity) } : {}),
          ...(unitPrice !== undefined ? { unitPrice: new Prisma.Decimal(unitPrice) } : {}),
          ...(repricing ? { totalPrice: nextTotalPrice } : {}),
          ...(currency !== undefined ? { currency: nextCurrency } : {}),
          paymentStatus,
          ...(shouldAutoLock
            ? {
                isLocked: true,
                lockedAt: now,
                lockedById: null,
                lockSource: "PAYMENT_COMPLETED",
                lockReason: "Automatically locked after full payment.",
              }
            : {}),
        },
      });

      if (shouldAutoLock) {
        await tx.agentTransitItemLockEvent.create({
          data: {
            agentTransitItemId: itemId,
            actorUserId: null,
            action: "AUTO_LOCKED",
            reason: "Item remains fully paid after an administrator update.",
          },
        });
      }

      return tx.agentTransitItem.findUniqueOrThrow({
        where: { id: itemId },
        include: itemDetailsInclude,
      });
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  },

  async deleteItem(itemId: string, scope: { agentId?: string }) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.agentTransitItem.findFirst({
        where: {
          id: itemId,
          ...(scope.agentId ? { agentTransit: { is: { agentId: scope.agentId } } } : {}),
        },
        select: { id: true, isLocked: true },
      });
      if (!existing) return null;
      if (existing.isLocked) throw new Error("AGENT_TRANSIT_ITEM_LOCKED");

      // Database cascades remove payment history, edit requests and document rows.
      return tx.agentTransitItem.delete({ where: { id: itemId } });
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  },

  async createEditRequest(data: {
    itemId: string;
    requestedById: string;
    requestedChanges: Prisma.InputJsonValue;
    reason: string;
  }) {
    return prisma.agentTransitItemEditRequest.create({
      data: {
        agentTransitItemId: data.itemId,
        requestedById: data.requestedById,
        requestedChanges: data.requestedChanges,
        reason: data.reason,
      },
      include: {
        requestedBy: { select: { id: true, name: true, email: true } },
        agentTransitItem: { select: { id: true, transitNumber: true, totalPrice: true } },
      },
    });
  },

  async findEditRequest(requestId: string) {
    return prisma.agentTransitItemEditRequest.findUnique({
      where: { id: requestId },
      include: {
        requestedBy: { select: { id: true, name: true, email: true } },
        reviewedBy: { select: { id: true, name: true, email: true } },
        agentTransitItem: {
          include: {
            payments: true,
            agentTransit: { select: { id: true, agentId: true, ownerName: true } },
          },
        },
      },
    });
  },

  async reviewEditRequest(data: {
    requestId: string;
    reviewerId: string;
    decision: "APPROVED" | "REJECTED";
    reviewerNote?: string | null;
    changes?: AgentTransitItemEditChanges;
  }) {
    return prisma.$transaction(async (tx) => {
      const request = await tx.agentTransitItemEditRequest.findUnique({
        where: { id: data.requestId },
        include: {
          agentTransitItem: { include: { payments: true } },
        },
      });

      if (!request) throw new Error("EDIT_REQUEST_NOT_FOUND");
      if (request.status !== "PENDING") throw new Error("EDIT_REQUEST_ALREADY_REVIEWED");

      if (data.decision === "APPROVED") {
        if (!data.changes) throw new Error("EDIT_REQUEST_CHANGES_MISSING");

        const item = request.agentTransitItem;
        if (item.isLocked) throw new Error("AGENT_TRANSIT_ITEM_LOCKED");

        const totalPaid = item.payments.reduce(
          (total, payment) => total.plus(payment.amount),
          new Prisma.Decimal(0),
        );

        if (
          data.changes.currency !== undefined &&
          item.payments.length > 0 &&
          data.changes.currency !== item.currency
        ) {
          throw new Error("Currency cannot be changed after payments have been recorded.");
        }

        const repricing = data.changes.quantity !== undefined || data.changes.unitPrice !== undefined;
        const nextQuantity = data.changes.quantity !== undefined
          ? new Prisma.Decimal(data.changes.quantity)
          : item.quantity;
        const nextUnitPrice = data.changes.unitPrice !== undefined
          ? new Prisma.Decimal(data.changes.unitPrice)
          : item.unitPrice;

        if (repricing && (nextQuantity == null || nextUnitPrice == null)) {
          throw new Error("Both quantity and unit price are required to calculate the total item price.");
        }

        const nextTotalPrice = repricing
          ? nextQuantity!.mul(nextUnitPrice!).toDecimalPlaces(2)
          : item.totalPrice;

        if (nextTotalPrice.lessThan(totalPaid)) {
          throw new Error("The calculated item price cannot be less than the amount already paid.");
        }

        const hasRegularPayment = item.payments.some(
          (payment) => payment.paymentType === "REGULAR",
        );
        const nextPaymentStatus = totalPaid.greaterThanOrEqualTo(nextTotalPrice)
          ? "PAID"
          : totalPaid.equals(0)
            ? "UNPAID"
            : hasRegularPayment
              ? "PARTIALLY_PAID"
              : "ADVANCE";

        const { quantity, unitPrice, currency, ...otherChanges } = data.changes;
        const shouldAutoLock = nextPaymentStatus === "PAID";
        const now = new Date();

        await tx.agentTransitItem.update({
          where: { id: item.id },
          data: {
            ...otherChanges,
            ...(quantity !== undefined ? { quantity: new Prisma.Decimal(quantity) } : {}),
            ...(unitPrice !== undefined ? { unitPrice: new Prisma.Decimal(unitPrice) } : {}),
            ...(repricing ? { totalPrice: nextTotalPrice } : {}),
            ...(currency !== undefined ? { currency } : {}),
            paymentStatus: nextPaymentStatus,
            ...(shouldAutoLock
              ? {
                  isLocked: true,
                  lockedAt: now,
                  lockedById: null,
                  lockSource: "PAYMENT_COMPLETED",
                  lockReason: "Automatically locked after full payment.",
                }
              : {}),
          },
        });

        if (shouldAutoLock) {
          await tx.agentTransitItemLockEvent.create({
            data: {
              agentTransitItemId: item.id,
              actorUserId: null,
              action: "AUTO_LOCKED",
              reason: "Item fully paid after an approved edit request.",
            },
          });
        }
      }

      return tx.agentTransitItemEditRequest.update({
        where: { id: data.requestId },
        data: {
          status: data.decision,
          reviewerNote: data.reviewerNote ?? null,
          reviewedById: data.reviewerId,
          reviewedAt: new Date(),
        },
        include: {
          requestedBy: { select: { id: true, name: true, email: true } },
          reviewedBy: { select: { id: true, name: true, email: true } },
          agentTransitItem: { select: { id: true, transitNumber: true, totalPrice: true, paymentStatus: true } },
        },
      });
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  },
};
