import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChevronLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Filter,
  RefreshCw,
  Inbox,
  AlertTriangle,
} from "lucide-react";
import { ChangeRequestCard, ApprovalDialog } from "@/components/workflow";
import { useToast } from "@/hooks/use-toast";

type Status = "pending" | "approved" | "rejected" | "cancelled" | "applied";
type ConfigSection = "measures" | "state_config" | "notifications" | "users";

interface ChangeRequest {
  id: string;
  config_section: ConfigSection;
  config_key: string | null;
  current_value: any;
  proposed_value: any;
  change_summary: string;
  justification: string | null;
  requester_name: string;
  requester_email: string;
  requested_at: string;
  status: Status;
  reviewer_name: string | null;
  reviewed_at: string | null;
  review_notes: string | null;
  priority: "low" | "normal" | "high" | "urgent";
}

interface WorkflowStats {
  totalPending: number;
  totalApproved: number;
  totalRejected: number;
  myPending: number;
  awaitingMyApproval: number;
  bySection: Record<string, { pending: number; approved: number; rejected: number }>;
}

const SECTION_LABELS: Record<ConfigSection, string> = {
  measures: "Measures",
  state_config: "State Config",
  notifications: "Notifications",
  users: "Users",
};

// Mock data for development
const mockRequests: ChangeRequest[] = [
  {
    id: "cr-001",
    config_section: "measures",
    config_key: "measure.ELG001.threshold",
    current_value: { threshold_min: 95, threshold_max: 100 },
    proposed_value: { threshold_min: 90, threshold_max: 100 },
    change_summary: "Lower ELG001 threshold to 90%",
    justification: "Source system migration causing temporary data quality dip",
    requester_name: "John Smith",
    requester_email: "john.smith@state.gov",
    requested_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: "pending",
    reviewer_name: null,
    reviewed_at: null,
    review_notes: null,
    priority: "high",
  },
  {
    id: "cr-002",
    config_section: "state_config",
    config_key: "state.NC.deadline",
    current_value: { days_after_period: 30 },
    proposed_value: { days_after_period: 45 },
    change_summary: "Extend NC submission deadline to 45 days",
    justification: "Holiday schedule adjustment",
    requester_name: "Sarah Johnson",
    requester_email: "sarah.j@amida.com",
    requested_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    status: "pending",
    reviewer_name: null,
    reviewed_at: null,
    review_notes: null,
    priority: "normal",
  },
  {
    id: "cr-003",
    config_section: "notifications",
    config_key: "notifications.critical.recipients",
    current_value: ["admin@amida.com"],
    proposed_value: ["admin@amida.com", "ops@amida.com"],
    change_summary: "Add ops team to critical alerts",
    justification: "Improve incident response coverage",
    requester_name: "Mike Chen",
    requester_email: "mike.chen@amida.com",
    requested_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "approved",
    reviewer_name: "Admin User",
    reviewed_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    review_notes: "Good addition for coverage",
    priority: "normal",
  },
  {
    id: "cr-004",
    config_section: "measures",
    config_key: "measure.CLM002.threshold",
    current_value: { threshold_min: 80, threshold_max: 100 },
    proposed_value: { threshold_min: 70, threshold_max: 100 },
    change_summary: "Reduce CLM002 threshold to 70%",
    justification: null,
    requester_name: "Jane Doe",
    requester_email: "jane.doe@state.gov",
    requested_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "rejected",
    reviewer_name: "Admin User",
    reviewed_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    review_notes: "Threshold too low, would mask significant data issues",
    priority: "low",
  },
];

const mockStats: WorkflowStats = {
  totalPending: 2,
  totalApproved: 1,
  totalRejected: 1,
  myPending: 0,
  awaitingMyApproval: 2,
  bySection: {
    measures: { pending: 1, approved: 0, rejected: 1 },
    state_config: { pending: 1, approved: 0, rejected: 0 },
    notifications: { pending: 0, approved: 1, rejected: 0 },
  },
};

