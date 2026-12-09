import { Prisma } from "../generated";
import { prisma } from "../config/prisma";

import type { TerminalLoadingQuery, OptionQuery } from "../validations/terminal-loading-query.validation";
import type {
  CreateTerminalLoadingDto,
  CreateTerminalLoadingItemDto,
  UpdateTerminalLoadingDto,
  UpdateTerminalLoadingItemDto,
} from "../validations/terminal-loading.validation";

const listInclude = {
  client: { select: { id: true, companyName: true } },
  items: {
    select: {
      id: true,
      status: true,
      containers: { select: { id: true, size: true } },
    },
  },
  _count: { select: { items: true, documents: true } },
} satisfies Prisma.TerminalLoadingInclude;

const itemDetailsInclude = {
  shipment: {
    select: {
      id: true,
      shipmentNumber: true,
      shipmentDate: true,
      status: true,
      client: { select: { id: true, companyName: true } },
    },
  },
  containers: {
    orderBy: { createdAt: Prisma.SortOrder.asc },
    include: {
      container: {
        select: {
          id: true,
          containerNumber: true,
          containerSize: true,
          shipmentId: true,
        },
      },
    },
  },
  documents: { orderBy: { uploadedAt: Prisma.SortOrder.desc } },
} satisfies Prisma.TerminalLoadingItemInclude;

const detailsInclude = {
  client: { select: { id: true, companyName: true, contactPerson: true, phone: true, email: true } },
  createdBy: { select: { id: true, name: true, email: true } },
  closedBy: { select: { id: true, name: true, email: true } },
  items: {
    orderBy: { createdAt: Prisma.SortOrder.asc },
    include: itemDetailsInclude,
  },
  documents: { orderBy: { uploadedAt: Prisma.SortOrder.desc } },
  _count: { select: { items: true, documents: true } },
} satisfies Prisma.TerminalLoadingInclude;

export type TerminalLoadingDetails = Prisma.TerminalLoadingGetPayload<{
  include: typeof detailsInclude;
}>;

