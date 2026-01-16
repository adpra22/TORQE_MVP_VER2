import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CheckCircle2
} from "lucide-react";
import { OBA_CATEGORIES, FILE_TYPES, type ErrantRecord } from "@/lib/mockMeasures";

export interface MeasureResult {
  id: string;
  rule_code: string;
  rule_name: string;
  description?: string;
  file_type?: string;
  priority?: "Critical" | "High" | "Medium" | "Low";
  oba_category?: string;
  claim_category?: string;
  tpi_indicator?: string;
  numerator: number;
  denominator: number;
  measure_value: number;
  threshold_min: number;
  threshold_max: number;
  status: string;
  status_detail?: "Out of Range" | "Near Threshold" | "In Range";
  errant_count: number;
  change_from_last_period?: number;
  history?: number[];
  history_status?: boolean[];
  history_labels?: string[];
  sample_errant_records?: ErrantRecord[];
  total_errant_records?: number;
}

interface MeasuresTableProps {
  measureResults: MeasureResult[];
  onMeasureClick?: (measure: MeasureResult) => void;
}

export function MeasuresTable({ measureResults, onMeasureClick }: MeasuresTableProps) {
  // Filter state
  const [measureSearch, setMeasureSearch] = useState("");
  const [measureStatusFilter, setMeasureStatusFilter] = useState<string>("Failed");
  const [measurePriorityFilter, setMeasurePriorityFilter] = useState<string>("all");
  const [measureFileFilter, setMeasureFileFilter] = useState<string>("all");
  const [measureCategoryFilter, setMeasureCategoryFilter] = useState<string>("all");

  // Sorting state
  const [measureSortColumn, setMeasureSortColumn] = useState<string>("priority");
  const [measureSortDirection, setMeasureSortDirection] = useState<"asc" | "desc">("desc");

  if (!measureResults || measureResults.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No measure results available yet</p>
      </div>
    );
  }

  // Filter measures based on search and filter criteria
  const filteredMeasures = measureResults.filter(m => {
    const matchesSearch = measureSearch === "" ||
      m.rule_code.toLowerCase().includes(measureSearch.toLowerCase()) ||
      m.rule_name.toLowerCase().includes(measureSearch.toLowerCase()) ||
      (m.description && m.description.toLowerCase().includes(measureSearch.toLowerCase()));
    const matchesStatus = measureStatusFilter === "all" || m.status === measureStatusFilter;
    const matchesPriority = measurePriorityFilter === "all" || m.priority === measurePriorityFilter;
    const matchesFile = measureFileFilter === "all" || m.file_type === measureFileFilter;
    const matchesCategory = measureCategoryFilter === "all" || m.oba_category === measureCategoryFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesFile && matchesCategory;
  });

  // Count by status for filtered results
  const filteredCounts = {
    failed: filteredMeasures.filter(m => m.status === "Failed").length,
    flagged: filteredMeasures.filter(m => m.status === "Flagged").length,
    passed: filteredMeasures.filter(m => m.status === "Passed").length,
  };

  // Priority order for sorting
  const priorityOrder: Record<string, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };
  const statusOrder: Record<string, number> = { Failed: 3, Flagged: 2, Passed: 1 };

  // Sort filtered measures
  const sortedMeasures = [...filteredMeasures].sort((a, b) => {
    let comparison = 0;
    switch (measureSortColumn) {
      case "rule_code":
        comparison = (a.rule_code || "").localeCompare(b.rule_code || "");
        break;
      case "rule_name":
        comparison = (a.rule_name || "").localeCompare(b.rule_name || "");
        break;
      case "file_type":
        comparison = (a.file_type || "").localeCompare(b.file_type || "");
        break;
      case "priority":
        comparison = (priorityOrder[a.priority || "Low"] || 0) - (priorityOrder[b.priority || "Low"] || 0);
        break;
      case "oba_category":
        comparison = (a.oba_category || "").localeCompare(b.oba_category || "");
        break;
      case "measure_value":
        comparison = (a.measure_value || 0) - (b.measure_value || 0);
        break;
      case "status":
        comparison = (statusOrder[a.status] || 0) - (statusOrder[b.status] || 0);
        break;
      default:
        comparison = 0;
    }
    return measureSortDirection === "asc" ? comparison : -comparison;
  });

  // Handle sort column click
  const handleSort = (column: string) => {
    if (measureSortColumn === column) {
      setMeasureSortDirection(measureSortDirection === "asc" ? "desc" : "asc");
    } else {
      setMeasureSortColumn(column);
      setMeasureSortDirection("desc");
    }
  };

  // Sortable header component
  const SortableHeader = ({ column, children, className = "" }: { column: string; children: React.ReactNode; className?: string }) => (
    <TableHead
      className={`cursor-pointer hover:bg-muted/80 select-none ${className}`}
      onClick={() => handleSort(column)}
    >
      <div className="flex items-center gap-1">
        {children}
        {measureSortColumn === column ? (
          measureSortDirection === "asc" ? (
            <ArrowUp className="h-3 w-3" />
          ) : (
            <ArrowDown className="h-3 w-3" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-30" />
        )}
      </div>
    </TableHead>
  );

  // History status pills component (X = out of range, checkmark = in range)
  const HistoryPills = ({ historyStatus }: { historyStatus?: boolean[] }) => {
    if (!historyStatus || historyStatus.length === 0) {
      return <span className="text-muted-foreground text-xs">{"\u2014"}</span>;
    }

    return (
      <div className="flex items-center gap-0.5">
        {historyStatus.map((inRange, i) => (
          <span
            key={i}
            className={`text-xs font-bold ${inRange ? 'text-emerald-500' : 'text-red-500'}`}
            title={`Period ${i + 1}: ${inRange ? 'In Range' : 'Out of Range'}`}
          >
            {inRange ? '\u2713' : '\u2717'}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by Measure ID or Name..."
            value={measureSearch}
            onChange={(e) => setMeasureSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          <Select value={measureStatusFilter} onValueChange={setMeasureStatusFilter}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Failed">Failed</SelectItem>
              <SelectItem value="Flagged">Flagged</SelectItem>
              <SelectItem value="Passed">Passed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={measurePriorityFilter} onValueChange={setMeasurePriorityFilter}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="Critical">Critical</SelectItem>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select value={measureFileFilter} onValueChange={setMeasureFileFilter}>
            <SelectTrigger className="w-[110px]">
              <SelectValue placeholder="File" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Files</SelectItem>
              {FILE_TYPES.map(ft => (
                <SelectItem key={ft} value={ft}>{ft}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={measureCategoryFilter} onValueChange={setMeasureCategoryFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {OBA_CATEGORIES.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Line */}
      <div className="flex items-center justify-between text-sm border-b pb-3">
        <div className="text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filteredMeasures.length}</span> of {measureResults.length} measures
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            <span className="text-red-600 font-medium">{filteredCounts.failed} Failed</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span className="text-amber-600 font-medium">{filteredCounts.flagged} Flagged</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-emerald-600 font-medium">{filteredCounts.passed} Passed</span>
          </span>
        </div>
      </div>

      {/* Measures Table */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <SortableHeader column="rule_code" className="w-[110px]">Measure ID</SortableHeader>
              <SortableHeader column="rule_name" className="min-w-[200px]">Measure Name</SortableHeader>
              <SortableHeader column="file_type" className="w-[60px]">File</SortableHeader>
              <SortableHeader column="priority" className="w-[80px]">Priority</SortableHeader>
              <SortableHeader column="oba_category" className="w-[150px]">OBA Category</SortableHeader>
              <SortableHeader column="measure_value" className="text-right w-[80px]">Value</SortableHeader>
              <TableHead className="text-right w-[100px]">Target</TableHead>
              <SortableHeader column="status" className="w-[100px]">Status</SortableHeader>
              <TableHead className="w-[90px]">History</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedMeasures.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                  No measures match your filters
                </TableCell>
              </TableRow>
            ) : (
              sortedMeasures.map(measure => {
                const isClickable = (measure.status === "Failed" || measure.status === "Flagged") && (measure.errant_count || 0) > 0;
                return (
                  <TableRow
                    key={measure.id}
                    className={`${
                      measure.status === "Failed" ? "bg-red-50/30" :
                      measure.status === "Flagged" ? "bg-amber-50/30" : ""
                    } ${isClickable ? "cursor-pointer hover:bg-muted/50 transition-colors" : ""}`}
                    onClick={() => isClickable && onMeasureClick?.(measure)}
                  >
                    <TableCell className="font-mono text-xs font-medium">{measure.rule_code}</TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{measure.rule_name}</div>
                      {measure.description && (
                        <div className="text-xs text-muted-foreground truncate max-w-[300px]" title={measure.description}>
                          {measure.description}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[10px] font-bold">
                        {measure.file_type || "\u2014"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          measure.priority === "Critical" ? "bg-red-100 text-red-700 border-red-200" :
                          measure.priority === "High" ? "bg-orange-100 text-orange-700 border-orange-200" :
                          measure.priority === "Medium" ? "bg-amber-100 text-amber-700 border-amber-200" :
                          "bg-blue-100 text-blue-700 border-blue-200"
                        }`}
                      >
                        {measure.priority || "\u2014"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {measure.oba_category || "\u2014"}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={`font-mono font-bold ${
                        measure.status === "Failed" ? "text-red-600" :
                        measure.status === "Flagged" ? "text-amber-600" :
                        "text-emerald-600"
                      }`}>
                        {Number(measure.measure_value || 0).toFixed(2)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-muted-foreground">
                      {measure.threshold_min}% - {measure.threshold_max}%
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          measure.status === "Failed" ? "bg-red-100 text-red-700 border-red-200" :
                          measure.status === "Flagged" ? "bg-amber-100 text-amber-700 border-amber-200" :
                          "bg-emerald-100 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {measure.status_detail || measure.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <HistoryPills historyStatus={measure.history_status} />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer info */}
      <div className="text-xs text-muted-foreground">
        Click on Failed or Flagged measures to view errant records details
      </div>
    </div>
  );
}
