import { Prisma } from "../generated";
import { agentTransitRepository } from "../Repository/agent-transit.repository";
import { ApiError } from "../utils/ApiError";
import type { AgentTransitQuery } from "../validations/agent-transit-query.validation";
import type { AgentTransitActor } from "../types/agent-transit.types";
import { agentTransitItemEditChangesSchema } from "../validations/agent-transit.validation";
import type {
  AgentTransitItemEditChanges,
  CreateAgentTransitDto,
  CreateAgentTransitItemDto,
  CreateAgentTransitItemEditRequestDto,
  ReviewAgentTransitItemEditRequestDto,
  UpdateAgentTransitDto,
} from "../validations/agent-transit.validation";

const isAdmin = (actor: AgentTransitActor) => actor.role === "ADMIN";
const isAgent = (actor: AgentTransitActor) => actor.role === "AGENT";
const hasPermission = (actor: AgentTransitActor, permission: string) =>
  isAdmin(actor) || actor.permissions.includes(permission);

const scopeFor = (actor: AgentTransitActor) => {
  if (isAgent(actor) && actor.permissions.includes("VIEW_AGENT_TRANSITS")) {
    return { agentId: actor.id };
  }
  if (isAgent(actor)) {
    throw new ApiError(403, "You are not permitted to view your agent transit records.");
  }
  if (hasPermission(actor, "VIEW_ALL_AGENT_TRANSITS")) return {};
  throw new ApiError(403, "You are not permitted to view all agent transit records.");
};



const requireItemLockPermission = (actor: AgentTransitActor) => {
  if (
    isAgent(actor) ||
    !hasPermission(actor, "MANAGE_AGENT_TRANSIT_ITEM_LOCKS")
  ) {
    throw new ApiError(
      403,
      "You are not permitted to lock or unlock Agent Transit items.",
    );
  }
};

const handleItemLockError = (error: unknown): never => {
  const message = error instanceof Error ? error.message : "";

  if (message === "AGENT_TRANSIT_ITEM_NOT_FOUND") {
    throw new ApiError(404, "Agent Transit item not found.");
  }

  if (message === "AGENT_TRANSIT_ITEM_PAYMENT_LOCKED") {
    throw new ApiError(
      409,
      "This item is fully paid and cannot be manually unlocked.",
    );
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2034"
  ) {
    throw new ApiError(
      409,
      "This item was updated by another process. Please try again.",
    );
  }

  throw error;
};

class AgentTransitService {
  async create(data: CreateAgentTransitDto, actor: AgentTransitActor) {
    if (!hasPermission(actor, "CREATE_AGENT_TRANSIT")) {
      throw new ApiError(403, "You are not permitted to create agent transit records.");
    }

    let ownerAgentId = actor.id;

    if (!isAgent(actor)) {
      if (!data.agentId) {
        throw new ApiError(400, "Select the agent who owns this transit record.");
      }
      const agent = await agentTransitRepository.findAgent(data.agentId);
      if (!agent) throw new ApiError(404, "Active agent account not found.");
      ownerAgentId = agent.id;
    }


    return agentTransitRepository.create(data, ownerAgentId);
  }

  async findAll(query: AgentTransitQuery, actor: AgentTransitActor) {
    const scope = scopeFor(actor);
    // An agent-supplied agentId filter is deliberately ignored; ownership always comes from auth.
    return agentTransitRepository.findAll(query, scope);
  }

  async findById(id: string, actor: AgentTransitActor) {
    if (!id || id === "new" || id === "create") {
      throw new ApiError(400, "Invalid agent transit ID.");
    }

    const transit = await agentTransitRepository.findById(id, scopeFor(actor));
    if (!transit) throw new ApiError(404, "Agent transit record not found.");
    return transit;
  }

