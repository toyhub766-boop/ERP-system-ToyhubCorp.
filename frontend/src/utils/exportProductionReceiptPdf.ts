
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type AnyRecord = Record<string, any>;

const NAVY: [number, number, number] = [23, 43, 107];
const BLACK: [number, number, number] = [35, 35, 35];
const GREY: [number, number, number] = [105, 105, 105];
const BORDER: [number, number, number] = [145, 145, 145];

const getValue = (...values: any[]): string => {
  const found = values.find(
    (item) =>
      item !== undefined &&
      item !== null &&
      String(item).trim() !== ""
  );

  return found === undefined ? "-" : String(found);
};

const formatDate = (date: any): string => {
  if (!date) return "-";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatNumber = (number: any): string => {
  if (number === undefined || number === null || number === "") {
    return "-";
  }

  const parsed = Number(number);

  return Number.isFinite(parsed)
    ? parsed.toLocaleString("en-IN")
    : String(number);
};

const getProductName = (item: AnyRecord): string =>
  getValue(
    item?.catalogueProduct?.name,
    item?.product?.name,
    item?.name,
    item?.productName,
    item?.product?.sku
  );

const getProductCode = (item: AnyRecord): string =>
  getValue(
    item?.catalogueProduct?.modelNumber,
    item?.product?.sku,
    item?.modelNumber,
    item?.sku
  );

const getMarka = (item: AnyRecord): string =>
  getValue(
    item?.marka,
    item?.catalogueProduct?.marka,
    item?.product?.marka
  );

const getUnit = (item: AnyRecord): string =>
  getValue(
    item?.catalogueProduct?.unit,
    item?.product?.unit,
    item?.unit
  );

const getDispatchQuantity = (item: AnyRecord): number => {
  if (item?.readyForDispatchQuantity !== undefined) {
    return Number(item.readyForDispatchQuantity) || 0;
  }

  if (item?.readyForDispatch === true) {
    return Number(item?.actualQuantity ?? item?.quantity) || 0;
  }

  return 0;
};

const getClientName = (client: AnyRecord): string =>
  getValue(
    client?.name,
    client?.companyName,
    client?.firmName,
    client?.billingName
  );

const getClientAddress = (client: AnyRecord): string =>
  [
    client?.address,
    client?.city,
    client?.state,
    client?.pincode,
  ]
    .filter(Boolean)
    .join(", ") || "-";

const getStation = (client: AnyRecord): string =>
  getValue(
    client?.customerDetails?.station,
    client?.station
  );

const getTransport = (
  production: AnyRecord,
  client: AnyRecord
): string =>
  getValue(
    production?.transport,
    client?.transportName
  );

const drawLabelValue = (
  doc: jsPDF,
  label: string,
  content: string,
  x: number,
  y: number,
  width: number
) => {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...GREY);
  doc.text(label.toUpperCase(), x, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...BLACK);

  const lines = doc.splitTextToSize(content, width);
  doc.text(lines, x, y + 4);
};

const drawSectionHeading = (
  doc: jsPDF,
  title: string,
  y: number
) => {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...BLACK);
  doc.text(title.toUpperCase(), 14, y);

  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.2);
  doc.line(14, y + 1.5, 196, y + 1.5);

  return y + 7;
};

