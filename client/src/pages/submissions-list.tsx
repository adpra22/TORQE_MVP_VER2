import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MoreHorizontal,
  Download,
  Eye,
  RefreshCw,
  FileDiff,
  Search,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Loader2,
  FileText,
  Clock,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Trash2
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { getSubmissions } from "@/lib/api";
import { useFilter } from "@/context/FilterContext";
import { BulkActionBar } from "@/components/bulk-action-bar";
import { TableSkeleton } from "@/components/ui/loading-states";
import { EmptyState } from "@/components/ui/empty-state";
import { ExportButton } from "@/components/ui/export-button";
import { getSubmissionsExportColumns } from "@/lib/export";

interface Submission {
  id: string;
  ticket_number: string;
  state_code: string;
  reporting_period_from: string;
  reporting_period_to: string | null;
  period_display: string;
  environment: string;
  submission_type: string;
  sequence_number: number;
  status: string;
  total_records: number | null;
  quality_score: number | null;
  submitted_at: string | null;
  created_at: string;
  submitted_by_name: string | null;
  notes: string | null;
}

interface PaginatedResponse {
  data: Submission[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

type SortField = "ticket_number" | "state_code" | "environment" | "period_display" | "submitted_at" | "total_records" | "quality_score" | "status";
type SortDirection = "asc" | "desc";

export default function SubmissionsList() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pageSize: 20, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sorting state
  const [sortField, setSortField] = useState<SortField>("submitted_at");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Use global filter context
  const { environmentFilter, setEnvironmentFilter, searchQuery, setSearchQuery, getEnvironmentParam } = useFilter();
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Selection state for bulk actions
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Clear selection when data changes (page change, filter change)
  useEffect(() => {
    setSelectedIds(new Set());
  }, [pagination.page, environmentFilter, statusFilter, searchQuery]);

  // Selection helpers
  const isAllSelected = submissions.length > 0 && selectedIds.size === submissions.length;
  const isSomeSelected = selectedIds.size > 0 && selectedIds.size < submissions.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(submissions.map(s => s.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  // Bulk action handlers (mock implementations)
  const handleBulkExport = () => {
    console.log("Export selected:", Array.from(selectedIds));
    alert(`Exporting ${selectedIds.size} submissions...`);
  };

  const handleBulkCompare = () => {
    console.log("Compare selected:", Array.from(selectedIds));
    alert(`Comparing ${selectedIds.size} submissions...`);
  };

  const handleBulkArchive = () => {
    console.log("Archive selected:", Array.from(selectedIds));
    // Disabled - mock only
  };

  // Handle column sort
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  // Get sort icon for column header
  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground/50" />;
    }
    return sortDirection === "asc"
      ? <ArrowUp className="h-3.5 w-3.5 text-primary" />
      : <ArrowDown className="h-3.5 w-3.5 text-primary" />;
  };

  // Sort submissions
  const sortedSubmissions = [...submissions].sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];

    // Handle null values
    if (aVal === null || aVal === undefined) aVal = sortDirection === "asc" ? Infinity : -Infinity;
    if (bVal === null || bVal === undefined) bVal = sortDirection === "asc" ? Infinity : -Infinity;

    // Handle date sorting
    if (sortField === "submitted_at") {
      aVal = new Date(a.submitted_at || a.created_at).getTime();
      bVal = new Date(b.submitted_at || b.created_at).getTime();
    }