  async update(id: string, data: UpdateAgentTransitDto, actor: AgentTransitActor) {
    const scope = scopeFor(actor);
    const existing = await agentTransitRepository.findById(id, scope);
    if (!existing) throw new ApiError(404, "Agent transit record not found.");

    if (isAgent(actor)) {
      throw new ApiError(403, "Agents cannot modify a submitted transit record.");
    }
    if (!hasPermission(actor, "EDIT_AGENT_TRANSIT")) {
      throw new ApiError(403, "You are not permitted to update this transit record.");
    }


    const updated = await agentTransitRepository.update(id, data, scope);
    if (!updated) throw new ApiError(404, "Agent transit record not found.");
    return updated;
  }

  async delete(id: string, actor: AgentTransitActor) {
    if (!isAdmin(actor)) {
      throw new ApiError(403, "Only an administrator can delete an agent transit record.");
    }

    const deleted = await agentTransitRepository.delete(id, {});
    if (!deleted) throw new ApiError(404, "Agent transit record not found.");
    return deleted;
  }

  async addItem(agentTransitId: string, data: CreateAgentTransitItemDto, actor: AgentTransitActor) {
    const scope = isAgent(actor) ? { agentId: actor.id } : scopeFor(actor);
    const parent = await agentTransitRepository.findById(agentTransitId, scope);
    if (!parent) throw new ApiError(404, "Agent transit record not found.");

    if (!hasPermission(actor, "CREATE_AGENT_TRANSIT_ITEM")) {
      throw new ApiError(403, "You are not permitted to add items to this transit record.");
    }

    if (data.containerId) {
      if (data.itemType !== "CONTAINER") {
        throw new ApiError(400, "A truck item cannot reference a container.");
      }

      const container = await agentTransitRepository.findContainer(data.containerId);
      if (!container) throw new ApiError(404, "Selected container not found.");
    }

    try {
      return await agentTransitRepository.createItem(agentTransitId, data);
    } catch (error) {
      const prismaCode =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code: unknown }).code)
          : undefined;
      if (prismaCode === "P2002") {
        throw new ApiError(409, "This transit number has already been used.");
      }
      if (prismaCode === "P2003") {
        throw new ApiError(400, "The selected container does not exist.");
      }
      throw error;
    }
  }

  async updateItem(
    itemId: string,
    changes: AgentTransitItemEditChanges,
    actor: AgentTransitActor,
  ) {
    // Submitted items are editable only by an administrator, never by an agent
    // or ordinary staff permissions.
    if (!isAdmin(actor)) {
      throw new ApiError(403, "Only an administrator can edit a submitted agent transit item.");
    }

    const item = await agentTransitRepository.findItem(itemId, {});
    if (!item) throw new ApiError(404, "Agent transit item not found.");
    if (item.isLocked) {
      throw new ApiError(409, "Unlock this item before editing it.");
    }

    this.validateItemChanges(item, changes);

    if (changes.containerId) {
      const container = await agentTransitRepository.findContainer(changes.containerId);
      if (!container) throw new ApiError(404, "Selected container not found.");
    }

    try {
      const updated = await agentTransitRepository.updateItem(itemId, changes);
      if (!updated) throw new ApiError(404, "Agent transit item not found.");
      return updated;
    } catch (error) {
      if (error instanceof Error && error.message === "AGENT_TRANSIT_ITEM_LOCKED") {
        throw new ApiError(409, "Unlock this item before editing it.");
      }
      if (error instanceof Error) throw new ApiError(400, error.message);
      throw new ApiError(500, "Unable to update agent transit item.");
    }
  }

  private validateItemChanges(
    currentItem: { itemType: string; frontPlateNumber: string | null; backPlateNumber: string | null; containerId: string | null; containerNumber: string | null },
    changes: AgentTransitItemEditChanges,
  ) {
    if (currentItem.itemType === "CONTAINER") {
      if (changes.truckName !== undefined || changes.frontPlateNumber !== undefined || changes.backPlateNumber !== undefined) {
        throw new ApiError(400, "Truck fields cannot be applied to a container item.");
      }
      const nextContainerId = changes.containerId !== undefined ? changes.containerId : currentItem.containerId;
      const nextContainerNumber = changes.containerNumber !== undefined ? changes.containerNumber : currentItem.containerNumber;
      if (!nextContainerId && !nextContainerNumber) {
        throw new ApiError(400, "A container item must retain a container ID or container number.");
      }
    } else {
      if (
        changes.containerId !== undefined || changes.containerName !== undefined ||
        changes.containerNumber !== undefined || changes.sealNumber !== undefined ||
        changes.containerType !== undefined || changes.containerSize !== undefined
      ) {
        throw new ApiError(400, "Container fields cannot be applied to a truck item.");
      }
      const nextFrontPlate = changes.frontPlateNumber !== undefined ? changes.frontPlateNumber : currentItem.frontPlateNumber;
      const nextBackPlate = changes.backPlateNumber !== undefined ? changes.backPlateNumber : currentItem.backPlateNumber;
      if (!nextFrontPlate?.trim() || !nextBackPlate?.trim()) {
        throw new ApiError(400, "A truck item must retain both front and back plate numbers.");
      }
    }
  }

  async deleteItem(itemId: string, actor: AgentTransitActor) {
    if (!isAdmin(actor)) {
      throw new ApiError(403, "Only an administrator can delete a submitted agent transit item.");
    }

    const item = await agentTransitRepository.findItem(itemId, {});
    if (!item) throw new ApiError(404, "Agent transit item not found.");
    if (item.isLocked) {
      throw new ApiError(409, "Unlock this item before deleting it.");
    }

    // Database cascades remove payment history and associated document/edit-request rows.
    try {
      const deleted = await agentTransitRepository.deleteItem(itemId, {});
      if (!deleted) throw new ApiError(404, "Agent transit item not found.");
      return deleted;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof Error && error.message === "AGENT_TRANSIT_ITEM_LOCKED") {
        throw new ApiError(409, "Unlock this item before deleting it.");
      }
      throw new ApiError(500, "Unable to delete agent transit item.");
    }
  }


