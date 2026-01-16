import { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Sector
} from "recharts";
import { AnalyticsSummaryCards } from "./AnalyticsSummaryCards";
import { FileTypeQualityGrid } from "./FileTypeQualityGrid";
import type { DashboardData, FileQualityData, TopFailingRule } from "./types";

interface QualityAnalysisTabProps {
  dashboardData: DashboardData | null;
  avgQualityScore: string;
  totalMeasures: number;
  passRate: string;
  passedMeasures: number;
  failedMeasures: number;
  flaggedMeasures: number;
  submissionsCount: number;
  topFailingRules: TopFailingRule[];
  fileQualityData: FileQualityData[];
  animationKey: number;
}

export function QualityAnalysisTab({
  dashboardData,
  avgQualityScore,
  totalMeasures,
  passRate,
  passedMeasures,
  failedMeasures,
  flaggedMeasures,
  submissionsCount,
  topFailingRules,
  fileQualityData,
  animationKey,
}: QualityAnalysisTabProps) {
  const [activePieIndex, setActivePieIndex] = useState<number | undefined>(undefined);

  // Active pie segment renderer for hover animation
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent } = props;
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 8}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
          style={{ filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))' }}
        />
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius - 4}
          outerRadius={innerRadius}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
        <text x={cx} y={cy - 8} textAnchor="middle" fill="hsl(var(--foreground))" className="text-sm font-semibold">
          {payload?.name || ''}
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill="hsl(var(--muted-foreground))" className="text-xs">
          {`${((percent || 0) * 100).toFixed(0)}%`}
        </text>
      </g>
    );
  };

  const statusData = Object.entries(dashboardData?.statusCounts || {})
    .filter(([_, count]) => count > 0)
    .map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value: count,
      color: status === 'completed' ? '#10b981' :
             status === 'failed' ? '#ef4444' :
             status === 'processing' ? '#f59e0b' :
             status === 'submitted' ? '#3b82f6' :
             '#6b7280'
    }));
  const total = statusData.reduce((sum, s) => sum + s.value, 0);

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Summary Cards */}
      <AnalyticsSummaryCards
        avgQualityScore={avgQualityScore}
        totalMeasures={totalMeasures}
        passRate={passRate}
        passedMeasures={passedMeasures}
        failedMeasures={failedMeasures}
        flaggedMeasures={flaggedMeasures}
        submissionsCount={submissionsCount}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Issues */}
        <Card>
          <CardHeader>
            <CardTitle>Top Data Quality Issues</CardTitle>
            <CardDescription>Most frequent validation failures this period.</CardDescription>
          </CardHeader>
          <CardContent>
            {topFailingRules.length > 0 ? (
              <div className="space-y-4">
                {topFailingRules.map((issue, i) => (
                  <div key={issue.id} className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-muted-foreground">#{i + 1}</span>
                          <span className="font-mono text-sm font-medium">{issue.id}</span>
                          <Badge variant="outline" className="text-xs">{issue.fileType}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground mt-0.5">{issue.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">{issue.rate.toFixed(2)}%</div>
                        <div className="text-xs text-muted-foreground">{issue.count.toLocaleString()} failures</div>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-destructive/80 transition-all"
                        style={{ width: `${Math.min(issue.rate * 2, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No failing measures found
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status Distribution - Donut Chart */}
        <Card className="flex flex-col">
          <CardHeader className="pb-2">
            <CardTitle>Submission Status Distribution</CardTitle>
            <CardDescription>Current status of all NC submissions.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center pb-4">
            {statusData.length > 0 ? (
              <div className="relative">
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        key={`status-pie-${animationKey}`}
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="value"
                        strokeWidth={0}
                        activeIndex={activePieIndex}
                        activeShape={renderActiveShape}
                        onMouseEnter={(_, index) => setActivePieIndex(index)}
                        onMouseLeave={() => setActivePieIndex(undefined)}
                        isAnimationActive={true}
                        animationDuration={800}
                        animationBegin={100}
                        animationEasing="ease-out"
                      >
                        {statusData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.color}
                            style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number, name: string) => [`${value} (${((value / total) * 100).toFixed(0)}%)`, name]}
                        contentStyle={{
                          borderRadius: '8px',
                          border: '1px solid hsl(var(--border))',
                          fontSize: '12px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center label - only show when no segment is active */}
                  {activePieIndex === undefined && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                        <div className="text-3xl font-bold">{total}</div>
                        <div className="text-xs text-muted-foreground">Total</div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-center gap-4 mt-2">
                  {statusData.map((item, index) => (
                    <div
                      key={item.name}
                      className={`flex items-center gap-1.5 cursor-pointer transition-opacity ${
                        activePieIndex !== undefined && activePieIndex !== index ? 'opacity-50' : ''
                      }`}
                      onMouseEnter={() => setActivePieIndex(index)}
                      onMouseLeave={() => setActivePieIndex(undefined)}
                    >
                      <div
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-xs font-medium">{item.name}</span>
                      <span className="text-xs font-bold tabular-nums">({item.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                No submission data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* File Quality Grid */}
      <FileTypeQualityGrid fileQualityData={fileQualityData} />
    </div>
  );
}