export const exportProductionReceiptPdf = (
  production: AnyRecord
) => {
  if (!production) return;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const client = production.client ?? {};

  const items: AnyRecord[] = Array.isArray(production.items)
    ? production.items
    : [];

  const pageHeight = doc.internal.pageSize.getHeight();

  const orderNumber = getValue(
    production.orderNumber,
    production._id
  );

  /*
   * COMPANY HEADER
   */

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...NAVY);

  doc.text("TOY HUB CORPORATION", 14, 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...GREY);

  doc.text("PRODUCTION & SUPPLY", 14, 21);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...BLACK);

  doc.text("PRODUCTION RECEIPT", 196, 15, {
    align: "right",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...GREY);

  doc.text("ORIGINAL", 196, 20, {
    align: "right",
  });

  doc.setDrawColor(...NAVY);
  doc.setLineWidth(0.7);
  doc.line(14, 25, 196, 25);

  /*
   * DOCUMENT PARTICULARS
   */

  let y = 30;

  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.2);
  doc.rect(14, y, 182, 23);

  doc.setFillColor(245, 246, 249);
  doc.rect(14, y, 182, 6, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(...BLACK);

  doc.text("DOCUMENT PARTICULARS", 18, y + 4.2);

  drawLabelValue(
    doc,
    "Receipt / Order No.",
    orderNumber,
    18,
    y + 10,
    48
  );

  drawLabelValue(
    doc,
    "Order Date",
    formatDate(production.createdAt),
    78,
    y + 10,
    38
  );

  drawLabelValue(
    doc,
    "Target Date",
    formatDate(production.targetDate),
    126,
    y + 10,
    35
  );

  drawLabelValue(
    doc,
    "Status",
    getValue(production.status),
    166,
    y + 10,
    26
  );

  y += 27;

  /*
   * BUYER / CONSIGNEE DETAILS
   */

  y = drawSectionHeading(
    doc,
    "Buyer / Consignee Details",
    y
  );

  doc.setDrawColor(...BORDER);
  doc.rect(14, y - 2, 182, 29);

  drawLabelValue(
    doc,
    "Party Name",
    getClientName(client),
    18,
    y + 3,
    85
  );

  drawLabelValue(
    doc,
    "Contact Person",
    getValue(client.contactPerson),
    112,
    y + 3,
    78
  );

  drawLabelValue(
    doc,
    "Address",
    getClientAddress(client),
    18,
    y + 15,
    90
  );

  drawLabelValue(
    doc,
    "Phone",
    getValue(client.phone, client.mobile),
    112,
    y + 15,
    35
  );

  drawLabelValue(
    doc,
    "Station",
    getStation(client),
    153,
    y + 15,
    38
  );

  y += 31;

  /*
   * DISPATCH PARTICULARS
   */

  y = drawSectionHeading(
    doc,
    "Dispatch Particulars",
    y
  );

  doc.setDrawColor(...BORDER);
  doc.rect(14, y - 2, 182, 13);

  drawLabelValue(
    doc,
    "Transport",
    getTransport(production, client),
    18,
    y + 2,
    70
  );

  drawLabelValue(
    doc,
    "Production Team",
    getValue(production.team, production.assignedTeam),
    105,
    y + 2,
    85
  );

  y += 17;

  /*
   * ITEM REGISTER
   */

  y = drawSectionHeading(
    doc,
    "Item Details",
    y
  );

  const tableRows = items.map((item, index) => [
    String(index + 1),
    getProductName(item),
    getProductCode(item),
    getMarka(item),
    formatNumber(item.quantity),
    formatNumber(item.actualQuantity),
    getUnit(item),
    formatNumber(getDispatchQuantity(item)),
  ]);

  const totalOrderQty = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

  const totalProducedQty = items.reduce(
    (sum, item) => sum + (Number(item.actualQuantity) || 0),
    0
  );

  const totalDispatchQty = items.reduce(
    (sum, item) => sum + getDispatchQuantity(item),
    0
  );

  autoTable(doc, {
    startY: y,
    margin: {
      left: 14,
      right: 14,
      bottom: 25,
    },

    head: [[
      "S.No.",
      "Description of Goods",
      "Model No.",
      "Marka",
      "Order Qty",
      "Produced",
      "Unit",
      "Dispatch Qty",
    ]],

    body: tableRows.length
      ? tableRows
      : [["1", "No items", "-", "-", "-", "-", "-", "-"]],

    theme: "grid",

    styles: {
      font: "helvetica",
      fontSize: 6.5,
      cellPadding: 2,
      overflow: "linebreak",
      valign: "middle",
      textColor: BLACK,
      lineColor: BORDER,
      lineWidth: 0.15,
    },

    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      valign: "middle",
    },

    alternateRowStyles: {
      fillColor: [249, 249, 249],
    },

    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 39 },
      2: { cellWidth: 24 },
      3: { cellWidth: 20 },
      4: { cellWidth: 21, halign: "right" },
      5: { cellWidth: 21, halign: "right" },
      6: { cellWidth: 15, halign: "center" },
      7: { cellWidth: 32, halign: "right" },
    },
  });

  /*
   * QUANTITY SUMMARY
   */

  let currentY =
    ((doc as any).lastAutoTable?.finalY ?? y) + 3;

  if (currentY + 19 > pageHeight - 35) {
    doc.addPage();
    currentY = 20;
  }

  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.2);
  doc.rect(14, currentY, 182, 17);

  doc.setFillColor(245, 246, 249);
  doc.rect(14, currentY, 182, 6, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(...BLACK);

  doc.text("QUANTITY SUMMARY", 18, currentY + 4.2);

  drawLabelValue(
    doc,
    "Total Order Qty",
    formatNumber(totalOrderQty),
    18,
    currentY + 10,
    42
  );

  drawLabelValue(
    doc,
    "Total Produced",
    formatNumber(totalProducedQty),
    78,
    currentY + 10,
    42
  );

  drawLabelValue(
    doc,
    "Total Dispatch Qty",
    formatNumber(totalDispatchQty),
    140,
    currentY + 10,
    48
  );

  currentY += 19;

  /*
   * REMARKS
   */

  const remarks = String(production.notes ?? "").trim();

  if (remarks) {
    currentY = drawSectionHeading(
      doc,
      "Remarks",
      currentY
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...BLACK);

    const remarkLines = doc.splitTextToSize(
      remarks,
      178
    );

    const remarkHeight = remarkLines.length * 3.5;

    if (currentY + remarkHeight > pageHeight - 35) {
      doc.addPage();
      currentY = 20;
    }

    doc.text(remarkLines, 14, currentY);

    currentY += remarkHeight + 4;
  }

  /*
   * DECLARATION & SIGNATURE
   */

  if (currentY + 34 > pageHeight - 28) {
    doc.addPage();
    currentY = 20;
  }

  currentY += 2;

  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.2);
  doc.line(14, currentY, 196, currentY);

  currentY += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...BLACK);

  doc.text(
    "The above particulars are recorded for verification and acknowledgement.",
    14,
    currentY
  );

  currentY += 19;

  doc.setDrawColor(...BLACK);
  doc.setLineWidth(0.25);

  doc.line(18, currentY, 76, currentY);
  doc.line(139, currentY, 194, currentY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...GREY);

  doc.text("Prepared / Authorized By", 18, currentY + 4);
  doc.text("Receiver's Signature", 139, currentY + 4);

  /*
   * FOOTER
   */

  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);

    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.2);
    doc.line(14, 284, 196, 284);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...GREY);

    doc.text(
      "TOY HUB CORPORATION",
      14,
      289
    );

    doc.text(
      `Document: ${orderNumber}`,
      105,
      289,
      { align: "center" }
    );

    doc.text(
      `Page ${page} of ${pageCount}`,
      196,
      289,
      { align: "right" }
    );
  }

  /*
   * SAVE PDF
   */

  const safeFileName = orderNumber
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_");

  doc.save(`${safeFileName}_Production_Receipt.pdf`);
};
