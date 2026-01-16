import { Card, CardContent } from "@/components/ui/card";

interface SubmissionSummaryCardsProps {
  qualityScore: number | null;
  totalRecords: number;
  fileCount: number;
  failedMeasures: number;
  flaggedMeasures: number;
}

export function SubmissionSummaryCards({
  qualityScore,
  totalRecords,
  fileCount,
  failedMeasures,
  flaggedMeasures,
}: SubmissionSummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Quality Score</div>
          <div className={`text-3xl font-bold ${
            (qualityScore || 0) >= 90 ? "text-emerald-600" :
            (qualityScore || 0) >= 80 ? "text-amber-600" :
            "text-red-600"
          }`}>
            {qualityScore ? `${qualityScore}%` : "\u2014"}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Total Records</div>
          <div className="text-3xl font-bold">{(totalRecords || 0).toLocaleString()}</div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Files</div>
          <div className="text-3xl font-bold">{fileCount}</div>
        </CardContent>
      </Card>

      <Card className={(failedMeasures || 0) > 0 ? "border-red-200" : ""}>
        <CardContent className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Failed Measures</div>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-bold ${(failedMeasures || 0) > 0 ? "text-red-600" : "text-emerald-600"}`}>
              {failedMeasures || 0}
            </span>
            {(flaggedMeasures || 0) > 0 && (
              <span className="text-xs text-amber-600">(+{flaggedMeasures} warnings)</span>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