    // Handle string sorting
    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    // Handle numeric sorting
    return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
  });

  // Reset to page 1 when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [environmentFilter, statusFilter, searchQuery]);

  // Fetch submissions
  useEffect(() => {
    async function fetchSubmissions() {
      try {
        setIsLoading(true);
        const envParam = getEnvironmentParam();
        const params: any = {
          page: pagination.page,
          pageSize: pagination.pageSize,
        };

        if (envParam) params.environment = envParam;
        if (statusFilter !== "All") params.status = statusFilter.toLowerCase();
        if (searchQuery) params.search = searchQuery;

        const response = await getSubmissions(params);

        if (response.success) {
          const data = response.data as PaginatedResponse;
          setSubmissions(data.data || []);
          setPagination(prev => ({
            ...prev,
            total: data.pagination?.total || 0,
            totalPages: data.pagination?.totalPages || 0,
          }));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load submissions');
      } finally {
        setIsLoading(false);
      }
    }

    fetchSubmissions();
  }, [pagination.page, environmentFilter, statusFilter, searchQuery, getEnvironmentParam]);

  // Calculate stats from current data
  const stats = {
    total: pagination.total,
    completed: submissions.filter(s => s.status === "completed").length,
    processing: submissions.filter(s => s.status === "processing" || s.status === "submitted").length,
    draft: submissions.filter(s => s.status === "draft").length,
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case "processing":
      case "submitted":
        return <Loader2 className="h-4 w-4 text-orange-500 animate-spin" />;
      case "validating":
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case "validation_failed":
        return (
          <span className="relative flex h-4 w-4">
            <span className="absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-30 animate-pulse-slow" />
            <AlertCircle className="relative h-4 w-4 text-red-500" />
          </span>
        );
      case "failed":
        return (
          <span className="relative flex h-4 w-4">
            <span className="absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-30 animate-pulse-slow" />
            <AlertCircle className="relative h-4 w-4 text-destructive" />
          </span>
        );
      case "draft":
        return <Clock className="h-4 w-4 text-muted-foreground" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "completed":
        return "border-emerald-200 bg-emerald-50 text-emerald-700";
      case "processing":
      case "submitted":
        return "border-orange-200 bg-orange-50 text-orange-700";
      case "validating":
        return "border-blue-200 bg-blue-50 text-blue-700";
      case "validation_failed":
        return "border-red-200 bg-red-50 text-red-700";
      case "failed":
        return "border-destructive/20 bg-destructive/10 text-destructive";
      case "draft":
        return "border-gray-200 bg-gray-50 text-gray-700";
      default:
        return "border-amber-200 bg-amber-50 text-amber-700";
    }
  };

  const getStatusDisplayName = (status: string) => {
    switch (status) {
      case "validation_failed":
        return "Validation Failed";
      case "validating":
        return "Validating";
      default:
        return status;
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setEnvironmentFilter("All");
    setStatusFilter("All");
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const hasActiveFilters = searchQuery !== "" || environmentFilter !== "All" || statusFilter !== "All";

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-lg font-medium">Failed to load submissions</p>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Submissions</h1>
          <p className="text-muted-foreground mt-1">Manage and track T-MSIS data file submissions.</p>
        </div>
        <ExportButton
          data={submissions as Record<string, unknown>[]}
          filename="submissions-export"
          title="T-MSIS Submissions"
          columns={getSubmissionsExportColumns()}
          sheetName="Submissions"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="card-interactive" onClick={() => clearFilters()}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <div className="text-2xl font-bold">{pagination.total}</div>
            </div>
            <div className="text-xs text-muted-foreground">Total Submissions</div>
          </CardContent>
        </Card>
        <Card
          className={`card-interactive ${statusFilter === "completed" ? "border-primary shadow-md" : ""}`}
          onClick={() => setStatusFilter(statusFilter === "completed" ? "All" : "completed")}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <div className="text-2xl font-bold">{stats.completed}</div>
            </div>
            <div className="text-xs text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
        <Card
          className={`card-interactive ${statusFilter === "submitted" ? "border-primary shadow-md" : ""}`}
          onClick={() => setStatusFilter(statusFilter === "submitted" ? "All" : "submitted")}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 text-orange-500 animate-spin" />
              <div className="text-2xl font-bold">{stats.processing}</div>
            </div>
            <div className="text-xs text-muted-foreground">Processing</div>
          </CardContent>
        </Card>
        <Card
          className={`card-interactive ${statusFilter === "draft" ? "border-primary shadow-md" : ""}`}
          onClick={() => setStatusFilter(statusFilter === "draft" ? "All" : "draft")}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <div className="text-2xl font-bold">{stats.draft}</div>
            </div>
            <div className="text-xs text-muted-foreground">Draft</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card>
        {/* Filters Bar */}
        <div className="p-4 border-b">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by ticket number or period..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter Dropdowns */}
            <div className="flex flex-wrap gap-2">
              <Select value={environmentFilter} onValueChange={(value) => setEnvironmentFilter(value as "All" | "Production" | "Test")}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Environment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Environments</SelectItem>
                  <SelectItem value="Production">Production</SelectItem>
                  <SelectItem value="Test">Test</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="validating">Validating</SelectItem>
                  <SelectItem value="validation_failed">Validation Failed</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1">
                  <X className="h-4 w-4" /> Clear
                </Button>
              )}
            </div>
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {searchQuery && (
                <Badge variant="secondary" className="gap-1">
                  Search: "{searchQuery}"
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setSearchQuery("")} />
                </Badge>
              )}
              {environmentFilter !== "All" && (
                <Badge variant="secondary" className="gap-1">
                  {environmentFilter}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setEnvironmentFilter("All")} />
                </Badge>
              )}
              {statusFilter !== "All" && (
                <Badge variant="secondary" className="gap-1 capitalize">
                  {statusFilter}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setStatusFilter("All")} />
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Results Count - aria-live for screen reader announcements */}
        <div
          className="px-4 py-2 bg-muted/30 border-b text-sm text-muted-foreground"
          aria-live="polite"
          aria-atomic="true"
        >
          Showing {submissions.length} of {pagination.total} submissions
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12" role="status" aria-label="Loading submissions">
            <Loader2 className="h-8 w-8 animate-spin text-orange-500" aria-hidden="true" />
            <span className="sr-only">Loading submissions...</span>
          </div>
        ) : (
          <Table aria-label="Submissions data table" role="table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[50px]">
                  <Checkbox
                    checked={isAllSelected}
                    indeterminate={isSomeSelected}
                    onCheckedChange={toggleSelectAll}
                    aria-label={isAllSelected ? "Deselect all submissions" : "Select all submissions"}
                  />
                </TableHead>
                <TableHead className="w-[200px]">
                  <button
                    onClick={() => handleSort("ticket_number")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                    aria-label={`Sort by ticket number, currently ${sortField === "ticket_number" ? (sortDirection === "asc" ? "ascending" : "descending") : "unsorted"}`}
                  >
                    Ticket Number
                    {getSortIcon("ticket_number")}
                  </button>
                </TableHead>
                <TableHead className="w-[70px]">
                  <button
                    onClick={() => handleSort("state_code")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                    aria-label={`Sort by state, currently ${sortField === "state_code" ? (sortDirection === "asc" ? "ascending" : "descending") : "unsorted"}`}
                  >
                    State
                    {getSortIcon("state_code")}
                  </button>
                </TableHead>
                <TableHead className="w-[120px]">
                  <button
                    onClick={() => handleSort("environment")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                    aria-label={`Sort by environment, currently ${sortField === "environment" ? (sortDirection === "asc" ? "ascending" : "descending") : "unsorted"}`}
                  >
                    Environment
                    {getSortIcon("environment")}
                  </button>
                </TableHead>
                <TableHead className="w-[140px]">
                  <button
                    onClick={() => handleSort("period_display")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                    aria-label={`Sort by period, currently ${sortField === "period_display" ? (sortDirection === "asc" ? "ascending" : "descending") : "unsorted"}`}
                  >
                    Period
                    {getSortIcon("period_display")}
                  </button>
                </TableHead>
                <TableHead className="w-[140px]">
                  <button
                    onClick={() => handleSort("submitted_at")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                    aria-label={`Sort by submission date, currently ${sortField === "submitted_at" ? (sortDirection === "asc" ? "ascending" : "descending") : "unsorted"}`}
                  >
                    Submitted
                    {getSortIcon("submitted_at")}
                  </button>
                </TableHead>
                <TableHead className="w-[110px] text-right">
                  <button
                    onClick={() => handleSort("total_records")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium ml-auto"
                    aria-label={`Sort by records count, currently ${sortField === "total_records" ? (sortDirection === "asc" ? "ascending" : "descending") : "unsorted"}`}
                  >
                    Records
                    {getSortIcon("total_records")}
                  </button>
                </TableHead>
                <TableHead className="w-[80px] text-right">
                  <button
                    onClick={() => handleSort("quality_score")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium ml-auto"
                    aria-label={`Sort by quality score, currently ${sortField === "quality_score" ? (sortDirection === "asc" ? "ascending" : "descending") : "unsorted"}`}
                  >
                    Score
                    {getSortIcon("quality_score")}
                  </button>
                </TableHead>
                <TableHead className="w-[120px]">
                  <button
                    onClick={() => handleSort("status")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                    aria-label={`Sort by status, currently ${sortField === "status" ? (sortDirection === "asc" ? "ascending" : "descending") : "unsorted"}`}
                  >
                    Status
                    {getSortIcon("status")}
                  </button>
                </TableHead>
                <TableHead className="w-[50px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedSubmissions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-12 text-muted-foreground">
                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No submissions found.</p>
                    {hasActiveFilters && (
                      <Button variant="link" onClick={clearFilters} className="mt-2">
                        Clear all filters
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                sortedSubmissions.map((sub) => (
                  <TableRow
                    key={sub.id}
                    className={`group transition-colors ${
                      selectedIds.has(sub.id)
                        ? "bg-primary/5 hover:bg-primary/10"
                        : ""
                    }`}
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.has(sub.id)}
                        onCheckedChange={() => toggleSelectOne(sub.id)}
                        aria-label={`Select submission ${sub.ticket_number}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <Link href={`/submissions/${sub.ticket_number}`}>
                          <span className="text-primary font-medium hover:underline cursor-pointer">
                            {sub.ticket_number}
                          </span>
                        </Link>
                        {sub.sequence_number > 1 && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <RefreshCw className="h-3 w-3" /> Sequence #{sub.sequence_number}
                          </span>
                        )}
                        {sub.notes && (
                          <span className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                            {sub.notes}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{sub.state_code}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={sub.environment === "P" || sub.environment === "Production"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                        }
                      >
                        {sub.environment === "P" ? "Production" : sub.environment === "T" ? "Test" : sub.environment}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{sub.period_display}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">
                          {sub.submitted_at ? format(new Date(sub.submitted_at), 'MMM d, yyyy') : format(new Date(sub.created_at), 'MMM d, yyyy')}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(sub.submitted_at || sub.created_at), { addSuffix: true })}
                        </span>
                        {sub.submitted_by_name && (
                          <span className="text-xs text-muted-foreground">by {sub.submitted_by_name}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {sub.total_records ? sub.total_records.toLocaleString() : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      {sub.quality_score ? (
                        <span className={`font-bold ${
                          sub.quality_score >= 95 ? 'text-emerald-600' :
                          sub.quality_score >= 90 ? 'text-blue-600' :
                          sub.quality_score >= 80 ? 'text-amber-600' :
                          'text-destructive'
                        }`}>
                          {sub.quality_score}%
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`gap-1.5 capitalize ${getStatusBadgeClass(sub.status)}`}>
                        {getStatusIcon(sub.status)}
                        {getStatusDisplayName(sub.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label={`Actions for submission ${sub.ticket_number}`}
                            aria-haspopup="menu"
                          >
                            <span className="sr-only">Open actions menu for {sub.ticket_number}</span>
                            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48" role="menu">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <Link href={`/submissions/${sub.ticket_number}`}>
                            <DropdownMenuItem className="cursor-pointer">
                              <Eye className="mr-2 h-4 w-4" /> View Details
                            </DropdownMenuItem>
                          </Link>
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => {
                              toast.info("Compare feature", {
                                description: "Select another submission to compare with " + sub.ticket_number
                              });
                            }}
                          >
                            <FileDiff className="mr-2 h-4 w-4" /> Compare
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => {
                              toast.promise(
                                new Promise((resolve) => setTimeout(resolve, 1500)),
                                {
                                  loading: "Generating report...",
                                  success: `Report for ${sub.ticket_number} exported successfully`,
                                  error: "Failed to export report",
                                }
                              );
                            }}
                          >
                            <Download className="mr-2 h-4 w-4" /> Export Report
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {(sub.status === "failed" || sub.status === "validation_failed") && (
                            <Link href={sub.status === "validation_failed" ? `/submissions/${sub.ticket_number}` : "/submissions/new"}>
                              <DropdownMenuItem className="cursor-pointer text-primary">
                                <RefreshCw className="mr-2 h-4 w-4" /> {sub.status === "validation_failed" ? "Fix Validation" : "Resubmit"}
                              </DropdownMenuItem>
                            </Link>
                          )}
                          {sub.status === "draft" && (
                            <DropdownMenuItem
                              className="cursor-pointer text-destructive focus:text-destructive"
                              onClick={() => {
                                toast.warning(`Delete ${sub.ticket_number}?`, {
                                  description: "This action cannot be undone. The draft submission will be permanently deleted.",
                                  action: {
                                    label: "Delete",
                                    onClick: () => {
                                      toast.promise(
                                        new Promise((resolve) => setTimeout(resolve, 1000)),
                                        {
                                          loading: "Deleting submission...",
                                          success: `${sub.ticket_number} has been deleted`,
                                          error: "Failed to delete submission",
                                        }
                                      );
                                    },
                                  },
                                  cancel: {
                                    label: "Cancel",
                                    onClick: () => {},
                                  },
                                });
                              }}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Delete Draft
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}

        {/* Pagination */}
        {submissions.length > 0 && (
          <div className="p-4 border-t flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              Page {pagination.page} of {pagination.totalPages || 1} ({pagination.total} total)
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Bottom padding to account for BulkActionBar when visible */}
      {selectedIds.size > 0 && <div className="h-20" />}

      {/* Bulk Action Bar */}
      <BulkActionBar
        selectedCount={selectedIds.size}
        onClearSelection={clearSelection}
        onExport={handleBulkExport}
        onCompare={handleBulkCompare}
        onArchive={handleBulkArchive}
      />
    </div>
  );
}