export const terminalLoadingRepository = {
  async findClient(clientId: string) {
    return prisma.client.findUnique({
      where: { id: clientId },
      select: { id: true, companyName: true },
    });
  },

  async findShipment(shipmentId: string) {
    return prisma.shipment.findUnique({
      where: { id: shipmentId },
      select: {
        id: true,
        shipmentNumber: true,
        shipmentDate: true,
        status: true,
        clientId: true,
        client: { select: { id: true, companyName: true } },
      },
    });
  },

  async findContainer(containerId: string) {
    return prisma.container.findUnique({
      where: { id: containerId },
      select: {
        id: true,
        shipmentId: true,
        containerNumber: true,
        containerSize: true,
      },
    });
  },

  async findShipmentOptions(query: OptionQuery) {
    const search = query.search?.trim();
    return prisma.shipment.findMany({
      where: search
        ? {
            OR: [
              { shipmentNumber: { contains: search, mode: "insensitive" } },
              {
                client: {
                  is: { companyName: { contains: search, mode: "insensitive" } },
                },
              },
            ],
          }
        : undefined,
      select: {
        id: true,
        shipmentNumber: true,
        shipmentDate: true,
        status: true,
        transportMode: true,
        client: { select: { id: true, companyName: true } },
      },
      orderBy: [{ shipmentDate: Prisma.SortOrder.desc }, { shipmentNumber: Prisma.SortOrder.asc }],
      take: query.limit,
    });
  },

  async findClientOptions(query: OptionQuery) {
    const search = query.search?.trim();
    return prisma.client.findMany({
      where: {
        isActive: true,
        ...(search
          ? { companyName: { contains: search, mode: "insensitive" as const } }
          : {}),
      },
      select: { id: true, companyName: true, clientCode: true },
      orderBy: { companyName: Prisma.SortOrder.asc },
      take: query.limit,
    });
  },

  async create(data: CreateTerminalLoadingDto & { clientName: string; createdById: string }) {
    return prisma.terminalLoading.create({
      data: {
        clientId: data.clientId ?? null,
        clientName: data.clientName,
        loadingDate: data.loadingDate ? new Date(data.loadingDate) : new Date(),
        createdById: data.createdById,
      },
      include: detailsInclude,
    });
  },

  async findAll(query: TerminalLoadingQuery) {
    const conditions: Prisma.TerminalLoadingWhereInput[] = [];
    const search = query.search?.trim();

    if (query.clientId) conditions.push({ clientId: query.clientId });
    if (query.isClosed !== undefined) conditions.push({ isClosed: query.isClosed === "true" });

    if (query.fromDate || query.toDate) {
      const date: Prisma.DateTimeFilter = {};
      if (query.fromDate) date.gte = new Date(query.fromDate);
      if (query.toDate) {
        const end = new Date(query.toDate);
        end.setHours(23, 59, 59, 999);
        date.lte = end;
      }
      conditions.push({ loadingDate: date });
    }

    if (search) {
      conditions.push({
        OR: [
          { clientName: { contains: search, mode: "insensitive" } },
          { items: { some: { shipmentNumber: { contains: search, mode: "insensitive" } } } },
          { items: { some: { frontPlateNumber: { contains: search, mode: "insensitive" } } } },
          { items: { some: { backPlateNumber: { contains: search, mode: "insensitive" } } } },
          { items: { some: { containers: { some: { containerNumber: { contains: search, mode: "insensitive" } } } } } },
        ],
      });
    }

    const where: Prisma.TerminalLoadingWhereInput = conditions.length ? { AND: conditions } : {};

    // These are independent read-only queries. Running them outside a
    // transaction avoids the default 5-second transaction timeout.
    // Keep the calls sequential to avoid overlapping queries on a
    // PostgreSQL client.
    const data = await prisma.terminalLoading.findMany({
      where,
      include: listInclude,
      orderBy: { [query.sortBy]: query.sortOrder },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });

    const total = await prisma.terminalLoading.count({ where });

    return {
      data: data.map((record) => ({
        ...record,
        items: record.items.map((item) => ({
          ...item,
          totalFeet: item.containers.reduce((sum, container) => sum + (container.size === "FT20" ? 20 : 40), 0),
        })),
      })),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  },

  async findById(id: string) {
    return prisma.terminalLoading.findUnique({ where: { id }, include: detailsInclude });
  },

  async update(id: string, data: UpdateTerminalLoadingDto & { clientName?: string | null }) {
    return prisma.terminalLoading.update({
      where: { id },
      data: {
        ...(data.clientId !== undefined ? { clientId: data.clientId } : {}),
        ...(data.clientName !== undefined ? { clientName: data.clientName ?? "" } : {}),
        ...(data.loadingDate !== undefined ? { loadingDate: new Date(data.loadingDate) } : {}),
      },
      include: detailsInclude,
    });
  },

  async close(id: string, userId: string) {
    return prisma.terminalLoading.update({
      where: { id },
      data: { isClosed: true, closedAt: new Date(), closedById: userId },
      include: detailsInclude,
    });
  },

  async reopen(id: string) {
    return prisma.terminalLoading.update({
      where: { id },
      data: { isClosed: false, closedAt: null, closedById: null },
      include: detailsInclude,
    });
  },

  async delete(id: string) {
    return prisma.terminalLoading.delete({ where: { id }, include: detailsInclude });
  },

  async createItem(
    terminalLoadingId: string,
    data: CreateTerminalLoadingItemDto & { shipmentNumber: string; containers: Array<{ containerId?: string | null; containerNumber?: string | null; size: "FT20" | "FT40" }> },
  ) {
    return prisma.$transaction(async (tx) => {
      const parent = await tx.terminalLoading.findUnique({
        where: { id: terminalLoadingId },
        select: { id: true, isClosed: true },
      });
      if (!parent) throw new Error("TERMINAL_LOADING_NOT_FOUND");
      if (parent.isClosed) throw new Error("TERMINAL_LOADING_CLOSED");

      return tx.terminalLoadingItem.create({
        data: {
          terminalLoadingId,
          shipmentId: data.shipmentId ?? null,
          shipmentNumber: data.shipmentNumber,
          frontPlateNumber: data.frontPlateNumber ?? null,
          backPlateNumber: data.backPlateNumber ?? null,
          remarks: data.remarks ?? null,
          containers: {
            create: data.containers.map((container) => ({
              containerId: container.containerId ?? null,
              containerNumber: container.containerNumber ?? null,
              size: container.size,
            })),
          },
        },
        include: itemDetailsInclude,
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  },

  async findItemById(itemId: string) {
    return prisma.terminalLoadingItem.findUnique({ where: { id: itemId }, include: {
      ...itemDetailsInclude,
      terminalLoading: { select: { id: true, isClosed: true, clientName: true } },
    } });
  },

  async updateItem(
    itemId: string,
    data: UpdateTerminalLoadingItemDto & {
      shipmentNumber?: string;
      containers?: Array<{ containerId?: string | null; containerNumber?: string | null; size: "FT20" | "FT40" }>;
    },
  ) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.terminalLoadingItem.findUnique({
        where: { id: itemId },
        select: { id: true, terminalLoadingId: true },
      });
      if (!existing) throw new Error("TERMINAL_LOADING_ITEM_NOT_FOUND");

      const updated = await tx.terminalLoadingItem.update({
        where: { id: itemId },
        data: {
          ...(data.shipmentId !== undefined ? { shipmentId: data.shipmentId } : {}),
          ...(data.shipmentNumber !== undefined ? { shipmentNumber: data.shipmentNumber } : {}),
          ...(data.frontPlateNumber !== undefined ? { frontPlateNumber: data.frontPlateNumber } : {}),
          ...(data.backPlateNumber !== undefined ? { backPlateNumber: data.backPlateNumber } : {}),
          ...(data.remarks !== undefined ? { remarks: data.remarks } : {}),
        },
      });

      if (data.containers !== undefined) {
        await tx.terminalLoadingContainer.deleteMany({ where: { terminalLoadingItemId: itemId } });
        await tx.terminalLoadingContainer.createMany({
          data: data.containers.map((container) => ({
            terminalLoadingItemId: itemId,
            containerId: container.containerId ?? null,
            containerNumber: container.containerNumber ?? null,
            size: container.size,
          })),
        });
      }

      return tx.terminalLoadingItem.findUniqueOrThrow({ where: { id: updated.id }, include: itemDetailsInclude });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  },

  async updateItemStatus(itemId: string, status: "PENDING" | "LOADING_IN_PROGRESS" | "PASSED" | "LOADING_COMPLETED") {
    return prisma.terminalLoadingItem.update({
      where: { id: itemId },
      data: { status },
      include: itemDetailsInclude,
    });
  },

  async deleteItem(itemId: string) {
    return prisma.terminalLoadingItem.delete({ where: { id: itemId }, include: itemDetailsInclude });
  },
};
