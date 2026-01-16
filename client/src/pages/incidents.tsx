import { useState, useEffect } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  AlertTriangle,
  AlertCircle,
  Loader2,
  Clock,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  XCircle,
  User,
  ExternalLink,
  Plus,
  BarChart3,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { IncidentForm } from "@/components/incidents";

type IncidentStatus = "open" | "in_progress" | "pending" | "resolved" | "closed" | "cancelled";
type IncidentSeverity = "Critical" | "High" | "Medium" | "Low";

interface Incident {
  id: string;
  incident_number: string;
  title: string;
  description: string | null;
  category: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  priority: string;
  assigned_to: string | null;
  assigned_to_name: string | null;
  reporter_name: string | null;
  external_key: string | null;
  external_url: string | null;
  measure_id: string | null;
  file_type: string | null;
  oba_category: string | null;
  due_date: string | null;
  sla_breach: boolean;
  created_at: string;
  updated_at: string;
}

interface IncidentStats {
  total: number;
  open: number;
  in_progress: number;
  resolved: number;
  by_severity: Record<string, number>;
  sla_breached: number;
  avg_resolution_hours: number;
}

type SortField = "incident_number" | "title" | "severity" | "status" | "assigned_to_name" | "created_at" | "due_date";
type SortDirection = "asc" | "desc";

const STATUS_CONFIG: Record<IncidentStatus, { icon: any; label: string; className: string }> = {
  open: { icon: AlertTriangle, label: "Open", className: "bg-red-50 text-red-700 border-red-200" },
  in_progress: { icon: Clock, label: "In Progress", className: "bg-blue-50 text-blue-700 border-blue-200" },
  pending: { icon: Clock, label: "Pending", className: "bg-amber-50 text-amber-700 border-amber-200" },
  resolved: { icon: CheckCircle2, label: "Resolved", className: "bg-green-50 text-green-700 border-green-200" },
  closed: { icon: CheckCircle2, label: "Closed", className: "bg-muted text-muted-foreground border-border" },
  cancelled: { icon: XCircle, label: "Cancelled", className: "bg-muted text-muted-foreground border-border" },
};

const SEVERITY_CONFIG: Record<IncidentSeverity, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High: "bg-orange-100 text-orange-700 border-orange-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
  Low: "bg-blue-100 text-blue-700 border-blue-200",
};

