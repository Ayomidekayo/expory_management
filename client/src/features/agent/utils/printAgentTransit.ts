import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { agentTransitI18n } from "../components/i18n/agentTransitI18n";

type PdfDate = string | Date | null | undefined;
type PdfAmount = string | number | null | undefined;

interface AgentTransitPdfPayment {
  id?: string;
  amount: string | number;
  paymentType?: string;
  paymentDate?: string | Date | null;
  paymentMethod?: string | null;
  reference?: string | null;
  description?: string | null;
  notes?: string | null;
  recordedBy?: { name?: string | null } | null;
}

interface AgentTransitPdfDocument {
  id?: string;
  type?: string;
  fileName?: string | null;
  originalName?: string | null;
  uploadedAt?: string | Date | null;
  remarks?: string | null;
}

interface AgentTransitPdfItem {
  id: string;
  transitNumber: string;
  itemType: "TRUCK" | "CONTAINER" | string;
  goodsName: string;
  truckName?: string | null;
  frontPlateNumber?: string | null;
  backPlateNumber?: string | null;
  containerName?: string | null;
  containerNumber?: string | null;
  sealNumber?: string | null;
  containerType?: string | null;
  containerSize?: string | null;
  container?: {
    containerNumber?: string | null;
    sealNumber?: string | null;
    containerType?: string | null;
    containerSize?: string | null;
  } | null;
  origin: string;
  destination: string;
  transportMode: string;
  transporter?: string | null;
  transitInvoice?: string | null;
  agentNumber?: string | null;
  itemDate?: PdfDate;
  goodsDescription?: string | null;
  quantity?: PdfAmount;
  unitPrice?: PdfAmount;
  totalPrice: string | number;
  currency?: string | null;
  paymentStatus?: string | null;
  isLocked?: boolean;
  lockSource?: string | null;
  lockReason?: string | null;
  payments?: AgentTransitPdfPayment[] | null;
  documents?: AgentTransitPdfDocument[] | null;
}

/**
 * PDF-oriented shape. Using a small structural type here keeps the PDF helper
 * independent from duplicate AgentTransitItem type declarations in the UI.
 */
export interface AgentTransitPdfRecord {
  id: string;
  ownerName: string;
  agentId?: string;
  transitDate: PdfDate;
  createdAt?: PdfDate;
  agent?: { name?: string | null; email?: string | null } | null;
  items: AgentTransitPdfItem[];
  documents?: AgentTransitPdfDocument[] | null;
}

const COLORS = {
  navy: [15, 39, 64] as [number, number, number],
  dark: [31, 41, 55] as [number, number, number],
  green: [5, 150, 105] as [number, number, number],
  lightGreen: [236, 253, 245] as [number, number, number],
  lightGray: [248, 250, 252] as [number, number, number],
  border: [226, 232, 240] as [number, number, number],
  muted: [100, 116, 139] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
};

