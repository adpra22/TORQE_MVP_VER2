import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export interface FailingMeasure {
  id: string;
  measureCode: string;
  name: string;
  fileType: string;
  category: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  value: number;
  threshold: number;
  link: string;
}

interface NeedsAttentionListProps {
  failedMeasures: number;
  measures?: FailingMeasure[];
}

// Default measures to display when there are failed measures but no specific data
const defaultMeasures: FailingMeasure[] = [
  {
    id: "1",
    measureCode: "FFS-7-020-1",
    name: "Missing Billing Provider NPI",
    fileType: "COT",
    category: "Provider Characteristics",
    severity: "Critical",
    value: 37.95,
    threshold: 10,
    link: "/submissions/P-NC-202511-01?tab=measures&filter=failed",
  },
  {
    id: "2",
    measureCode: "EL-1-001-1",
    name: "Missing Social Security Number",
    fileType: "ELG",
    category: "File Integrity",
    severity: "Critical",
    value: 7.23,
    threshold: 5,
    link: "/submissions/P-NC-202511-01?tab=measures&filter=failed",
  },
  {
    id: "3",
    measureCode: "ALL-5-001-1",
    name: "Provider Without Active Enrollment",
    fileType: "PRV",
    category: "Provider Characteristics",
    severity: "High",
    value: 4.58,
    threshold: 3,
    link: "/submissions/P-NC-202511-01?tab=measures&filter=failed",
  },
];

export function NeedsAttentionList({
  failedMeasures,
  measures = defaultMeasures,
}: NeedsAttentionListProps) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Needs Attention
        </CardTitle>
        <CardDescription>Top failing measures requiring action</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Top failing measures from NC November 2025 submission */}
          {failedMeasures > 0 ? (
            <>
              {measures.map((measure) => (
                <Link key={measure.id} href={measure.link}>
                  <div className="flex items-center gap-4 p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 cursor-pointer transition-all duration-150 hover:-translate-x-0.5">
                    {measure.severity === "Critical" ? (
                      <span className="relative flex h-2 w-2 shrink-0">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-30 animate-pulse-slow" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                      </span>
                    ) : (
                      <div className="h-2 w-2 rounded-full shrink-0 bg-amber-500 pulse-dot" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">{measure.measureCode}</span>
                        <span className="text-sm font-medium truncate">{measure.name}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {measure.fileType} &bull; {measure.category} &bull; {measure.severity}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`text-lg font-bold ${measure.severity === "Critical" ? "text-red-500" : "text-amber-500"}`}>
                        {measure.value}%
                      </div>
                      <div className="text-[10px] text-muted-foreground">threshold: {measure.threshold}%</div>
                    </div>
                  </div>
                </Link>
              ))}
            </>
          ) : (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              <div className="text-center">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-emerald-500" />
                <p className="text-sm">All measures passing</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
