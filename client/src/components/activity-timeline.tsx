import { useMemo } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  LogIn,
  FileText,
  Bell,
  Upload,
  Flag,
  LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

// Activity event types with their associated colors and icons
type ActivityType = "success" | "error" | "warning" | "info";

interface ActivityItem {
  id: string;
  type: ActivityType;
  icon: LucideIcon;
  title: string;
  description: string;
  timestamp: Date;
  link?: string;
}

// Color mapping for different event types
const typeColors: Record<ActivityType, { dot: string; hover: string }> = {
  success: {
    dot: "bg-emerald-500",
    hover: "hover:bg-emerald-50",
  },
  error: {
    dot: "bg-red-500",
    hover: "hover:bg-red-50",
  },
  warning: {
    dot: "bg-amber-500",
    hover: "hover:bg-amber-50",
  },
  info: {
    dot: "bg-blue-500",
    hover: "hover:bg-blue-50",
  },
};

// Mock activity data with realistic timestamps
const generateMockActivities = (): ActivityItem[] => {
  const now = new Date();

  return [
    {
      id: "1",
      type: "success",
      icon: CheckCircle2,
      title: "Submission Completed",
      description: "P-NC-202511-01 validated with 87% quality score",
      timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
      link: "/submissions/P-NC-202511-01",
    },
    {
      id: "2",
      type: "warning",
      icon: Flag,
      title: "Measures Flagged",
      description: "3 measures flagged for review in T-NC-202511-02",
      timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000), // 4 hours ago
      link: "/submissions/T-NC-202511-02?tab=measures&filter=flagged",
    },
    {
      id: "3",
      type: "info",
      icon: LogIn,
      title: "User Login",
      description: "admin@torqe.com signed in from new device",
      timestamp: new Date(now.getTime() - 6 * 60 * 60 * 1000), // 6 hours ago
    },
    {
      id: "4",
      type: "success",
      icon: FileText,
      title: "Report Generated",
      description: "Monthly quality report for November 2025",
      timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000), // Yesterday
      link: "/analytics",
    },
    {
      id: "5",
      type: "error",
      icon: Bell,
      title: "Alert Triggered",
      description: "Critical threshold breach on EL-1-001-1",
      timestamp: new Date(now.getTime() - 26 * 60 * 60 * 1000), // Yesterday
      link: "/submissions/P-NC-202511-01?tab=measures&filter=failed",
    },
    {
      id: "6",
      type: "info",
      icon: Upload,
      title: "New Submission",
      description: "P-NC-202512-01 created for December period",
      timestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      link: "/submissions/P-NC-202512-01",
    },
    {
      id: "7",
      type: "success",
      icon: CheckCircle2,
      title: "Validation Passed",
      description: "All pre-submission checks passed for T-NC-202510-01",
      timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      link: "/submissions/T-NC-202510-01",
    },
  ];
};

// Format relative timestamp
const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) {
    return "Just now";
  } else if (diffMins < 60) {
    return `${diffMins} minute${diffMins === 1 ? "" : "s"} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  } else if (diffDays === 1) {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    const hour12 = hours % 12 || 12;
    return `Yesterday at ${hour12}:${minutes.toString().padStart(2, "0")}${ampm}`;
  } else if (diffDays < 7) {
    return `${diffDays} days ago`;
  } else {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
};

// Group activities by time period
const groupActivities = (activities: ActivityItem[]) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const groups: { label: string; items: ActivityItem[] }[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "This Week", items: [] },
  ];

  activities.forEach((activity) => {
    const activityDate = new Date(
      activity.timestamp.getFullYear(),
      activity.timestamp.getMonth(),
      activity.timestamp.getDate()
    );

    if (activityDate.getTime() >= today.getTime()) {
      groups[0].items.push(activity);
    } else if (activityDate.getTime() >= yesterday.getTime()) {
      groups[1].items.push(activity);
    } else if (activityDate.getTime() >= weekAgo.getTime()) {
      groups[2].items.push(activity);
    }
  });

  // Filter out empty groups
  return groups.filter((group) => group.items.length > 0);
};

interface ActivityTimelineProps {
  maxItems?: number;
  showViewAll?: boolean;
}

export function ActivityTimeline({ maxItems = 7, showViewAll = true }: ActivityTimelineProps) {
  const activities = useMemo(() => {
    const allActivities = generateMockActivities();
    return allActivities.slice(0, maxItems);
  }, [maxItems]);

  const groupedActivities = useMemo(() => groupActivities(activities), [activities]);

  return (
    <div className="space-y-4">
      {groupedActivities.map((group, groupIndex) => (
        <div key={group.label}>
          {/* Group label */}
          <div className="text-xs font-medium text-muted-foreground mb-2 px-1">
            {group.label}
          </div>

          {/* Timeline items */}
          <div className="relative">
            {/* Vertical connecting line */}
            <div className="absolute left-[9px] top-3 bottom-3 w-[2px] bg-border" />

            <div className="space-y-0">
              {group.items.map((activity, itemIndex) => {
                const Icon = activity.icon;
                const colors = typeColors[activity.type];
                const isLast = itemIndex === group.items.length - 1 && groupIndex === groupedActivities.length - 1;

                const content = (
                  <div
                    className={`relative flex gap-3 py-2 px-1 rounded-md transition-colors cursor-pointer ${colors.hover}`}
                  >
                    {/* Dot indicator */}
                    <div className="relative z-10 flex-shrink-0">
                      <div className={`h-5 w-5 rounded-full ${colors.dot} flex items-center justify-center`}>
                        <Icon className="h-3 w-3 text-white" />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium leading-tight truncate">
                            {activity.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                            {activity.description}
                          </p>
                        </div>
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0">
                          {formatRelativeTime(activity.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>
                );

                return activity.link ? (
                  <Link key={activity.id} href={activity.link}>
                    {content}
                  </Link>
                ) : (
                  <div key={activity.id}>
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}

      {/* View All button */}
      {showViewAll && (
        <div className="pt-2">
          <Link href="/admin/audit">
            <Button variant="ghost" size="sm" className="w-full text-xs">
              View All Activity
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default ActivityTimeline;
