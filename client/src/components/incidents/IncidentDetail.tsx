import { useState } from "react";
import { formatDistanceToNow, format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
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
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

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

interface IncidentDetailProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  incident: Incident | null;
  onStatusChange?: (status: IncidentStatus) => void;
  onAddComment?: (content: string, isInternal: boolean) => void;
  users?: { id: string; name: string }[];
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

export function IncidentDetail({
  open,
  onOpenChange,
  incident,
  onStatusChange,
  onAddComment,
}: IncidentDetailProps) {
  const [newComment, setNewComment] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [activeTab, setActiveTab] = useState<"comments" | "history">("comments");

  if (!incident) return null;

  const statusConfig = STATUS_CONFIG[incident.status];
  const StatusIcon = statusConfig.icon;

  const handleAddComment = () => {
    if (newComment.trim() && onAddComment) {
      onAddComment(newComment, isInternal);
      setNewComment("");
    }
  };

  const formatHistoryAction = (item: HistoryItem) => {
    switch (item.action) {
      case "created":
        return "created this incident";
      case "status_changed":
        return (
          <span>
            changed status from <Badge variant="outline" className="mx-1">{item.old_value}</Badge>
            to <Badge variant="outline" className="mx-1">{item.new_value}</Badge>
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                  {incident.incident_number}
                </code>
                <Badge variant="outline" className={cn(statusConfig.className)}>
                  <StatusIcon className="h-3 w-3 mr-1" />
                  {statusConfig.label}
                </Badge>
                <Badge variant="outline" className={cn(SEVERITY_CONFIG[incident.severity])}>
                  {incident.severity}
                </Badge>
              </div>
              <DialogTitle className="text-lg">{incident.title}</DialogTitle>
            </div>
            {incident.external_key && incident.external_url && (
              <Button variant="outline" size="sm" asChild>
                <a href={incident.external_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  {incident.external_key}
                </a>
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Description */}
          {incident.description && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Description</h4>
              <p className="text-sm whitespace-pre-wrap">{incident.description}</p>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Assigned:</span>
                <span className="font-medium">{incident.assigned_to_name || "Unassigned"}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Reporter:</span>
                <span className="font-medium">{incident.reporter_name || "Unknown"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Created:</span>
                <span>{format(new Date(incident.created_at), "MMM d, yyyy h:mm a")}</span>
              </div>
              {incident.due_date && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Due:</span>
                  <span className={cn(
                    new Date(incident.due_date) < new Date() && incident.status !== "resolved" && incident.status !== "closed"
                      ? "text-red-600 font-medium"
                      : ""
                  )}>
                    {format(new Date(incident.due_date), "MMM d, yyyy")}
                  </span>
                </div>
              )}
            </div>
            <div className="space-y-3">
              {incident.measure_id && (
                <div>
                  <span className="text-muted-foreground">Measure:</span>
                  <code className="ml-2 font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                    {incident.measure_id}
                  </code>
                </div>
              )}
              {incident.file_type && (
                <div>
                  <span className="text-muted-foreground">File Type:</span>
                  <span className="ml-2">{incident.file_type}</span>
                </div>
              )}
              {incident.oba_category && (
                <div>
                  <span className="text-muted-foreground">Category:</span>
                  <span className="ml-2">{incident.oba_category}</span>
                </div>
              )}
              {incident.time_to_resolution_minutes && (
                <div>
                  <span className="text-muted-foreground">Resolution Time:</span>
                  <span className="ml-2">
                    {Math.round(incident.time_to_resolution_minutes / 60)} hours
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Resolution */}
          {incident.resolution_notes && (
            <div className="rounded-lg bg-green-50 border border-green-200 p-3">
              <h4 className="text-sm font-medium text-green-800 mb-1">Resolution</h4>
              <p className="text-sm text-green-700">{incident.resolution_notes}</p>
            </div>
          )}

          {/* Status Change */}
          {onStatusChange && incident.status !== "closed" && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Change Status:</span>
              <Select value={incident.status} onValueChange={(v) => onStatusChange(v as IncidentStatus)}>
                <SelectTrigger className="w-[180px]">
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
          )}

          <Separator />

          {/* Tabs */}
          <div className="flex gap-4 border-b">
            <button
              className={cn(
                "pb-2 text-sm font-medium transition-colors flex items-center gap-1.5",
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
                "pb-2 text-sm font-medium transition-colors flex items-center gap-1.5",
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

          {/* Comments */}
          {activeTab === "comments" && (
            <div className="space-y-4">
              {incident.comments && incident.comments.length > 0 ? (
                incident.comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                      {comment.author_name?.charAt(0) || "?"}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{comment.author_name}</span>
                        {comment.is_internal && (
                          <Badge variant="outline" className="text-xs">Internal</Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm">{comment.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No comments yet</p>
              )}

              {/* Add Comment */}
              {onAddComment && (
                <div className="flex gap-2 pt-2">
                  <Textarea
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={2}
                    className="flex-1"
                  />
                  <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* History */}
          {activeTab === "history" && (
            <div className="space-y-3">
              {incident.history && incident.history.length > 0 ? (
                incident.history.map((item) => (
                  <div key={item.id} className="flex gap-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground mt-1.5" />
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
                <p className="text-sm text-muted-foreground text-center py-4">No history</p>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default IncidentDetail;