export default function ChangeRequestsPage() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<ChangeRequest[]>(mockRequests);
  const [stats, setStats] = useState<WorkflowStats>(mockStats);
  const [activeTab, setActiveTab] = useState("pending");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(false);

  // Approval dialog state
  const [approvalDialog, setApprovalDialog] = useState<{
    open: boolean;
    type: "approve" | "reject";
    request: ChangeRequest | null;
  }>({
    open: false,
    type: "approve",
    request: null,
  });

  const filteredRequests = requests.filter((req) => {
    // Filter by tab
    if (activeTab === "pending" && req.status !== "pending") return false;
    if (activeTab === "reviewed" && req.status === "pending") return false;

    // Filter by section
    if (sectionFilter !== "all" && req.config_section !== sectionFilter) return false;

    return true;
  });

  const handleApprove = (request: ChangeRequest) => {
    setApprovalDialog({ open: true, type: "approve", request });
  };

  const handleReject = (request: ChangeRequest) => {
    setApprovalDialog({ open: true, type: "reject", request });
  };

  const handleConfirmAction = async (notes: string) => {
    if (!approvalDialog.request) return;

    const { type, request } = approvalDialog;

    // In real implementation, call API
    // await fetch(`/api/workflow/change-requests/${request.id}/${type}`, {
    //   method: 'POST',
    //   body: JSON.stringify({ notes }),
    // });

    // Update local state
    setRequests((prev) =>
      prev.map((r) =>
        r.id === request.id
          ? {
              ...r,
              status: type === "approve" ? "approved" : "rejected",
              review_notes: notes,
              reviewed_at: new Date().toISOString(),
              reviewer_name: "Current User",
            }
          : r
      )
    );

    // Update stats
    setStats((prev) => ({
      ...prev,
      totalPending: prev.totalPending - 1,
      [type === "approve" ? "totalApproved" : "totalRejected"]:
        prev[type === "approve" ? "totalApproved" : "totalRejected"] + 1,
      awaitingMyApproval: prev.awaitingMyApproval - 1,
    }));

    toast({
      title: type === "approve" ? "Request Approved" : "Request Rejected",
      description: `The change request has been ${type === "approve" ? "approved" : "rejected"}.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header with Breadcrumb */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link href="/admin" className="hover:text-foreground">
              Admin
            </Link>
            <ChevronLeft className="h-4 w-4 rotate-180" />
            <span className="text-foreground">Change Requests</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Change Requests</h1>
          <p className="text-muted-foreground mt-1">
            Review and approve configuration changes.
          </p>
        </div>
        <Button variant="outline" className="gap-2" onClick={() => setIsLoading(true)}>
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-50">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalPending}</p>
                <p className="text-sm text-muted-foreground">Pending Review</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-50">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.awaitingMyApproval}</p>
                <p className="text-sm text-muted-foreground">Awaiting Your Approval</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-50">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalApproved}</p>
                <p className="text-sm text-muted-foreground">Approved</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-50">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalRejected}</p>
                <p className="text-sm text-muted-foreground">Rejected</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Configuration Changes</CardTitle>
              <CardDescription>
                All pending and reviewed configuration change requests
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={sectionFilter} onValueChange={setSectionFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="All Sections" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  {Object.entries(SECTION_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="pending" className="gap-2">
                <Clock className="h-4 w-4" />
                Pending
                {stats.totalPending > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {stats.totalPending}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="reviewed" className="gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Reviewed
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-3">
              {filteredRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Inbox className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium">No pending requests</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    All change requests have been reviewed.
                  </p>
                </div>
              ) : (
                filteredRequests.map((request) => (
                  <ChangeRequestCard
                    key={request.id}
                    request={request}
                    onApprove={() => handleApprove(request)}
                    onReject={() => handleReject(request)}
                    showActions={true}
                  />
                ))
              )}
            </TabsContent>

            <TabsContent value="reviewed" className="space-y-3">
              {filteredRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Inbox className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium">No reviewed requests</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Reviewed requests will appear here.
                  </p>
                </div>
              ) : (
                filteredRequests.map((request) => (
                  <ChangeRequestCard
                    key={request.id}
                    request={request}
                    showActions={false}
                  />
                ))
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Approval Dialog */}
      <ApprovalDialog
        open={approvalDialog.open}
        onOpenChange={(open) =>
          setApprovalDialog((prev) => ({ ...prev, open }))
        }
        actionType={approvalDialog.type}
        requestSummary={approvalDialog.request?.change_summary || ""}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