async lockItem(
  itemId: string,
  reason: string,
  actor: AgentTransitActor,
) {
  requireItemLockPermission(actor);

  if (!itemId.trim()) {
    throw new ApiError(400, "Agent Transit item ID is required.");
  }

  const lockReason = reason.trim();

  if (!lockReason) {
    throw new ApiError(400, "A reason is required to lock this item.");
  }

  const item = await agentTransitRepository.findItemForLock(itemId);

  if (!item) {
    throw new ApiError(404, "Agent Transit item not found.");
  }

  try {
    return await agentTransitRepository.updateItemLock(
      itemId,
      true,
      actor.id,
      lockReason,
    );
  } catch (error) {
    handleItemLockError(error);
  }
}

async unlockItem(
  itemId: string,
  reason: string,
  actor: AgentTransitActor,
) {
  requireItemLockPermission(actor);

  if (!itemId.trim()) {
    throw new ApiError(400, "Agent Transit item ID is required.");
  }

  const unlockReason = reason.trim();

  if (!unlockReason) {
    throw new ApiError(400, "A reason is required to unlock this item.");
  }

  const item = await agentTransitRepository.findItemForLock(itemId);

  if (!item) {
    throw new ApiError(404, "Agent Transit item not found.");
  }

  // Never allow an administrator or staff member to manually
  // unlock an item whose payment has been completed.
  if (
    item.paymentStatus === "PAID" ||
    item.lockSource === "PAYMENT_COMPLETED"
  ) {
    throw new ApiError(
      409,
      "This item is fully paid and cannot be manually unlocked.",
    );
  }

  try {
    return await agentTransitRepository.updateItemLock(
      itemId,
      false,
      actor.id,
      unlockReason,
    );
  } catch (error) {
    handleItemLockError(error);
  }
}


  // async lockItem(itemId: string, reason: string, actor: AgentTransitActor) {
  //   if (!isAdmin(actor)) {
  //     throw new ApiError(403, "Only an administrator can lock agent transit items.");
  //   }
  //   const item = await agentTransitRepository.findItemForLock(itemId);
  //   if (!item) throw new ApiError(404, "Agent transit item not found.");
  //   return agentTransitRepository.updateItemLock(itemId, true, actor.id, reason);
  // }

  // async unlockItem(itemId: string, reason: string, actor: AgentTransitActor) {
  //   if (!isAdmin(actor)) {
  //     throw new ApiError(403, "Only an administrator can unlock agent transit items.");
  //   }
  //   const item = await agentTransitRepository.findItemForLock(itemId);
  //   if (!item) throw new ApiError(404, "Agent transit item not found.");
  //   return agentTransitRepository.updateItemLock(itemId, false, actor.id, reason);
  // }

  async requestItemEdit(
    itemId: string,
    data: CreateAgentTransitItemEditRequestDto,
    actor: AgentTransitActor,
  ) {
    if (!isAgent(actor) || !actor.permissions.includes("REQUEST_AGENT_TRANSIT_ITEM_EDIT")) {
      throw new ApiError(403, "Only the owning agent can request changes to a submitted item.");
    }

    const scope = { agentId: actor.id };
    const item = await agentTransitRepository.findItem(itemId, scope);
    if (!item) throw new ApiError(404, "Agent transit item not found.");

    try {
      return await agentTransitRepository.createEditRequest({
        itemId,
        requestedById: actor.id,
        requestedChanges: data.requestedChanges as Prisma.InputJsonValue,
        reason: data.reason,
      });
    } catch (error) {
      throw new ApiError(400, error instanceof Error ? error.message : "Unable to create edit request.");
    }
  }

  async reviewItemEditRequest(
    requestId: string,
    data: ReviewAgentTransitItemEditRequestDto,
    actor: AgentTransitActor,
  ) {
    if (!isAdmin(actor)) {
      throw new ApiError(403, "Only an administrator can approve or reject item edit requests.");
    }

    const request = await agentTransitRepository.findEditRequest(requestId);
    if (!request) throw new ApiError(404, "Item edit request not found.");
    if (request.status !== "PENDING") {
      throw new ApiError(409, "This edit request has already been reviewed.");
    }

    let changes: AgentTransitItemEditChanges | undefined;
    if (data.decision === "APPROVED") {
      changes = request.requestedChanges as AgentTransitItemEditChanges;
      // Re-validate stored JSON before applying it; do not trust persisted client JSON blindly.
      const parsed = agentTransitItemEditChangesSchema.safeParse(changes);
      if (!parsed.success) throw new ApiError(400, "The stored edit request contains invalid changes.");
      changes = parsed.data;

      const currentItem = request.agentTransitItem;
      if (currentItem.isLocked) {
        throw new ApiError(409, "Unlock this item before approving an edit request.");
      }
      this.validateItemChanges(currentItem, changes);

      if (changes.containerId) {
        const container = await agentTransitRepository.findContainer(changes.containerId);
        if (!container) throw new ApiError(404, "Selected container not found.");
      }
    }

    try {
      return await agentTransitRepository.reviewEditRequest({
        requestId,
        reviewerId: actor.id,
        decision: data.decision,
        reviewerNote: data.reviewerNote,
        changes,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "EDIT_REQUEST_NOT_FOUND") throw new ApiError(404, "Item edit request not found.");
        if (error.message === "EDIT_REQUEST_ALREADY_REVIEWED") throw new ApiError(409, "This edit request has already been reviewed.");
        if (error.message === "EDIT_REQUEST_CHANGES_MISSING") throw new ApiError(400, "Requested changes are missing.");
        if (error.message === "AGENT_TRANSIT_ITEM_LOCKED") throw new ApiError(409, "Unlock this item before approving an edit request.");
        throw new ApiError(400, error.message);
      }
      throw new ApiError(500, "Unable to review item edit request.");
    }
  }
}

export default new AgentTransitService();
