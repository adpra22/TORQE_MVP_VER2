import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusType = "active" | "inactive" | "pending" | "error" | "success" | "warning";

interface StatusIndicatorProps {
  status: StatusType | string;
  label?: string;
  showDot?: boolean;
  size?: "sm" | "md";
  className?: string;
}

const STATUS_CONFIGS: Record<
  StatusType,
  { dotColor: string; badgeClass: string; defaultLabel: string }
> = {
  active: {
    dotColor: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    defaultLabel: "Active",
  },
  inactive: {
    dotColor: "bg-gray-400",
    badgeClass: "bg-gray-50 text-gray-500 border-gray-200",
    defaultLabel: "Inactive",
  },
  pending: {
    dotColor: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    defaultLabel: "Pending",
  },
  error: {
    dotColor: "bg-red-500",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    defaultLabel: "Error",
  },
  success: {
    dotColor: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    defaultLabel: "Success",
  },
  warning: {
    dotColor: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    defaultLabel: "Warning",
  },
};

/**
 * Reusable status indicator component.
 * Can render as a dot, badge, or both.
 *
 * @example
 * // As a badge
 * <StatusIndicator status="active" />
 *
 * // As a dot only
 * <StatusIndicator status="error" showDot label="" />
 *
 * // With custom label
 * <StatusIndicator status="pending" label="Awaiting Review" />
 */
export function StatusIndicator({
  status,
  label,
  showDot = false,
  size = "md",
  className,
}: StatusIndicatorProps) {
  const config = STATUS_CONFIGS[status as StatusType] ?? {
    dotColor: "bg-gray-400",
    badgeClass: "bg-gray-50 text-gray-500 border-gray-200",
    defaultLabel: status,
  };

  const displayLabel = label ?? config.defaultLabel;
  const dotSize = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";

  if (showDot && !displayLabel) {
    return (
      <span
        className={cn("inline-block rounded-full", dotSize, config.dotColor, className)}
        title={config.defaultLabel}
      />
    );
  }

  return (
    <Badge
      variant="outline"
      className={cn(config.badgeClass, size === "sm" && "text-xs", className)}
    >
      {showDot && (
        <span className={cn("rounded-full mr-1.5", dotSize, config.dotColor)} />
      )}
      {displayLabel}
    </Badge>
  );
}

/**
 * Role badge with predefined color schemes for common roles.
 *
 * @example
 * <RoleBadge role="Admin" />
 * <RoleBadge role="Analyst" />
 */
type RoleType = "Admin" | "Analyst" | "Submitter" | "Viewer" | string;

interface RoleBadgeProps {
  role: RoleType;
  className?: string;
}

const ROLE_CONFIGS: Record<string, string> = {
  Admin: "bg-purple-50 text-purple-700 border-purple-200",
  Analyst: "bg-blue-50 text-blue-700 border-blue-200",
  Submitter: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Viewer: "bg-gray-50 text-gray-700 border-gray-200",
};

export function RoleBadge({ role, className }: RoleBadgeProps) {
  const badgeClass = ROLE_CONFIGS[role] ?? "bg-gray-50 text-gray-500 border-gray-200";

  return (
    <Badge variant="outline" className={cn(badgeClass, className)}>
      {role}
    </Badge>
  );
}

/**
 * Severity badge for displaying severity levels (Critical, High, Medium, Low).
 *
 * @example
 * <SeverityBadge severity="Critical" />
 * <SeverityBadge severity="High" />
 */
type SeverityType = "Critical" | "High" | "Medium" | "Low";

interface SeverityBadgeProps {
  severity: SeverityType;
  className?: string;
}

const SEVERITY_CONFIGS: Record<SeverityType, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High: "bg-orange-100 text-orange-700 border-orange-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
  Low: "bg-blue-100 text-blue-700 border-blue-200",
};

export function SeverityBadge({ severity, className }: SeverityBadgeProps) {
  const badgeClass = SEVERITY_CONFIGS[severity] ?? "bg-gray-100 text-gray-700 border-gray-200";

  return (
    <Badge variant="outline" className={cn(badgeClass, className)}>
      {severity}
    </Badge>
  );
}

export default StatusIndicator;
