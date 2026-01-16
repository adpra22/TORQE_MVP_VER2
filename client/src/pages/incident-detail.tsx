import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { formatDistanceToNow, format } from "date-fns";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ExternalLink,
  User,
  Calendar,
  MessageSquare,
  History,
  Send,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

type IncidentStatus = "open" | "in_progress" | "pending" | "resolved" | "closed" | "cancelled";
type IncidentSeverity = "Critical" | "High" | "Medium" | "Low";

interface Comment {
  id: string;
  content: string;
  author_name: string;
  is_internal: boolean;
  created_at: string;
}

interface HistoryItem {
  id: string;
  action: string;
  actor_name: string | null;
  field_name: string | null;
  old_value: string | null;
  new_value: string | null;
  created_at: string;
}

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
  resolution: string | null;
  resolution_notes: string | null;
  external_key: string | null;
  external_url: string | null;
  measure_id: string | null;
  file_type: string | null;
  oba_category: string | null;
  measure_value: number | null;
  errant_record_count: number | null;
  due_date: string | null;
  resolved_at: string | null;
  time_to_resolution_minutes: number | null;
  sla_breach: boolean;
  created_at: string;
  updated_at: string;
  comments?: Comment[];
  history?: HistoryItem[];
}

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

export default function IncidentDetailPage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [incident, setIncident] = useState<Incident | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [activeTab, setActiveTab] = useState<"comments" | "history">("comments");

  useEffect(() => {
    async function fetchIncident() {
      try {
        setIsLoading(true);
        const response = await fetch(`${API_BASE_URL}/incidents/${params.id}`);
        const data = await response.json();
        if (data.success) {
          setIncident(data.data);
        } else {
          setError(data.error || "Failed to load incident");
        }
      } catch (err) {
        setError("Failed to load incident");
      } finally {
        setIsLoading(false);
      }
    }
    if (params.id) {
      fetchIncident();
    }
  }, [params.id]);

  const handleStatusChange = async (newStatus: IncidentStatus) => {
    if (!incident) return;
    try {
      const response = await fetch(`${API_BASE_URL}/incidents/${incident.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (data.success) {
        setIncident((prev) => (prev ? { ...prev, status: newStatus } : null));
        toast.success("Status updated");
      }
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !incident) return;
    try {
      const response = await fetch(`${API_BASE_URL}/incidents/${incident.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment, is_internal: isInternal }),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setIncident((prev) =>
            prev
              ? {
                  ...prev,
                  comments: [...(prev.comments || []), data.data],
                }
              : null
          );
          setNewComment("");
          toast.success("Comment added");
        }
      }
    } catch (err) {
      toast.error("Failed to add comment");
    }
  };

  const formatHistoryAction = (item: HistoryItem) => {
    switch (item.action) {
      case "created":
        return "created this incident";
      case "status_changed":
        return (
          <span>
            changed status from{" "}
            <Badge variant="outline" className="mx-1">
              {item.old_value}
            </Badge>
            to{" "}
            <Badge variant="outline" className="mx-1">
              {item.new_value}
            </Badge>
          </span>
        );
      case "assigned":
        return item.new_value ? `assigned to ${item.new_value}` : "removed assignment";
      case "commented":
        return "added a comment";
      case "resolved":
        return `resolved with: ${item.new_value}`;
      default:
        return `${item.action}: ${item.field_name || ""}`;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">{error || "Incident not found"}</p>
        <Button variant="outline" onClick={() => navigate("/incidents")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Incidents
        </Button>
      </div>
    );
  }

  const statusConfig = STATUS_CONFIG[incident.status];
  const StatusIcon = statusConfig.icon;
  const isOverdue =
    incident.due_date &&
    new Date(incident.due_date) < new Date() &&
    incident.status !== "resolved" &&
    incident.status !== "closed";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate("/incidents")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Incidents
        </Button>
        {incident.external_key && incident.external_url && (
          <Button variant="outline" size="sm" asChild>
            <a href={incident.external_url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              {incident.external_key}
            </a>
          </Button>
        )}
      </div>

      {/* Title Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
          <code className="text-sm font-mono bg-muted px-3 py-1.5 rounded-md">
            {incident.incident_number}
          </code>
          <Badge variant="outline" className={cn("text-sm", statusConfig.className)}>
            <StatusIcon className="h-3.5 w-3.5 mr-1.5" />
            {statusConfig.label}
          </Badge>
          <Badge variant="outline" className={cn("text-sm", SEVERITY_CONFIG[incident.severity])}>
            {incident.severity}
          </Badge>
          {incident.sla_breach && (
            <Badge variant="destructive" className="text-sm">
              SLA Breach
            </Badge>
          )}
        </div>
        <h1 className="text-2xl font-semibold">{incident.title}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          {incident.description && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{incident.description}</p>
              </CardContent>
            </Card>
          )}

          {/* Resolution */}
          {incident.resolution_notes && (
            <Card className="border-green-200 bg-green-50/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-green-800">Resolution</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-green-700">{incident.resolution_notes}</p>
              </CardContent>
            </Card>
          )}

          {/* Comments & History Tabs */}
          <Card>
            <CardHeader className="pb-0">
              <div className="flex gap-6 border-b -mx-6 px-6">
                <button
                  className={cn(
                    "pb-3 text-sm font-medium transition-colors flex items-center gap-2",
                    activeTab === "comments"
                      ? "border-b-2 border-primary text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  onClick={() => setActiveTab("comments")}
                >
                  <MessageSquare className="h-4 w-4" />
                  Comments ({incident.comments?.length || 0})
                </button>
                <button
                  className={cn(
                    "pb-3 text-sm font-medium transition-colors flex items-center gap-2",
                    activeTab === "history"
                      ? "border-b-2 border-primary text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  onClick={() => setActiveTab("history")}
                >
                  <History className="h-4 w-4" />
                  History
                </button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {/* Comments Tab */}
              {activeTab === "comments" && (
                <div className="space-y-6">
                  {incident.comments && incident.comments.length > 0 ? (
                    <div className="space-y-4">
                      {incident.comments.map((comment) => (
                        <div key={comment.id} className="flex gap-3">
                          <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm font-medium shrink-0">
                            {comment.author_name?.charAt(0) || "?"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="font-medium text-sm">{comment.author_name}</span>
                              {comment.is_internal && (
                                <Badge variant="secondary" className="text-xs">
                                  Internal
                                </Badge>
                              )}
                              <span className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(comment.created_at), {
                                  addSuffix: true,
                                })}
                              </span>
                            </div>
                            <p className="text-sm">{comment.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No comments yet
                    </p>
                  )}

                  {/* Add Comment */}
                  <Separator />
                  <div className="space-y-3">
                    <Textarea
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={3}
                    />
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={isInternal}
                          onChange={(e) => setIsInternal(e.target.checked)}
                          className="rounded border-gray-300"
                        />
                        Internal comment
                      </label>
                      <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                        <Send className="h-4 w-4 mr-2" />
                        Add Comment
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* History Tab */}
              {activeTab === "history" && (
                <div className="space-y-4">
                  {incident.history && incident.history.length > 0 ? (
                    incident.history.map((item) => (
                      <div key={item.id} className="flex gap-3 text-sm">
                        <div className="w-2 h-2 rounded-full bg-muted-foreground mt-2 shrink-0" />
                        <div>
                          <span className="font-medium">{item.actor_name || "System"}</span>{" "}
                          {formatHistoryAction(item)}
                          <span className="text-muted-foreground ml-2">
                            {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">No history</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Details Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <User className="h-4 w-4" /> Assigned
                  </span>
                  <span className="font-medium">{incident.assigned_to_name || "Unassigned"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <User className="h-4 w-4" /> Reporter
                  </span>
                  <span>{incident.reporter_name || "Unknown"}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Calendar className="h-4 w-4" /> Created
                  </span>
                  <span>{format(new Date(incident.created_at), "MMM d, yyyy")}</span>
                </div>
                {incident.due_date && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Clock className="h-4 w-4" /> Due
                    </span>
                    <span className={cn(isOverdue && "text-red-600 font-medium")}>
                      {format(new Date(incident.due_date), "MMM d, yyyy")}
                    </span>
                  </div>
                )}
                {incident.resolved_at && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" /> Resolved
                    </span>
                    <span>{format(new Date(incident.resolved_at), "MMM d, yyyy")}</span>
                  </div>
                )}
                {incident.time_to_resolution_minutes && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Resolution Time</span>
                    <span>{Math.round(incident.time_to_resolution_minutes / 60)} hours</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Linked Measure Card */}
          {incident.measure_id && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Linked Measure
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Measure ID</span>
                  <code className="font-mono text-xs bg-muted px-2 py-0.5 rounded">
                    {incident.measure_id}
                  </code>
                </div>
                {incident.file_type && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">File Type</span>
                    <span>{incident.file_type}</span>
                  </div>
                )}
                {incident.oba_category && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category</span>
                    <span>{incident.oba_category}</span>
                  </div>
                )}
                {incident.measure_value !== null && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Value</span>
                    <span>{(incident.measure_value * 100).toFixed(1)}%</span>
                  </div>
                )}
                {incident.errant_record_count !== null && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Errant Records</span>
                    <span>{incident.errant_record_count.toLocaleString()}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Status Change Card */}
          {incident.status !== "closed" && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm text-muted-foreground">Change Status</div>
                  <Select
                    value={incident.status}
                    onValueChange={(v) => handleStatusChange(v as IncidentStatus)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