export default function IncidentsPage() {
  const [, navigate] = useLocation();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [stats, setStats] = useState<IncidentStats | null>(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pageSize: 20, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [fileTypeFilter, setFileTypeFilter] = useState<string>("all");

  // Sort state
  const [sortField, setSortField] = useState<SortField>("created_at");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Form modal state
  const [formOpen, setFormOpen] = useState(false);

  // Fetch incidents
  useEffect(() => {
    async function fetchIncidents() {
      try {
        setIsLoading(true);
        const params = new URLSearchParams();
        params.set("page", pagination.page.toString());
        params.set("pageSize", pagination.pageSize.toString());
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (severityFilter !== "all") params.set("severity", severityFilter);
        if (fileTypeFilter !== "all") params.set("file_type", fileTypeFilter);
        if (searchQuery) params.set("search", searchQuery);

        const response = await fetch(`${API_BASE_URL}/incidents?${params}`);
        const data = await response.json();

        if (data.success) {
          setIncidents(data.data || []);
          setPagination(prev => ({
            ...prev,
            total: data.pagination?.total || 0,
            totalPages: data.pagination?.totalPages || 0,
          }));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load incidents");
      } finally {
        setIsLoading(false);
      }
    }

    fetchIncidents();
  }, [pagination.page, statusFilter, severityFilter, fileTypeFilter, searchQuery]);

  // Fetch stats
  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch(`${API_BASE_URL}/incidents/stats`);
        const data = await response.json();
        if (data.success) {
          setStats(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch stats:", err);
      }
    }
    fetchStats();
  }, [incidents]);

  // Sort handler
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground/50" />;
    }
    return sortDirection === "asc"
      ? <ArrowUp className="h-3.5 w-3.5 text-primary" />
      : <ArrowDown className="h-3.5 w-3.5 text-primary" />;
  };

  // Sort incidents
  const sortedIncidents = [...incidents].sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];

    if (aVal === null || aVal === undefined) aVal = sortDirection === "asc" ? "" : "zzz";
    if (bVal === null || bVal === undefined) bVal = sortDirection === "asc" ? "" : "zzz";

    if (sortField === "created_at" || sortField === "due_date") {
      aVal = new Date(aVal || 0).getTime();
      bVal = new Date(bVal || 0).getTime();
    }

    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }

    return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setSeverityFilter("all");
    setFileTypeFilter("all");
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const hasActiveFilters = searchQuery !== "" || statusFilter !== "all" || severityFilter !== "all" || fileTypeFilter !== "all";

  const handleCreateIncident = async (formData: any) => {
    const response = await fetch(`${API_BASE_URL}/incidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || "Failed to create incident");
    }

    setIncidents(prev => [data.data, ...prev]);
    toast.success("Incident created", { description: data.data.incident_number });
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-lg font-medium">Failed to load incidents</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Incidents</h1>
          <p className="text-muted-foreground mt-1">Track and manage data quality incidents and issues.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/incidents/analytics">
            <Button variant="outline">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
          </Link>
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Incident
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="card-interactive" onClick={() => clearFilters()}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-primary" />
              <div className="text-2xl font-bold">{stats?.total || 0}</div>
            </div>
            <div className="text-xs text-muted-foreground">Total Incidents</div>
          </CardContent>
        </Card>
        <Card
          className={cn("card-interactive", statusFilter === "open" && "border-primary shadow-md")}
          onClick={() => setStatusFilter(statusFilter === "open" ? "all" : "open")}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <div className="text-2xl font-bold">{stats?.open || 0}</div>
            </div>
            <div className="text-xs text-muted-foreground">Open</div>
          </CardContent>
        </Card>
        <Card
          className={cn("card-interactive", statusFilter === "in_progress" && "border-primary shadow-md")}
          onClick={() => setStatusFilter(statusFilter === "in_progress" ? "all" : "in_progress")}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              <div className="text-2xl font-bold">{stats?.in_progress || 0}</div>
            </div>
            <div className="text-xs text-muted-foreground">In Progress</div>
          </CardContent>
        </Card>
        <Card
          className={cn("card-interactive", statusFilter === "resolved" && "border-primary shadow-md")}
          onClick={() => setStatusFilter(statusFilter === "resolved" ? "all" : "resolved")}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <div className="text-2xl font-bold">{stats?.resolved || 0}</div>
            </div>
            <div className="text-xs text-muted-foreground">Resolved</div>
          </CardContent>
        </Card>
        <Card className="card-interactive">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-500" />
              <div className="text-2xl font-bold">{stats?.sla_breached || 0}</div>
            </div>
            <div className="text-xs text-muted-foreground">SLA Breached</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card>
        {/* Filters Bar */}
        <div className="p-4 border-b">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search incidents..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>

              <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="File Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Files</SelectItem>
                  <SelectItem value="ELG">Eligibility</SelectItem>
                  <SelectItem value="CLT">Claims LT</SelectItem>
                  <SelectItem value="CIP">Claims IP</SelectItem>
                  <SelectItem value="COT">Claims OT</SelectItem>
                  <SelectItem value="CRX">Claims RX</SelectItem>
                  <SelectItem value="PRV">Provider</SelectItem>
                  <SelectItem value="MCR">Managed Care</SelectItem>
                  <SelectItem value="TPL">TPL</SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1">
                  <X className="h-4 w-4" /> Clear
                </Button>
              )}
            </div>
          </div>

          {hasActiveFilters && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {searchQuery && (
                <Badge variant="secondary" className="gap-1">
                  Search: "{searchQuery}"
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setSearchQuery("")} />
                </Badge>
              )}
              {statusFilter !== "all" && (
                <Badge variant="secondary" className="gap-1 capitalize">
                  {statusFilter.replace("_", " ")}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setStatusFilter("all")} />
                </Badge>
              )}
              {severityFilter !== "all" && (
                <Badge variant="secondary" className="gap-1">
                  {severityFilter}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setSeverityFilter("all")} />
                </Badge>
              )}
              {fileTypeFilter !== "all" && (
                <Badge variant="secondary" className="gap-1">
                  {fileTypeFilter}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setFileTypeFilter("all")} />
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="px-4 py-2 bg-muted/30 border-b text-sm text-muted-foreground">
          Showing {incidents.length} of {pagination.total} incidents
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[140px]">
                  <button
                    onClick={() => handleSort("incident_number")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                  >
                    Incident #
                    {getSortIcon("incident_number")}
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    onClick={() => handleSort("title")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                  >
                    Title
                    {getSortIcon("title")}
                  </button>
                </TableHead>
                <TableHead className="w-[100px]">
                  <button
                    onClick={() => handleSort("severity")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                  >
                    Severity
                    {getSortIcon("severity")}
                  </button>
                </TableHead>
                <TableHead className="w-[120px]">
                  <button
                    onClick={() => handleSort("status")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                  >
                    Status
                    {getSortIcon("status")}
                  </button>
                </TableHead>
                <TableHead className="w-[140px]">
                  <button
                    onClick={() => handleSort("assigned_to_name")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                  >
                    Assigned To
                    {getSortIcon("assigned_to_name")}
                  </button>
                </TableHead>
                <TableHead className="w-[120px]">
                  <button
                    onClick={() => handleSort("created_at")}
                    className="flex items-center gap-1.5 hover:text-foreground transition-colors font-medium"
                  >
                    Created
                    {getSortIcon("created_at")}
                  </button>
                </TableHead>
                <TableHead className="w-[100px]">External</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedIncidents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    <AlertTriangle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No incidents found.</p>
                    {hasActiveFilters && (
                      <Button variant="link" onClick={clearFilters} className="mt-2">
                        Clear all filters
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                sortedIncidents.map((incident) => {
                  const statusConfig = STATUS_CONFIG[incident.status];
                  const StatusIcon = statusConfig.icon;

                  return (
                    <TableRow
                      key={incident.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => navigate(`/incidents/${incident.id}`)}
                    >
                      <TableCell>
                        <div className="flex flex-col">
                          <code className="text-sm font-mono text-primary">
                            {incident.incident_number}
                          </code>
                          {incident.measure_id && (
                            <span className="text-xs text-muted-foreground">{incident.measure_id}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium line-clamp-1">{incident.title}</span>
                          {incident.file_type && (
                            <Badge variant="outline" className="w-fit mt-1 text-xs">
                              {incident.file_type}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn(SEVERITY_CONFIG[incident.severity])}>
                          {incident.severity}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn(statusConfig.className, "gap-1")}>
                          <StatusIcon className="h-3 w-3" />
                          {statusConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {incident.assigned_to_name ? (
                          <div className="flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="text-sm">{incident.assigned_to_name}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-amber-600">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm">
                            {format(new Date(incident.created_at), "MMM d, yyyy")}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(incident.created_at), { addSuffix: true })}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        {incident.external_key && incident.external_url ? (
                          <a
                            href={incident.external_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-sm text-primary hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            {incident.external_key}
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}

        {/* Pagination */}
        {incidents.length > 0 && (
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

      {/* Create Incident Form */}
      <IncidentForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreateIncident}
      />
    </div>
  );
}
