import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { currency } from '../utils/formatters.js';

export const buildExcelWorkbook = ({ reportRows, revenueByEvent, eventsByCategory }) => {
  const workbook = XLSX.utils.book_new();
  const summarySheet = XLSX.utils.json_to_sheet(reportRows);
  const revenueSheet = XLSX.utils.json_to_sheet(revenueByEvent.map((item) => ({ Event: item.name, Revenue: item.revenue })));
  const categorySheet = XLSX.utils.json_to_sheet(eventsByCategory.map((item) => ({ Category: item.name, Events: item.value })));
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Bookings');
  XLSX.utils.book_append_sheet(workbook, revenueSheet, 'Revenue');
  XLSX.utils.book_append_sheet(workbook, categorySheet, 'Categories');
  return workbook;
};

export const createExcelBlob = (payload) => {
  const workbook = buildExcelWorkbook(payload);
  const arrayBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([arrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
};

export const createPdfBlob = ({ reportRows }) => {
  const pdf = buildPdfDocument({ reportRows });
  const arrayBuffer = pdf.output('arraybuffer');
  return new Blob([arrayBuffer], { type: 'application/pdf' });
};

const buildPdfDocument = ({ reportRows }) => {
  const pdf = new jsPDF();
  pdf.setFontSize(18);
  pdf.text('Event Management Report', 14, 18);
  pdf.setFontSize(10);
  pdf.text(`Generated: ${new Date().toLocaleString()}`, 14, 25);
  autoTable(pdf, {
    startY: 32,
    head: [['Event', 'Category', 'Client', 'Revenue', 'Date', 'Status']],
    body: reportRows.map((row) => [
      row.Event,
      row.Category,
      row.Client,
      currency(row.Revenue),
      row.Date,
      row.Status
    ]),
    styles: { fontSize: 9 }
  });
  return pdf;
};

export const saveExcelFile = (payload, fileName) => {
  const workbook = buildExcelWorkbook(payload);
  XLSX.writeFile(workbook, fileName, { compression: true });
};

export const savePdfFile = (payload, fileName) => {
  const pdf = buildPdfDocument(payload);
  pdf.save(fileName);
};

export const triggerDownload = (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
