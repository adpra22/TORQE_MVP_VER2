import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Bell,
} from "lucide-react";

interface Submission {
  id: string;
  ticket_number: string;
  state_code: string;
  period_display: string;
  environment: string;
  status: string;
  quality_score: number | null;
  created_at: string;
}

interface AlertsPanelProps {
  failedMeasures: number;
  flaggedMeasures: number;
  processingCount: number;
  submissions: Submission[];
}

export function AlertsPanel({
  failedMeasures,
  flaggedMeasures,
  processingCount,
  submissions,
}: AlertsPanelProps) {
  const alertCount = (failedMeasures > 0 ? 1 : 0) +
    (flaggedMeasures > 0 ? 1 : 0) +
    (processingCount > 0 ? 1 : 0) +
    (submissions.length > 0 ? 1 : 0);

  return (
    <Card className="flex flex-col" role="region" aria-label="System alerts">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Bell className="h-5 w-5" aria-hidden="true" />
            Alerts
          </span>
          {(failedMeasures > 0 || flaggedMeasures > 0) && (
            <Badge variant="destructive" className="rounded-full" aria-label={`${alertCount} alerts`}>
              {alertCount}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-2 overflow-hidden" aria-live="polite">
        {failedMeasures > 0 && (
          <Link href="/submissions/P-NC-202511-01?tab=measures&filter=failed">
            <div className="flex gap-2 items-start p-2 rounded-lg border bg-red-50 hover:bg-red-100 transition-all duration-150 cursor-pointer group">
              <span className="relative flex h-4 w-4 shrink-0 mt-0.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-30 animate-pulse-slow"></span>
                <span className="relative inline-flex h-4 w-4 rounded-full bg-red-500 items-center justify-center">
                  <AlertCircle className="h-3 w-3 text-white" />
                </span>
              </span>
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs font-medium leading-tight text-red-700">Critical Threshold Breach</p>
                <p className="text-xs text-red-600 line-clamp-1">
                  {failedMeasures} measures exceeded threshold limits
                </p>
              </div>
            </div>
          </Link>
        )}
        {flaggedMeasures > 0 && (
          <Link href="/submissions/P-NC-202511-01?tab=measures&filter=flagged">
            <div className="flex gap-2 items-start p-2 rounded-lg border bg-muted/50 hover:bg-muted/70 transition-colors cursor-pointer">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs font-medium leading-tight">Measures Flagged</p>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {flaggedMeasures} measures need review
                </p>
              </div>
            </div>
          </Link>
        )}
        {processingCount > 0 && (
          <Link href="/submissions">
            <div className="flex gap-2 items-start p-2 rounded-lg border bg-background hover:bg-muted/50 transition-colors cursor-pointer">
              <Bell className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs font-medium leading-tight">Processing Delay</p>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {processingCount} submission{processingCount > 1 ? 's' : ''} currently processing
                </p>
              </div>
            </div>
          </Link>
        )}
        {submissions.length > 0 && submissions[0].status === 'completed' && (
          <Link href={`/submissions/${submissions[0].ticket_number}`}>
            <div className="flex gap-2 items-start p-2 rounded-lg border bg-background hover:bg-muted/50 transition-colors cursor-pointer">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs font-medium leading-tight">Submission Complete</p>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {submissions[0].ticket_number} completed with {submissions[0].quality_score}% quality
                </p>
              </div>
            </div>
          </Link>
        )}
        {/* Show failed submission alert if Sep v1 exists */}
        {submissions.some(s => s.status === 'failed') && (
          <Link href={`/submissions/${submissions.find(s => s.status === 'failed')?.ticket_number}`}>
            <div className="flex gap-2 items-start p-2 rounded-lg border bg-red-50 hover:bg-red-100 transition-all duration-150 cursor-pointer">
              <span className="relative flex h-4 w-4 shrink-0 mt-0.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-30 animate-pulse-slow"></span>
                <span className="relative inline-flex h-4 w-4 rounded-full bg-red-500 items-center justify-center">
                  <AlertCircle className="h-3 w-3 text-white" />
                </span>
              </span>
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs font-medium leading-tight text-red-700">Submission Failed</p>
                <p className="text-xs text-red-600 line-clamp-1">
                  {submissions.find(s => s.status === 'failed')?.ticket_number} requires resubmission
                </p>
              </div>
            </div>
          </Link>
        )}
        {failedMeasures === 0 && processingCount === 0 && flaggedMeasures === 0 && (
          <div className="flex items-center justify-center h-full text-muted-foreground py-4">
            <div className="text-center">
              <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-emerald-500" />
              <p className="text-sm">No alerts</p>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="pt-2">
        <Link href="/submissions/P-NC-202511-01?tab=insights" className="w-full">
          <Button variant="outline" size="sm" className="w-full">View All Alerts</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
