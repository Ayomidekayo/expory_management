
import { Prisma } from "../generated";
import { prisma } from "../config/prisma";

const paymentInclude = {
  recordedBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
};

const itemWithPaymentsInclude = {
  payments: {
    include: paymentInclude,
    orderBy: {
      paymentDate: Prisma.SortOrder.desc,
    },
  },

  agentTransit: {
    select: {
      id: true,
      agentId: true,
      ownerName: true,
    },
  },

  lockedBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },

  lockEvents: {
    orderBy: {
      createdAt: Prisma.SortOrder.desc,
    },
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  },
} satisfies Prisma.AgentTransitItemInclude;

export const agentTransitPaymentRepository = {
  async findItemWithPayments(
    itemId: string,
    agentId?: string,
  ) {
    return prisma.agentTransitItem.findFirst({
      where: {
        id: itemId,
        ...(agentId
          ? {
              agentTransit: {
                is: {
                  agentId,
                },
              },
            }
          : {}),
      },
      include: itemWithPaymentsInclude,
    });
  },

  async createPayment(data: {
    itemId: string;
    recordedById: string;
    amount: Prisma.Decimal;
    paymentType: "ADVANCE" | "REGULAR";
    paymentDate: Date;
    paymentMethod?: string;
    reference?: string;
    description?: string;
    notes?: string;
  }) {
    if (data.amount.lessThanOrEqualTo(0)) {
      throw new Error("PAYMENT_AMOUNT_MUST_BE_POSITIVE");
    }

    return prisma.$transaction(
      async (tx) => {
        const item = await tx.agentTransitItem.findUnique({
          where: {
            id: data.itemId,
          },
          include: {
            payments: true,
          },
        });

        if (!item) {
          throw new Error("AGENT_TRANSIT_ITEM_NOT_FOUND");
        }

        // A manually locked item cannot receive a payment.
        // Fully paid items are also automatically locked.
        if (item.isLocked) {
          throw new Error("AGENT_TRANSIT_ITEM_LOCKED");
        }

        if (item.totalPrice.lessThanOrEqualTo(0)) {
          throw new Error("INVALID_AGENT_TRANSIT_ITEM_PRICE");
        }

        // Calculate the amount already paid.
        const totalPaid = item.payments.reduce(
          (total, payment) => total.plus(payment.amount),
          new Prisma.Decimal(0),
        );

        const outstanding = item.totalPrice.minus(totalPaid);

        if (outstanding.lessThanOrEqualTo(0)) {
          throw new Error("AGENT_TRANSIT_ITEM_ALREADY_PAID");
        }

        if (data.amount.greaterThan(outstanding)) {
          throw new Error(
            `PAYMENT_EXCEEDS_OUTSTANDING_BALANCE:${outstanding.toString()}`,
          );
        }

        const newTotalPaid = totalPaid.plus(data.amount);

        const isFullyPaid = newTotalPaid.greaterThanOrEqualTo(
          item.totalPrice,
        );

        const hasRegularPayment =
          item.payments.some(
            (payment) => payment.paymentType === "REGULAR",
          ) || data.paymentType === "REGULAR";

        const paymentStatus = isFullyPaid
          ? "PAID"
          : hasRegularPayment
            ? "PARTIALLY_PAID"
            : "ADVANCE";

        // Record payment.
        await tx.agentTransitPayment.create({
          data: {
            agentTransitItemId: data.itemId,
            recordedById: data.recordedById,
            amount: data.amount,
            paymentType: data.paymentType,
            paymentDate: data.paymentDate,

            ...(data.paymentMethod !== undefined && {
              paymentMethod: data.paymentMethod,
            }),

            ...(data.reference !== undefined && {
              reference: data.reference,
            }),

            ...(data.description !== undefined && {
              description: data.description,
            }),

            ...(data.notes !== undefined && {
              notes: data.notes,
            }),
          },
        });

        const now = new Date();

        // Update payment status and automatically lock fully paid items.
        await tx.agentTransitItem.update({
          where: {
            id: data.itemId,
          },
          data: {
            paymentStatus,

            ...(isFullyPaid
              ? {
                  isLocked: true,
                  lockedAt: now,
                  lockedById: null,
                  lockSource: "PAYMENT_COMPLETED",
                  lockReason:
                    "Automatically locked after full payment.",
                }
              : {}),
          },
        });

        // Record automatic lock event.
        if (isFullyPaid) {
          await tx.agentTransitItemLockEvent.create({
            data: {
              agentTransitItemId: data.itemId,
              actorUserId: null,
              action: "AUTO_LOCKED",
              reason:
                "Item fully paid; the system locked it automatically.",
            },
          });
        }

        // Return the updated item with its payment history.
        return tx.agentTransitItem.findUniqueOrThrow({
          where: {
            id: data.itemId,
          },
          include: itemWithPaymentsInclude,
        });
      },
      {
        isolationLevel:
          Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  },
};
