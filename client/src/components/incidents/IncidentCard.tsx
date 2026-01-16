import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ExternalLink,
  User,
  ChevronRight,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";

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
  assigned_to_name: string | null;
  external_key: string | null;
  external_url: string | null;
  measure_id: string | null;
  file_type: string | null;
  due_date: string | null;
  created_at: string;
}

interface IncidentCardProps {
  incident: Incident;
  onClick?: () => void;
  compact?: boolean;
}

const STATUS_CONFIG: Record<IncidentStatus, { icon: any; label: string; className: string }> = {
  open: { icon: AlertTriangle, label: "Open", className: "bg-red-50 text-red-700 border-red-200" },
  in_progress: { icon: Clock, label: "In Progress", className: "bg-blue-50 text-blue-700 border-blue-200" },
  pending: { icon: Clock, label: "Pending", className: "bg-amber-50 text-amber-700 border-amber-200" },
  resolved: { icon: CheckCircle2, label: "Resolved", className: "bg-green-50 text-green-700 border-green-200" },
  closed: { icon: CheckCircle2, label: "Closed", className: "bg-muted text-muted-foreground border-border" },
  cancelled: { icon: XCircle, label: "Cancelled", className: "bg-muted text-muted-foreground border-border" },
};

const SEVERITY_CONFIG: Record<IncidentSeverity, { className: string }> = {
  Critical: { className: "bg-red-100 text-red-700 border-red-200" },
  High: { className: "bg-orange-100 text-orange-700 border-orange-200" },
  Medium: { className: "bg-amber-100 text-amber-700 border-amber-200" },
  Low: { className: "bg-blue-100 text-blue-700 border-blue-200" },
};

export function IncidentCard({ incident, onClick, compact = false }: IncidentCardProps) {
  const statusConfig = STATUS_CONFIG[incident.status];
  const severityConfig = SEVERITY_CONFIG[incident.severity];
  const StatusIcon = statusConfig.icon;

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center justify-between p-3 rounded-lg border bg-card",
          "hover:border-orange-200 transition-colors cursor-pointer"
        )}
        onClick={onClick}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Badge variant="outline" className={cn("shrink-0", statusConfig.className)}>
            <StatusIcon className="h-3 w-3 mr-1" />
            {statusConfig.label}
          </Badge>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <code className="text-xs font-mono text-muted-foreground">{incident.incident_number}</code>
              {incident.external_key && (
                <span className="text-xs text-muted-foreground">({incident.external_key})</span>
              )}
            </div>
            <p className="font-medium truncate">{incident.title}</p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-4 space-y-3",
        "hover:border-orange-200 transition-colors cursor-pointer"
      )}
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={cn(statusConfig.className)}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {statusConfig.label}
            </Badge>
            <Badge variant="outline" className={cn(severityConfig.className)}>
              {incident.severity}
            </Badge>
            {incident.file_type && (
              <Badge variant="outline" className="bg-muted font-mono">
                {incident.file_type}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
              {incident.incident_number}
            </code>
            {incident.measure_id && (
              <span className="text-muted-foreground">• {incident.measure_id}</span>
            )}
          </div>
        </div>
        {incident.external_key && incident.external_url && (
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              window.open(incident.external_url!, "_blank");
            }}
          >
            <ExternalLink className="h-4 w-4 mr-1" />
            {incident.external_key}
          </Button>
        )}
      </div>

      {/* Title */}
      <h3 className="font-medium text-foreground">{incident.title}</h3>

      {/* Description preview */}
      {incident.description && (
        <p className="text-sm text-muted-foreground line-clamp-2">{incident.description}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
        <div className="flex items-center gap-3">
          {incident.assigned_to_name ? (
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              <span>{incident.assigned_to_name}</span>
            </div>
          ) : (
            <span className="text-amber-600">Unassigned</span>
          )}
          <span>•</span>
          <span>{formatDistanceToNow(new Date(incident.created_at), { addSuffix: true })}</span>
        </div>
        {incident.due_date && (
          <span className={cn(
            new Date(incident.due_date) < new Date() ? "text-red-600" : ""
          )}>
            Due {formatDistanceToNow(new Date(incident.due_date), { addSuffix: true })}
          </span>
        )}
      </div>
    </div>
  );
}

export default IncidentCard;
