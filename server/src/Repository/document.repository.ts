
// export default new DocumentRepository();
import { Prisma } from "../generated";
import { prisma } from "../config/prisma";

import {
  CreateDocumentDto,
  UpdateDocumentDto,
} from "../validations/document.validation";

import {
  DocumentQuery,
} from "../validations/document-query.validation";

type CreateDocumentData = CreateDocumentDto & {
  fileName: string;
  originalName?: string;
  fileUrl: string;
  publicId: string;
  mimeType?: string;
  fileSize?: number;
};

class DocumentRepository {
  /*
  =====================================
  Create
  =====================================
  */

  async create(data: CreateDocumentData) {
    return prisma.document.create({
      data: {
        type: data.type,
        fileName: data.fileName,
        originalName: data.originalName,
        fileUrl: data.fileUrl,
        publicId: data.publicId,
        mimeType: data.mimeType,
        fileSize: data.fileSize,
        remarks: data.remarks,

        allocationId: data.allocationId,
        shipmentId: data.shipmentId,
        containerId: data.containerId,
        packingListId: data.packingListId,
        invoiceId: data.invoiceId,
        transitId: data.transitId,
        exporterId: data.exporterId,
        clientId: data.clientId,
        consigneeId: data.consigneeId,

        // Operational document owners.
        transportId: data.transportId,
        transporterId: data.transporterId,
        transitMovementId: data.transitMovementId,
        gateMovementId: data.gateMovementId,
        terminalLoadingId: data.terminalLoadingId,
        terminalLoadingItemId: data.terminalLoadingItemId,
      },
      include: this.detailsInclude,
    });
  }

  /*
  =====================================
  Find All
  =====================================
  */

  async findAll(query: DocumentQuery) {
    const {
      page,
      limit,
      search,
      allocationId,
      shipmentId,
      containerId,
      packingListId,
      invoiceId,
      transitId,
      exporterId,
      clientId,
      consigneeId,
      transportId,
      transporterId,
      transitMovementId,
      gateMovementId,
      terminalLoadingId,
      terminalLoadingItemId,
      type,
      sortBy,
      sortOrder,
    } = query;

    const where: Prisma.DocumentWhereInput = {
      ...(allocationId && { allocationId }),
      ...(shipmentId && { shipmentId }),
      ...(containerId && { containerId }),
      ...(packingListId && { packingListId }),
      ...(invoiceId && { invoiceId }),
      ...(transitId && { transitId }),
      ...(exporterId && { exporterId }),
      ...(clientId && { clientId }),
      ...(consigneeId && { consigneeId }),

      // Operational document owner filters.
      ...(transportId && { transportId }),
      ...(transporterId && { transporterId }),
      ...(transitMovementId && { transitMovementId }),
      ...(gateMovementId && { gateMovementId }),
      ...(terminalLoadingId && { terminalLoadingId }),
      ...(terminalLoadingItemId && { terminalLoadingItemId }),

      ...(type && { type }),

      ...(search && {
        OR: [
          {
            fileName: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            originalName: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            remarks: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.document.findMany({
        where,
        include: this.listInclude,
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.document.count({ where }),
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
  Find By Id
  =====================================
  */

  async findById(id: string) {
    return prisma.document.findUnique({
      where: { id },
      include: this.detailsInclude,
    });
  }

  /*
  =====================================
  Update
  =====================================
  */

  async update(id: string, data: UpdateDocumentDto) {
    return prisma.document.update({
      where: { id },
      data,
      include: this.detailsInclude,
    });
  }

  /*
  =====================================
  Delete
  =====================================
  */

  async delete(id: string) {
    return prisma.document.delete({
      where: { id },
    });
  }

  /*
  =====================================
  Include Objects
  =====================================
  */

  private readonly listInclude = {
    allocation: {
      select: {
        id: true,
        allocationNumber: true,
      },
    },
    shipment: {
      select: {
        id: true,
        shipmentNumber: true,
      },
    },
    container: {
      select: {
        id: true,
        containerNumber: true,
      },
    },
    packingList: {
      select: {
        id: true,
        packingListNumber: true,
      },
    },
    invoice: {
      select: {
        id: true,
        invoiceNumber: true,
      },
    },
    transit: {
      select: {
        id: true,
        transitNumber: true,
      },
    },
    exporter: {
      select: {
        id: true,
        name: true,
      },
    },
    client: {
      select: {
        id: true,
        companyName: true,
      },
    },
    consignee: {
      select: {
        id: true,
        name: true,
      },
    },
    transport: {
      select: {
        id: true,
      },
    },
    transporter: {
      select: {
        id: true,
      },
    },
    transitMovement: {
      select: {
        id: true,
      },
    },
    gateMovement: {
      select: {
        id: true,
      },
    },
  };

  private readonly detailsInclude = {
    allocation: {
      select: {
        id: true,
        allocationNumber: true,
      },
    },
    exporter: {
      select: {
        id: true,
        name: true,
      },
    },
    shipment: true,
    container: true,
    packingList: true,
    invoice: true,
    transit: true,
    client: {
      select: {
        id: true,
        companyName: true,
      },
    },
    consignee: {
      select: {
        id: true,
        name: true,
      },
    },
    transport: true,
    transporter: true,
    transitMovement: true,
    gateMovement: true,
  };
}

export default new DocumentRepository();
