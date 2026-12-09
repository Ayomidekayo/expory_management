import { terminalLoadingRepository } from "../Repository/terminal-loading.repository";
import { ApiError } from "../utils/ApiError";
import type { TerminalLoadingQuery, OptionQuery } from "../validations/terminal-loading-query.validation";
import type {
  CreateTerminalLoadingDto,
  CreateTerminalLoadingItemDto,
  UpdateTerminalLoadingDto,
  UpdateTerminalLoadingItemDto,
  UpdateTerminalLoadingItemStatusDto,
} from "../validations/terminal-loading.validation";

const getPrismaCode = (error: unknown): string | undefined => {
  if (typeof error !== "object" || error === null || !("code" in error)) return undefined;
  return String((error as { code: unknown }).code);
};

const calculateTotalFeet = (containers: Array<{ size: "FT20" | "FT40" }>) =>
  containers.reduce((total, container) => total + (container.size === "FT20" ? 20 : 40), 0);

class TerminalLoadingService {
  async shipmentOptions(query: OptionQuery) {
    return terminalLoadingRepository.findShipmentOptions(query);
  }

  async clientOptions(query: OptionQuery) {
    return terminalLoadingRepository.findClientOptions(query);
  }

  async create(data: CreateTerminalLoadingDto, actorId: string) {
    let clientName = data.clientName?.trim() ?? "";
    if (data.clientId) {
      const client = await terminalLoadingRepository.findClient(data.clientId);
      if (!client) throw new ApiError(404, "Selected client was not found.");
      clientName = client.companyName;
    }
    return terminalLoadingRepository.create({ ...data, clientName, createdById: actorId });
  }

  async findAll(query: TerminalLoadingQuery) {
    return terminalLoadingRepository.findAll(query);
  }

  async findById(id: string) {
    if (!id || id === "new" || id === "create") throw new ApiError(400, "Invalid terminal loading ID.");
    const record = await terminalLoadingRepository.findById(id);
    if (!record) throw new ApiError(404, "Terminal loading record not found.");
    return record;
  }

  async update(id: string, data: UpdateTerminalLoadingDto) {
    const existing = await this.findById(id);
    if (existing.isClosed) throw new ApiError(409, "Reopen this terminal loading record before editing it.");

    let clientName = data.clientName;
    if (data.clientId) {
      const client = await terminalLoadingRepository.findClient(data.clientId);
      if (!client) throw new ApiError(404, "Selected client was not found.");
      clientName = client.companyName;
    } else if (data.clientId === null) {
      if (!data.clientName?.trim()) throw new ApiError(400, "Enter a client name when removing the linked client.");
      clientName = data.clientName.trim();
    } else if (clientName !== undefined) {
      if (!clientName?.trim()) throw new ApiError(400, "Client name cannot be empty.");
      clientName = clientName.trim();
    }

    return terminalLoadingRepository.update(id, { ...data, ...(clientName !== undefined ? { clientName } : {}) });
  }

  async close(id: string, actorId: string) {
    const existing = await this.findById(id);
    if (existing.isClosed) return existing;
    return terminalLoadingRepository.close(id, actorId);
  }

  async reopen(id: string) {
    const existing = await this.findById(id);
    if (!existing.isClosed) return existing;
    return terminalLoadingRepository.reopen(id);
  }

  async delete(id: string) {
    const existing = await this.findById(id);
    const hasDocuments =
      existing.documents.length > 0 ||
      existing.items.some((item) => item.documents.length > 0);
    if (hasDocuments) {
      throw new ApiError(409, "Delete the attached documents through the Documents module before deleting this loading record.");
    }
    try {
      return await terminalLoadingRepository.delete(id);
    } catch (error) {
      if (getPrismaCode(error) === "P2003") {
        throw new ApiError(409, "This terminal loading record has related records and cannot be deleted.");
      }
      throw error;
    }
  }

  private async normalizeContainers(
    input: CreateTerminalLoadingItemDto["containers"],
    shipmentId: string | null,
  ) {
    const normalized: Array<{ containerId?: string | null; containerNumber?: string | null; size: "FT20" | "FT40" }> = [];

    for (const entry of input) {
      if (entry.containerId) {
        const container = await terminalLoadingRepository.findContainer(entry.containerId);
        if (!container) throw new ApiError(404, `Container ${entry.containerId} was not found.`);
        if (shipmentId && container.shipmentId !== shipmentId) {
          throw new ApiError(400, `Container ${container.containerNumber} does not belong to the selected shipment.`);
        }

        let size: "FT20" | "FT40";
        if (container.containerSize === "FT20") size = "FT20";
        else if (container.containerSize === "FT40" || container.containerSize === "FT40_HC") size = "FT40";
        else throw new ApiError(400, `Container ${container.containerNumber} has an unsupported size for terminal loading.`);

        normalized.push({
          containerId: container.id,
          containerNumber: entry.containerNumber?.trim() || container.containerNumber,
          size,
        });
      } else {
        if (!entry.size) throw new ApiError(400, "A size is required for a manually entered container.");
        normalized.push({
          containerNumber: entry.containerNumber?.trim() || null,
          size: entry.size,
        });
      }
    }

    const totalFeet = calculateTotalFeet(normalized);
    if (totalFeet > 80) {
      throw new ApiError(400, `This truck cannot carry ${totalFeet} feet. The maximum is 80 feet.`);
    }

    return normalized;
  }