export function printAgentTransit(transit: AgentTransitPdfRecord): void {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;
  const language = (agentTransitI18n.resolvedLanguage || "en").toLowerCase();
  const locale = language.startsWith("fr") ? "fr-FR" : "en-GB";
  const t = (key: string) =>
    String(agentTransitI18n.t(key, { ns: "agentTransit", defaultValue: key }));

  const safeText = (value: unknown): string => {
    if (value === null || value === undefined || value === "") return "-";
    return String(value);
  };

  const number = (value: PdfAmount): string => {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return "-";
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(parsed);
  };

  const date = (value: PdfDate): string => {
    if (!value) return "-";
    const parsed = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(parsed.getTime())) return "-";
    return new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(parsed);
  };

  const money = (value: PdfAmount, currency?: string | null): string => {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return "-";
    const code = currency === "CFA" ? "XOF" : currency || "NGN";
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: code,
        maximumFractionDigits: 2,
      }).format(parsed);
    } catch {
      return `${code} ${number(parsed)}`;
    }
  };

  const humanize = (value?: string | null): string => {
    if (!value) return "-";
    return value
      .toLowerCase()
      .split("_")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  };

  const translatedEnum = (value?: string | null): string => {
    if (!value) return "-";
    const translated = t(value);
    return translated === value ? humanize(value) : translated;
  };

  const sectionTitle = (title: string, y: number, width = contentWidth) => {
    doc.setFillColor(...COLORS.navy);
    doc.roundedRect(margin, y, width, 7.5, 1.4, 1.4, "F");
    doc.setTextColor(...COLORS.white);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text(title.toUpperCase(), margin + 3.5, y + 5.1);
    doc.setTextColor(...COLORS.dark);
    return y + 10;
  };

  const infoTable = (
    rows: Array<Array<string>>,
    startY: number,
  ) => {
    autoTable(doc, {
      startY,
      margin: { left: margin, right: margin },
      body: rows,
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 8,
        cellPadding: 2.4,
        textColor: COLORS.dark,
        lineColor: COLORS.border,
        lineWidth: 0.15,
        overflow: "linebreak",
        valign: "middle",
      },
      columnStyles: {
        0: { cellWidth: 27, fontStyle: "bold", textColor: COLORS.muted },
        1: { cellWidth: 61 },
        2: { cellWidth: 27, fontStyle: "bold", textColor: COLORS.muted },
        3: { cellWidth: 61 },
        4: { cellWidth: 27, fontStyle: "bold", textColor: COLORS.muted },
        5: { cellWidth: "auto" },
      },
    });
    return (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? startY;
  };

  const tableTheme = {
    theme: "grid" as const,
    styles: {
      font: "helvetica",
      fontSize: 7.5,
      cellPadding: 2.2,
      textColor: COLORS.dark,
      lineColor: COLORS.border,
      lineWidth: 0.15,
      valign: "middle" as const,
      overflow: "linebreak" as const,
    },
    headStyles: {
      fillColor: COLORS.navy,
      textColor: COLORS.white,
      fontStyle: "bold" as const,
      fontSize: 7.5,
      halign: "center" as const,
    },
    alternateRowStyles: { fillColor: COLORS.lightGray },
    margin: { left: margin, right: margin },
  };

  const getFinalY = (fallback: number) =>
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? fallback;

  const ensureSpace = (required: number, y: number): number => {
    if (y + required <= pageHeight - 18) return y;
    doc.addPage();
    return 18;
  };

  // Header follows the visual language of the Packing List PDF.
  doc.setFillColor(...COLORS.navy);
  doc.rect(0, 0, pageWidth, 34, "F");
  doc.setTextColor(...COLORS.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(21);
  doc.text("ogwKayImpex", margin, 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(220, 230, 240);
  doc.text("EXPORT & IMPORT MANAGEMENT", margin, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...COLORS.white);
  doc.text(t("Agent Transit record").toUpperCase(), pageWidth - margin, 14, {
    align: "right",
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(220, 230, 240);
  doc.text(t("Official operational record"), pageWidth - margin, 20, {
    align: "right",
  });

  // Record reference strip.
  doc.setFillColor(...COLORS.lightGreen);
  doc.roundedRect(margin, 40, contentWidth, 13, 2, 2, "F");
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...COLORS.muted);
  doc.setFontSize(7.5);
  doc.text(t("RECORD REFERENCE"), margin + 4, 45);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...COLORS.navy);
  doc.setFontSize(10.5);
  const reference = transit.items?.[0]?.transitNumber || transit.id;
  doc.text(safeText(reference), margin + 4, 50);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.muted);
  doc.text(`${t("Generated on")}: ${date(new Date())}`, pageWidth - margin - 4, 48, {
    align: "right",
  });

  // Transit and shipment information.
  let y = sectionTitle(t("Transit information"), 59);
  y = infoTable(
    [
      [
        t("Owner name"),
        safeText(transit.ownerName),
        t("Transit date"),
        date(transit.transitDate),
        t("Agent"),
        safeText(transit.agent?.name),
      ],
      [
        t("Agent email"),
        safeText(transit.agent?.email),
        t("Created"),
        date(transit.createdAt),
        "",
        "",
      ],
    ],
    y,
  ) + 5;

  // Truck/container item register.
  y = ensureSpace(40, y);
  y = sectionTitle(t("Transit items"), y);
  const itemRows = (transit.items ?? []).map((item, index) => {
    const asset = item.itemType === "TRUCK"
      ? [item.truckName, item.frontPlateNumber, item.backPlateNumber].filter(Boolean).join(" / ")
      : [
          item.containerName,
          item.containerNumber || item.container?.containerNumber,
          item.sealNumber || item.container?.sealNumber,
          item.containerType || item.container?.containerType,
          item.containerSize || item.container?.containerSize,
        ].filter(Boolean).join(" / ");
    const route = `${safeText(item.origin)} -> ${safeText(item.destination)}`;
    const lockLabel = item.isLocked
      ? `${t("Locked")}${item.lockSource === "PAYMENT_COMPLETED" ? ` (${t("Payment locked")})` : ""}`
      : t("Unlocked");

    return [
      String(index + 1),
      safeText(item.transitNumber),
      t(item.itemType === "TRUCK" ? "Truck" : "Container"),
      safeText(item.goodsName),
      asset || "-",
      route,
      translatedEnum(item.transportMode),
      number(item.quantity),
      item.unitPrice == null ? "-" : money(item.unitPrice, item.currency),
      money(item.totalPrice, item.currency),
      translatedEnum(item.paymentStatus),
      lockLabel,
    ];
  });

  if (itemRows.length === 0) {
    itemRows.push(["-", t("No items"), "-", "-", "-", "-", "-", "-", "-", "-", "-", "-"]);
  }

  autoTable(doc, {
    startY: y,
    ...tableTheme,
    head: [[
      "#",
      t("Transit number"),
      t("Type"),
      t("Name of goods"),
      t("Truck / container"),
      t("Route"),
      t("Transport mode"),
      t("Quantity"),
      t("Unit price"),
      t("Total item price"),
      t("Payment status"),
      t("Lock status"),
    ]],
    body: itemRows,
    columnStyles: {
      0: { cellWidth: 6, halign: "center" },
      1: { cellWidth: 22, fontStyle: "bold" },
      2: { cellWidth: 14, halign: "center" },
      3: { cellWidth: 27 },
      4: { cellWidth: 34 },
      5: { cellWidth: 35 },
      6: { cellWidth: 17, halign: "center" },
      7: { cellWidth: 10, halign: "right" },
      8: { cellWidth: 23, halign: "right" },
      9: { cellWidth: 25, halign: "right", fontStyle: "bold" },
      10: { cellWidth: 20, halign: "center" },
      11: { cellWidth: "auto", halign: "center" },
    },
  });
  y = getFinalY(y) + 6;

  // Supplementary fields that do not fit comfortably in the main item register.
  y = ensureSpace(35, y);
  y = sectionTitle(t("Item supplementary details"), y);
  const supplementaryRows = (transit.items ?? []).map((item) => [
    safeText(item.transitNumber),
    date(item.itemDate),
    safeText(item.goodsDescription),
    safeText(item.transporter),
    safeText(item.transitInvoice),
    safeText(item.agentNumber),
    safeText(item.lockReason),
  ]);
  autoTable(doc, {
    startY: y,
    ...tableTheme,
    head: [[
      t("Transit number"),
      t("Item added date"),
      t("Goods description"),
      t("Transporter"),
      t("Transit invoice"),
      t("Agent number"),
      t("Lock reason"),
    ]],
    body: supplementaryRows.length
      ? supplementaryRows
      : [[t("No items"), "-", "-", "-", "-", "-", "-"]],
    columnStyles: {
      0: { cellWidth: 27, fontStyle: "bold" },
      1: { cellWidth: 24 },
      2: { cellWidth: 55 },
      3: { cellWidth: 33 },
      4: { cellWidth: 34 },
      5: { cellWidth: 24 },
      6: { cellWidth: "auto" },
    },
  });
  y = getFinalY(y) + 6;

  // Currency totals: never add values across different currencies.
  const currencySummary: Record<string, { total: number; paid: number; balance: number; count: number }> = {};
  for (const item of transit.items ?? []) {
    const currency = item.currency || "NGN";
    const total = Number(item.totalPrice) || 0;
    const paid = (item.payments ?? []).reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
    if (!currencySummary[currency]) currencySummary[currency] = { total: 0, paid: 0, balance: 0, count: 0 };
    currencySummary[currency].total += total;
    currencySummary[currency].paid += paid;
    currencySummary[currency].balance += Math.max(0, total - paid);
    currencySummary[currency].count += 1;
  }

  y = ensureSpace(35, y);
  y = sectionTitle(t("Financial summary"), y);
  const financeRows = Object.entries(currencySummary).map(([currency, values]) => [
    currency,
    String(values.count),
    money(values.total, currency),
    money(values.paid, currency),
    money(values.balance, currency),
  ]);
  autoTable(doc, {
    startY: y,
    ...tableTheme,
    head: [[t("Currency"), t("Items"), t("Total item price"), t("Total paid"), t("Outstanding")]],
    body: financeRows.length ? financeRows : [["-", "0", "-", "-", "-"]],
    columnStyles: {
      0: { cellWidth: 30, fontStyle: "bold" },
      1: { cellWidth: 20, halign: "center" },
      2: { cellWidth: 55, halign: "right" },
      3: { cellWidth: 55, halign: "right" },
      4: { cellWidth: "auto", halign: "right", fontStyle: "bold" },
    },
  });
  y = getFinalY(y) + 6;

  // Payment ledger.
  const paymentRows: string[][] = [];
  for (const item of transit.items ?? []) {
    for (const payment of item.payments ?? []) {
      paymentRows.push([
        safeText(item.transitNumber),
        date(payment.paymentDate),
        translatedEnum(payment.paymentType),
        money(payment.amount, item.currency),
        safeText(payment.paymentMethod),
        safeText(payment.reference),
        safeText(payment.recordedBy?.name),
      ]);
    }
  }

  y = ensureSpace(35, y);
  y = sectionTitle(t("Payment history"), y);
  autoTable(doc, {
    startY: y,
    ...tableTheme,
    head: [[t("Transit number"), t("Date"), t("Payment type"), t("Amount"), t("Method"), t("Reference"), t("Recorded by")]],
    body: paymentRows.length ? paymentRows : [[t("No payments recorded"), "-", "-", "-", "-", "-", "-"]],
    columnStyles: {
      0: { cellWidth: 32, fontStyle: "bold" },
      1: { cellWidth: 24 },
      2: { cellWidth: 25 },
      3: { cellWidth: 34, halign: "right", fontStyle: "bold" },
      4: { cellWidth: 38 },
      5: { cellWidth: 48 },
      6: { cellWidth: "auto" },
    },
  });
  y = getFinalY(y) + 6;

  // Supporting documents for the parent record and individual items.
  const documentRows: string[][] = [];
  for (const file of transit.documents ?? []) {
    documentRows.push([
      t("Transit record"),
      "-",
      translatedEnum(file.type),
      safeText(file.originalName || file.fileName),
      date(file.uploadedAt),
      safeText(file.remarks),
    ]);
  }
  for (const item of transit.items ?? []) {
    for (const file of item.documents ?? []) {
      documentRows.push([
        t("Transit item"),
        safeText(item.transitNumber),
        translatedEnum(file.type),
        safeText(file.originalName || file.fileName),
        date(file.uploadedAt),
        safeText(file.remarks),
      ]);
    }
  }

  y = ensureSpace(35, y);
  y = sectionTitle(t("Supporting documents"), y);
  autoTable(doc, {
    startY: y,
    ...tableTheme,
    head: [[t("Scope"), t("Transit number"), t("Document type"), t("File name"), t("Uploaded date"), t("Remarks")]],
    body: documentRows.length ? documentRows : [[t("No documents attached"), "-", "-", "-", "-", "-"]],
    columnStyles: {
      0: { cellWidth: 28 },
      1: { cellWidth: 32 },
      2: { cellWidth: 42 },
      3: { cellWidth: 68 },
      4: { cellWidth: 28 },
      5: { cellWidth: "auto" },
    },
  });

  // Footer on every page.
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...COLORS.border);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.navy);
    doc.text("ogwKayImpex", margin, pageHeight - 7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...COLORS.muted);
    doc.text(t("Agent Transit record"), pageWidth / 2, pageHeight - 7, { align: "center" });
    doc.text(`${t("Page")} ${page} ${t("of")} ${pageCount}`, pageWidth - margin, pageHeight - 7, { align: "right" });
  }

  const safeReference = (reference || transit.id).replace(/[^a-zA-Z0-9-_]+/g, "-");
  doc.save(`agent-transit-${safeReference}.pdf`);
}
