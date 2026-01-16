import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertCircle,
  Loader2,
  Calendar,
  Activity
} from "lucide-react";
import { AnimatedCounter } from "@/components/ui/animated-counter";

interface KPICardsProps {
  daysUntilDeadline: number;
  deadlineUrgency: "critical" | "warning" | "normal";
  processingCount: number;
  failedMeasures: number;
  flaggedMeasures: number;
  submissionDeadlineDay?: number;
}

// Helper to get ordinal suffix (1st, 2nd, 3rd, etc.)
function getOrdinalSuffix(day: number): string {
  if (day >= 11 && day <= 13) return "th";
  switch (day % 10) {
    case 1: return "st";
    case 2: return "nd";
    case 3: return "rd";
    default: return "th";
  }
}

export function KPICards({
  daysUntilDeadline,
  deadlineUrgency,
  processingCount,
  failedMeasures,
  flaggedMeasures,
  submissionDeadlineDay = 10,
}: KPICardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" role="region" aria-label="Key performance indicators">
      {/* Submission Deadline */}
      <Link href="/admin/state-configuration">
        <Card
          className={`shadow-sm border-l-4 card-interactive ${
            deadlineUrgency === "critical" ? "border-l-red-500" :
            deadlineUrgency === "warning" ? "border-l-amber-500" :
            "border-l-emerald-500"
          }`}
          role="button"
          tabIndex={0}
          aria-label={`Submission deadline: ${daysUntilDeadline} days remaining. Click to view state configuration.`}
        >
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Submission Deadline
            </CardDescription>
            <CardTitle className={`text-4xl font-bold ${
              deadlineUrgency === "critical" ? "text-red-500" :
              deadlineUrgency === "warning" ? "text-amber-500" :
              "text-emerald-500"
            }`}>
              <AnimatedCounter end={daysUntilDeadline} duration={1.5} suffix=" days" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Official submissions due by {submissionDeadlineDay}{getOrdinalSuffix(submissionDeadlineDay)}
              </span>
            </div>
          </CardContent>
        </Card>
      </Link>

      {/* In Progress */}
      <Link href="/submissions">
        <Card
          className="shadow-sm card-interactive"
          role="button"
          tabIndex={0}
          aria-label={`In progress: ${processingCount} submissions. Click to view submissions.`}
        >
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Loader2 className={`h-4 w-4 ${processingCount > 0 ? "animate-spin text-orange-500" : ""}`} aria-hidden="true" />
              In Progress
            </CardDescription>
            <CardTitle className="text-4xl font-bold">
              <AnimatedCounter end={processingCount} duration={1.5} />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-xs text-muted-foreground">
              {processingCount > 0
                ? "Submissions processing..."
                : "No active processing"}
            </span>
          </CardContent>
        </Card>
      </Link>

      {/* Critical Alerts */}
      <Card
        className={`shadow-sm card-hover ${failedMeasures > 0 ? "border-red-200" : ""}`}
        aria-label={`Critical alerts: ${failedMeasures} failed measures, ${(failedMeasures + flaggedMeasures)} total unread alerts`}
      >
        <CardHeader className="pb-2">
          <CardDescription className="flex items-center gap-2">
            {failedMeasures > 0 ? (
              <span className="relative flex h-4 w-4" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-40 animate-pulse-slow"></span>
                <AlertCircle className="relative h-4 w-4 text-red-500" />
              </span>
            ) : (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            )}
            Critical Alerts
          </CardDescription>
          <CardTitle className={`text-4xl font-bold ${failedMeasures > 0 ? "text-red-500" : ""}`}>
            <AnimatedCounter end={failedMeasures} duration={1.5} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <span className="text-xs text-muted-foreground">
            {(failedMeasures + flaggedMeasures)} total unread alerts
          </span>
        </CardContent>
      </Card>

      {/* T-MSIS Version */}
      <Link href="/admin/measures">
        <Card
          className="shadow-sm card-interactive"
          role="button"
          tabIndex={0}
          aria-label="T-MSIS Version v4.1 with 1,992 data quality measures active. Click to view measures."
        >
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Activity className="h-4 w-4" aria-hidden="true" />
              T-MSIS Version
            </CardDescription>
            <CardTitle className="text-4xl font-bold">v4.1</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-xs text-muted-foreground">
              <AnimatedCounter end={1992} duration={2} /> DQ measures active
            </span>
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}