  async addItem(terminalLoadingId: string, data: CreateTerminalLoadingItemDto) {
    const parent = await this.findById(terminalLoadingId);
    if (parent.isClosed) throw new ApiError(409, "This terminal loading record is closed. Reopen it before adding another truck.");

    let shipmentId: string | null = data.shipmentId ?? null;
    let shipmentNumber = data.shipmentNumber?.trim() ?? "";

    if (shipmentId) {
      const shipment = await terminalLoadingRepository.findShipment(shipmentId);
      if (!shipment) throw new ApiError(404, "Selected shipment was not found.");
      shipmentNumber = shipment.shipmentNumber;
    }

    const containers = await this.normalizeContainers(data.containers, shipmentId);

    try {
      return await terminalLoadingRepository.createItem(terminalLoadingId, {
        ...data,
        shipmentId,
        shipmentNumber,
        containers,
      });
    } catch (error) {
      if (error instanceof Error && error.message === "TERMINAL_LOADING_CLOSED") {
        throw new ApiError(409, "This terminal loading record is closed. Reopen it before adding another truck.");
      }
      if (error instanceof Error && error.message === "TERMINAL_LOADING_NOT_FOUND") {
        throw new ApiError(404, "Terminal loading record not found.");
      }
      throw error;
    }
  }

  async updateItem(itemId: string, data: UpdateTerminalLoadingItemDto) {
    const existing = await terminalLoadingRepository.findItemById(itemId);
    if (!existing) throw new ApiError(404, "Terminal loading truck item not found.");

    let shipmentId: string | null | undefined = data.shipmentId;
    let shipmentNumber = data.shipmentNumber?.trim();

    if (data.shipmentId) {
      const shipment = await terminalLoadingRepository.findShipment(data.shipmentId);
      if (!shipment) throw new ApiError(404, "Selected shipment was not found.");
      shipmentId = shipment.id;
      shipmentNumber = shipment.shipmentNumber;
    } else if (data.shipmentId === null) {
      shipmentId = null;
      if (!shipmentNumber) throw new ApiError(400, "Enter the manual shipment number.");
    } else if (data.shipmentNumber !== undefined) {
      // Supplying a manual number without a shipment ID means unlink the prior
      // database shipment and keep the manually entered number as the snapshot.
      shipmentId = null;
    }

    const effectiveShipmentId = shipmentId === undefined ? existing.shipmentId : shipmentId;
    if (data.containers === undefined && shipmentId !== undefined) {
      // Changing the shipment must not leave existing linked containers tied
      // to a different shipment.
      await this.normalizeContainers(
        existing.containers.map((container) => ({
          containerId: container.containerId,
          containerNumber: container.containerNumber,
          size: container.size,
        })),
        effectiveShipmentId,
      );
    }

    const containers = data.containers
      ? await this.normalizeContainers(data.containers, effectiveShipmentId)
      : undefined;

    // Keep the ordinary editable fields separate from the shipment and
    // container fields, which have already been normalized above.
    const updateData: Omit<
      UpdateTerminalLoadingItemDto,
      "shipmentId" | "shipmentNumber" | "containers"
    > = {
      ...(data.frontPlateNumber !== undefined
        ? { frontPlateNumber: data.frontPlateNumber }
        : {}),
      ...(data.backPlateNumber !== undefined
        ? { backPlateNumber: data.backPlateNumber }
        : {}),
      ...(data.remarks !== undefined ? { remarks: data.remarks } : {}),
    };

    return terminalLoadingRepository.updateItem(itemId, {
      ...updateData,
      ...(shipmentId !== undefined ? { shipmentId } : {}),
      ...(shipmentNumber !== undefined ? { shipmentNumber } : {}),
      ...(containers !== undefined ? { containers } : {}),
    });
  }

  async updateItemStatus(itemId: string, data: UpdateTerminalLoadingItemStatusDto) {
    const existing = await terminalLoadingRepository.findItemById(itemId);
    if (!existing) throw new ApiError(404, "Terminal loading truck item not found.");
    return terminalLoadingRepository.updateItemStatus(itemId, data.status);
  }

  async deleteItem(itemId: string) {
    const existing = await terminalLoadingRepository.findItemById(itemId);
    if (!existing) throw new ApiError(404, "Terminal loading truck item not found.");
    if (existing.documents.length > 0) {
      throw new ApiError(409, "Delete this truck's attached documents through the Documents module before deleting the truck item.");
    }
    try {
      return await terminalLoadingRepository.deleteItem(itemId);
    } catch (error) {
      if (getPrismaCode(error) === "P2003") {
        throw new ApiError(409, "This truck item has related records and cannot be deleted.");
      }
      throw error;
    }
  }
}

export const terminalLoadingService = new TerminalLoadingService();
