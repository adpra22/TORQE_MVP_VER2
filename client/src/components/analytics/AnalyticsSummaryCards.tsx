import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

interface AnalyticsSummaryCardsProps {
  avgQualityScore: string;
  totalMeasures: number;
  passRate: string;
  passedMeasures: number;
  failedMeasures: number;
  flaggedMeasures: number;
  submissionsCount: number;
}

export function AnalyticsSummaryCards({
  avgQualityScore,
  totalMeasures,
  passRate,
  passedMeasures,
  failedMeasures,
  flaggedMeasures,
  submissionsCount,
}: AnalyticsSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card className="card-hover">
        <CardContent className="p-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Average Quality Score</div>
          <div className="text-3xl font-bold text-primary mt-1">{avgQualityScore}%</div>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="h-3 w-3 text-primary" />
            <span className="text-xs text-primary">+2.3% from last period</span>
          </div>
        </CardContent>
      </Card>
      <Card className="card-hover">
        <CardContent className="p-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Measures Executed</div>
          <div className="text-3xl font-bold mt-1">{totalMeasures.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground mt-1">
            {Math.round(totalMeasures / (submissionsCount || 1)).toLocaleString()} per submission
          </div>
        </CardContent>
      </Card>
      <Card className="card-hover">
        <CardContent className="p-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Pass Rate</div>
          <div className="text-3xl font-bold text-primary mt-1">{passRate}%</div>
          <div className="text-xs text-muted-foreground mt-1">{passedMeasures.toLocaleString()} measures passed</div>
        </CardContent>
      </Card>
      <Card className="card-hover">
        <CardContent className="p-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Issues</div>
          <div className="text-3xl font-bold text-destructive mt-1">{(failedMeasures + flaggedMeasures).toLocaleString()}</div>
          <div className="text-xs text-muted-foreground mt-1">{failedMeasures} failed, {flaggedMeasures} flagged</div>
        </CardContent>
      </Card>
    </div>
  );
}
