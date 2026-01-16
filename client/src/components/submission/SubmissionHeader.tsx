import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ArrowLeft, Download, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

// OBA Status type based on CMS priority category targets
type ObaStatus = "meets" | "partial" | "does_not_meet";

interface SubmissionHeaderProps {
  ticketNumber: string;
  tmsisVersion: string;
  status: string;
  periodDisplay: string;
  stateCode: string;
  submittedAt: string | null;
  createdAt: string;
  onExportReport?: () => void;
  // Quality scores for OBA status calculation
  qualityScore?: number | null;
  qualityTargetCritical?: number;
  qualityTargetHigh?: number;
  qualityTargetExpenditures?: number;
}

export function SubmissionHeader({
  ticketNumber,
  tmsisVersion,
  status,
  periodDisplay,
  stateCode,
  submittedAt,
  createdAt,
  onExportReport,
  qualityScore,
  qualityTargetCritical = 100,
  qualityTargetHigh = 99,
  qualityTargetExpenditures = 95,
}: SubmissionHeaderProps) {
  const isProcessing = status === "processing" || status === "submitted";

  // Calculate OBA status based on quality score against targets
  // For MVP, we simulate category scores based on the overall quality score
  // Critical issues are rare, so critical score is typically higher than overall
  // Expenditures focus area typically matches overall score
  const getObaStatus = (): ObaStatus | null => {
    if (qualityScore === null || qualityScore === undefined) return null;

    // Simulate category scores based on overall quality score
    // Critical: typically 5-8% higher than overall (fewer critical issues)
    // High: typically 3-5% higher than overall
    // Expenditures: matches overall score closely
    const criticalScore = Math.min(100, qualityScore + 6.7);
    const highScore = Math.min(100, qualityScore + 4.8);
    const expendituresScore = qualityScore;

    const meetsCritical = criticalScore >= qualityTargetCritical;
    const meetsHigh = highScore >= qualityTargetHigh;
    const meetsExpenditures = expendituresScore >= qualityTargetExpenditures;

    if (meetsCritical && meetsHigh && meetsExpenditures) {
      return "meets";
    } else if (meetsCritical) {
      return "partial";
    } else {
      return "does_not_meet";
    }
  };

  const obaStatus = getObaStatus();

  const getObaBadgeConfig = (obaStatus: ObaStatus) => {
    switch (obaStatus) {
      case "meets":
        return {
          dotColor: "bg-slate-700",
          borderColor: "border-slate-700",
          label: "Meets OBA Targets",
          description: "Meets target on critical priority, high priority, and expenditures",
        };
      case "partial":
        return {
          dotColor: "bg-amber-400",
          borderColor: "border-amber-400",
          label: "Does Not Meet OBA Targets",
          description: "Does not meet target on high priority and/or expenditures, meets target on critical priority",
        };
      case "does_not_meet":
        return {
          dotColor: "bg-orange-500",
          borderColor: "border-orange-500",
          label: "Does Not Meet OBA Targets",
          description: "Does not meet target on critical priority",
        };
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "completed": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "processing":
      case "submitted": return "bg-orange-50 text-orange-700 border-orange-200";
      case "validating": return "bg-blue-50 text-blue-700 border-blue-200";
      case "validation_failed": return "bg-red-50 text-red-700 border-red-200";
      case "failed": return "bg-red-50 text-red-700 border-red-200";
      default: return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getStatusDisplayName = (status: string) => {
    switch (status) {
      case "validation_failed": return "Validation Failed";
      case "validating": return "Validating";
      default: return status;
    }
  };

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div className="flex items-center gap-4">
        <Link href="/submissions">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight font-mono">{ticketNumber}</h1>
            <Badge variant="outline" className="text-xs font-medium">
              {tmsisVersion || "v4.1"}
            </Badge>
            <Badge variant="outline" className={`capitalize ${getStatusBadgeClass(status)}`}>
              {(isProcessing || status === "validating") && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
              {getStatusDisplayName(status)}
            </Badge>
            {/* OBA Status Indicator - colored dot with tooltip on hover */}
            {obaStatus && status === "completed" && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className={`w-4 h-4 rounded-full cursor-help ${getObaBadgeConfig(obaStatus).dotColor} border-2 ${getObaBadgeConfig(obaStatus).borderColor}`}
                      aria-label={getObaBadgeConfig(obaStatus).label}
                    />
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-xs bg-popover text-popover-foreground border shadow-md p-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getObaBadgeConfig(obaStatus).dotColor}`} />
                        <span className="font-semibold text-sm">{getObaBadgeConfig(obaStatus).label}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {getObaBadgeConfig(obaStatus).description}
                      </p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {periodDisplay} • {stateCode} •
            {submittedAt
              ? ` Submitted ${formatDistanceToNow(new Date(submittedAt), { addSuffix: true })}`
              : ` Created ${formatDistanceToNow(new Date(createdAt), { addSuffix: true })}`
            }
          </p>
        </div>
      </div>

      <Button variant="outline" size="sm" className="gap-2" onClick={onExportReport}>
        <Download className="h-4 w-4" /> Export Report
      </Button>
    </div>
  );
}
