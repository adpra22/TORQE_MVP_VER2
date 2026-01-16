import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import { Download, FileSpreadsheet, FileText, Loader2, ChevronDown } from "lucide-react";
import { exportToExcel, exportToPDF, type ExportColumn } from "@/lib/export";

export interface ExportButtonProps {
  /** Data to export - array of objects */
  data: Record<string, unknown>[];
  /** Base filename for exported files (without extension) */
  filename: string;
  /** Title for PDF export */
  title: string;
  /** Column configuration for export */
  columns?: ExportColumn[];
  /** Sheet name for Excel export */
  sheetName?: string;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Button variant */
  variant?: "default" | "outline" | "secondary" | "ghost";
  /** Button size */
  size?: "default" | "sm" | "lg" | "icon";
  /** Additional class names */
  className?: string;
}

export function ExportButton({
  data,
  filename,
  title,
  columns,
  sheetName = "Export",
  disabled = false,
  variant = "outline",
  size = "default",
  className
}: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<"excel" | "pdf" | null>(null);

  const handleExportExcel = async () => {
    if (!data || data.length === 0) {
      console.warn("No data to export");
      return;
    }

    setIsExporting(true);
    setExportType("excel");

    try {
      await exportToExcel(data, filename, sheetName, columns);
    } catch (error) {
      console.error("Excel export failed:", error);
    } finally {
      setIsExporting(false);
      setExportType(null);
    }
  };

  const handleExportPDF = async () => {
    if (!data || data.length === 0) {
      console.warn("No data to export");
      return;
    }

    setIsExporting(true);
    setExportType("pdf");

    try {
      await exportToPDF(data, filename, title, columns);
    } catch (error) {
      console.error("PDF export failed:", error);
    } finally {
      setIsExporting(false);
      setExportType(null);
    }
  };

  const isDisabled = disabled || !data || data.length === 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          disabled={isDisabled || isExporting}
          className={className}
        >
          {isExporting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Export
              <ChevronDown className="h-3 w-3 ml-1 opacity-70" />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Export Format</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleExportExcel}
          disabled={isExporting}
          className="cursor-pointer"
        >
          <FileSpreadsheet className="mr-2 h-4 w-4 text-green-600" />
          <div className="flex flex-col">
            <span>Excel (.xlsx)</span>
            {isExporting && exportType === "excel" && (
              <span className="text-xs text-muted-foreground">Exporting...</span>
            )}
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleExportPDF}
          disabled={isExporting}
          className="cursor-pointer"
        >
          <FileText className="mr-2 h-4 w-4 text-red-600" />
          <div className="flex flex-col">
            <span>PDF (.pdf)</span>
            {isExporting && exportType === "pdf" && (
              <span className="text-xs text-muted-foreground">Exporting...</span>
            )}
          </div>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <div className="px-2 py-1.5 text-xs text-muted-foreground">
          {data?.length || 0} record{data?.length !== 1 ? "s" : ""} to export
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
