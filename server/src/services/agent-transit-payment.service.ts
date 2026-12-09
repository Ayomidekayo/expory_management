import { Prisma } from "../generated";
import { ApiError } from "../utils/ApiError";
import { agentTransitPaymentRepository } from "../Repository/agent-transit-payment.repository";
import type { CreateAgentTransitPaymentDto } from "../validations/agent-transit-payment.validation";
import type { AgentTransitActor } from "../types/agent-transit.types";

export const agentTransitPaymentService = {
  async findPayments(itemId: string, actor: AgentTransitActor) {
    const agentId = actor.role === "AGENT" ? actor.id : undefined;
    const item = await agentTransitPaymentRepository.findItemWithPayments(itemId, agentId);
    if (!item) throw new ApiError(404, "Agent transit item not found.");

    const totalPaid = item.payments.reduce(
      (total, payment) => total.plus(payment.amount),
      new Prisma.Decimal(0),
    );

    return {
      payments: item.payments,
      summary: {
        totalPrice: item.totalPrice,
        totalPaid,
        balance: item.totalPrice.minus(totalPaid),
        paymentStatus: item.paymentStatus,
        currency: item.currency,
      },
    };
  },

  async createPayment(
    itemId: string,
    payload: CreateAgentTransitPaymentDto,
    actor: AgentTransitActor,
  ) {
    if (
      actor.role === "AGENT" ||
      (actor.role !== "ADMIN" && !actor.permissions.includes("MANAGE_AGENT_TRANSIT_PAYMENTS"))
    ) {
      throw new ApiError(403, "You are not permitted to record agent transit payments.");
    }

    if (!actor.id) throw new ApiError(401, "Authenticated recorder is required.");

    const paymentDate = payload.paymentDate ? new Date(payload.paymentDate) : new Date();
    if (Number.isNaN(paymentDate.getTime())) {
      throw new ApiError(400, "Invalid payment date.");
    }

    try {
      const item = await agentTransitPaymentRepository.createPayment({
        itemId,
        recordedById: actor.id,
        amount: new Prisma.Decimal(payload.amount),
        paymentType: payload.paymentType,
        paymentDate,
        paymentMethod: payload.paymentMethod,
        reference: payload.reference,
        description: payload.description,
        notes: payload.notes,
      });

      const totalPaid = item.payments.reduce(
        (total, payment) => total.plus(payment.amount),
        new Prisma.Decimal(0),
      );

      return {
        item,
        summary: {
          totalPrice: item.totalPrice,
          totalPaid,
          balance: item.totalPrice.minus(totalPaid),
          paymentStatus: item.paymentStatus,
          currency: item.currency,
        },
      };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof Error && error.message.includes("locked")) {
        throw new ApiError(409, error.message);
      }
      if (error instanceof Error) throw new ApiError(400, error.message);
      throw new ApiError(500, "Unable to record agent transit payment.");
    }
  },
};
