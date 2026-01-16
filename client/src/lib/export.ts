import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Format a value for export (handles dates, numbers, etc.)
 */
function formatValue(value: unknown): string | number {
  if (value === null || value === undefined) {
    return '';
  }

  // Handle Date objects
  if (value instanceof Date) {
    return value.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  // Handle ISO date strings
  if (typeof value === 'string') {
    const isoDatePattern = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2})?/;
    if (isoDatePattern.test(value)) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
      }
    }
    return value;
  }

  // Handle numbers - format large numbers with commas
  if (typeof value === 'number') {
    if (Number.isInteger(value) && Math.abs(value) >= 1000) {
      return value.toLocaleString('en-US');
    }
    // Format decimals to 2 places
    if (!Number.isInteger(value)) {
      return parseFloat(value.toFixed(2));
    }
    return value;
  }

  // Handle booleans
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  // Handle objects/arrays - stringify
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
}

/**
 * Convert camelCase or snake_case to Title Case
 */
function toTitleCase(str: string): string {
  return str
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase())
    .trim()
    .replace(/\s+/g, ' ');
}

export interface ExportColumn {
  key: string;
  header: string;
  width?: number;
}

/**
 * Export data to Excel (.xlsx) format
 *
 * @param data - Array of objects to export
 * @param filename - Name of the file (without extension)
 * @param sheetName - Name of the worksheet (default: 'Sheet1')
 * @param columns - Optional column configuration for custom headers
 */
export async function exportToExcel(
  data: Record<string, unknown>[],
  filename: string,
  sheetName: string = 'Sheet1',
  columns?: ExportColumn[]
): Promise<void> {
  if (!data || data.length === 0) {
    throw new Error('No data to export');
  }

  // Determine columns from data or use provided columns
  const exportColumns: ExportColumn[] = columns || Object.keys(data[0]).map(key => ({
    key,
    header: toTitleCase(key)
  }));

  // Transform data for export
  const exportData = data.map(row => {
    const exportRow: Record<string, string | number> = {};
    exportColumns.forEach(col => {
      exportRow[col.header] = formatValue(row[col.key]);
    });
    return exportRow;
  });

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(exportData);

  // Set column widths
  const columnWidths = exportColumns.map(col => ({
    wch: col.width || Math.max(
      col.header.length,
      ...exportData.map(row => String(row[col.header] || '').length).slice(0, 100)
    ) + 2
  }));
  worksheet['!cols'] = columnWidths;

  // Create workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  // Generate buffer and save
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `${filename}.xlsx`);
}

/**
 * Export data to PDF format with a table
 *
 * @param data - Array of objects to export
 * @param filename - Name of the file (without extension)
 * @param title - Title to display at the top of the PDF
 * @param columns - Column configuration for headers
 */
export async function exportToPDF(
  data: Record<string, unknown>[],
  filename: string,
  title: string,
  columns?: ExportColumn[]
): Promise<void> {
  if (!data || data.length === 0) {
    throw new Error('No data to export');
  }

  // Determine columns from data or use provided columns
  const exportColumns: ExportColumn[] = columns || Object.keys(data[0]).map(key => ({
    key,
    header: toTitleCase(key)
  }));

  // Create PDF document (landscape for tables with many columns)
  const doc = new jsPDF({
    orientation: exportColumns.length > 5 ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Add title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 15);

  // Add timestamp
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);
  doc.text(`Total Records: ${data.length}`, 14, 27);

  // Reset text color
  doc.setTextColor(0, 0, 0);

  // Prepare table headers and body
  const tableHeaders = exportColumns.map(col => col.header);
  const tableBody = data.map(row =>
    exportColumns.map(col => String(formatValue(row[col.key])))
  );

  // Generate table using autoTable
  autoTable(doc, {
    head: [tableHeaders],
    body: tableBody,
    startY: 32,
    styles: {
      fontSize: 8,
      cellPadding: 2,
      overflow: 'linebreak',
      halign: 'left'
    },
    headStyles: {
      fillColor: [59, 130, 246], // Blue header
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center'
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250]
    },
    columnStyles: exportColumns.reduce((acc, col, index) => {
      acc[index] = { cellWidth: col.width ? col.width * 0.35 : 'auto' };
      return acc;
    }, {} as Record<number, { cellWidth: number | 'auto' }>),
    margin: { top: 32 },
    didDrawPage: (data) => {
      // Add page numbers
      const pageCount = doc.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Page ${data.pageNumber} of ${pageCount}`,
        doc.internal.pageSize.width / 2,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }
  });

  // Save the PDF
  doc.save(`${filename}.pdf`);
}

/**
 * Get default columns for submissions export
 */
export function getSubmissionsExportColumns(): ExportColumn[] {
  return [
    { key: 'ticket_number', header: 'Ticket Number', width: 20 },
    { key: 'state_code', header: 'State', width: 8 },
    { key: 'environment', header: 'Environment', width: 12 },
    { key: 'period_display', header: 'Period', width: 15 },
    { key: 'status', header: 'Status', width: 12 },
    { key: 'total_records', header: 'Total Records', width: 15 },
    { key: 'quality_score', header: 'Quality Score', width: 12 },
    { key: 'submitted_at', header: 'Submitted', width: 15 },
    { key: 'submitted_by_name', header: 'Submitted By', width: 15 }
  ];
}

/**
 * Get default columns for analytics export
 */
export function getAnalyticsExportColumns(): ExportColumn[] {
  return [
    { key: 'metric', header: 'Metric', width: 25 },
    { key: 'value', header: 'Value', width: 15 },
    { key: 'trend', header: 'Trend', width: 12 },
    { key: 'period', header: 'Period', width: 15 }
  ];
}
