import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight,
  User,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "pending" | "approved" | "rejected" | "cancelled" | "applied";
type Priority = "low" | "normal" | "high" | "urgent";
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
  priority: Priority;
}

interface ChangeRequestCardProps {
  request: ChangeRequest;
  onApprove?: () => void;
  onReject?: () => void;
  onViewDetails?: () => void;
  showActions?: boolean;
  compact?: boolean;
}

const STATUS_CONFIG: Record<Status, { icon: any; label: string; className: string }> = {
  pending: {
    icon: Clock,
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  approved: {
    icon: CheckCircle2,
    label: "Approved",
    className: "bg-green-50 text-green-700 border-green-200",
  },
  rejected: {
    icon: XCircle,
    label: "Rejected",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  cancelled: {
    icon: XCircle,
    label: "Cancelled",
    className: "bg-muted text-muted-foreground border-border",
  },
  applied: {
    icon: CheckCircle2,
    label: "Applied",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
};

const PRIORITY_CONFIG: Record<Priority, { label: string; className: string }> = {
  low: { label: "Low", className: "bg-muted text-muted-foreground" },
  normal: { label: "Normal", className: "bg-muted text-muted-foreground" },
  high: { label: "High", className: "bg-orange-50 text-orange-700 border-orange-200" },
  urgent: { label: "Urgent", className: "bg-red-50 text-red-700 border-red-200" },
};

const SECTION_LABELS: Record<ConfigSection, string> = {
  measures: "Measures",
  state_config: "State Config",
  notifications: "Notifications",
  users: "Users",
};

export function ChangeRequestCard({
  request,
  onApprove,
  onReject,
  onViewDetails,
  showActions = true,
  compact = false,
}: ChangeRequestCardProps) {
  const statusConfig = STATUS_CONFIG[request.status];
  const priorityConfig = PRIORITY_CONFIG[request.priority];
  const StatusIcon = statusConfig.icon;

  const formatValue = (val: any) => {
    if (val === null || val === undefined) return "N/A";
    if (typeof val === "object") {
      // For threshold changes, show percentage
      if (val.threshold_min !== undefined || val.threshold_max !== undefined) {
        return `${val.threshold_min ?? 0}% - ${val.threshold_max ?? 100}%`;
      }
      return JSON.stringify(val);
    }
    return String(val);
  };

  const hasValueChange =
    request.current_value !== undefined && request.proposed_value !== undefined;

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center justify-between p-3 rounded-lg border bg-card",
          "hover:border-orange-200 transition-colors cursor-pointer"
        )}
        onClick={onViewDetails}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Badge variant="outline" className={cn("shrink-0", statusConfig.className)}>
            <StatusIcon className="h-3 w-3 mr-1" />
            {statusConfig.label}
          </Badge>
          <div className="min-w-0">
            <p className="font-medium truncate">{request.change_summary}</p>
            <p className="text-xs text-muted-foreground">
              {SECTION_LABELS[request.config_section]} &middot;{" "}
              {formatDistanceToNow(new Date(request.requested_at), { addSuffix: true })}
            </p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card p-4 space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={cn(statusConfig.className)}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {statusConfig.label}
            </Badge>
            {request.priority !== "normal" && (
              <Badge variant="outline" className={cn(priorityConfig.className)}>
                {priorityConfig.label}
              </Badge>
            )}
            <Badge variant="outline" className="bg-muted">
              {SECTION_LABELS[request.config_section]}
            </Badge>
          </div>
          <h3 className="font-medium text-foreground">{request.change_summary}</h3>
        </div>
      </div>

      {/* Value Change Display */}
      {hasValueChange && (
        <div className="flex items-center gap-2 p-2 rounded bg-muted/50 text-sm">
          <span className="font-mono">{formatValue(request.current_value)}</span>
          <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="font-mono text-orange-600 font-medium">
            {formatValue(request.proposed_value)}
          </span>
        </div>
      )}

      {/* Justification */}
      {request.justification && (
        <p className="text-sm text-muted-foreground italic">
          "{request.justification}"
        </p>
      )}

      {/* Meta Info */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <User className="h-3 w-3" />
          <span>{request.requester_name}</span>
          <span>&middot;</span>
          <span>
            {formatDistanceToNow(new Date(request.requested_at), { addSuffix: true })}
          </span>
        </div>
        {request.config_key && (
          <span className="font-mono text-xs">{request.config_key}</span>
        )}
      </div>

      {/* Review Notes (if reviewed) */}
      {request.review_notes && request.status !== "pending" && (
        <div className="text-sm bg-muted/50 p-2 rounded">
          <span className="text-muted-foreground">Review notes: </span>
          <span>{request.review_notes}</span>
          {request.reviewer_name && (
            <span className="text-muted-foreground"> - {request.reviewer_name}</span>
          )}
        </div>
      )}

      {/* Actions */}
      {showActions && request.status === "pending" && (onApprove || onReject) && (
        <div className="flex items-center gap-2 pt-2 border-t">
          {onViewDetails && (
            <Button variant="outline" size="sm" onClick={onViewDetails}>
              View Details
            </Button>
          )}
          <div className="flex-1" />
          {onReject && (
            <Button variant="outline" size="sm" onClick={onReject}>
              Reject
            </Button>
          )}
          {onApprove && (
            <Button size="sm" onClick={onApprove}>
              Approve
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default ChangeRequestCard;
