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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Sector
} from "recharts";
import { ErrorCountTooltip } from "@/components/ui/chart-tooltip";
import type { FileQualityData, ErrorBySeverity, RulePerformance } from "./types";

interface ErrorAnalysisTabProps {
  errorBySeverity: ErrorBySeverity[];
  fileQualityData: FileQualityData[];
  rulePerformance: RulePerformance[];
  animationKey: number;
}

export function ErrorAnalysisTab({
  errorBySeverity,
  fileQualityData,
  rulePerformance,
  animationKey,
}: ErrorAnalysisTabProps) {
  const [activeErrorPieIndex, setActiveErrorPieIndex] = useState<number | undefined>(undefined);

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

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Error by Severity */}
        <Card>
          <CardHeader>
            <CardTitle>Errors by Severity</CardTitle>
            <CardDescription>Distribution of errors across severity levels.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {errorBySeverity.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    key={`error-pie-${animationKey}`}
                    data={errorBySeverity}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    activeIndex={activeErrorPieIndex}
                    activeShape={renderActiveShape}
                    onMouseEnter={(_, index) => setActiveErrorPieIndex(index)}
                    onMouseLeave={() => setActiveErrorPieIndex(undefined)}
                    isAnimationActive={true}
                    animationDuration={800}
                    animationBegin={100}
                    animationEasing="ease-out"
                  >
                    {errorBySeverity.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(var(--border))',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No error data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error by File Type */}
        <Card>
          <CardHeader>
            <CardTitle>Errors by File Type</CardTitle>
            <CardDescription>Error distribution across T-MSIS files.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {fileQualityData.filter(f => f.errors > 0).length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart key={`filetype-bar-${animationKey}`} data={fileQualityData.filter(f => f.errors > 0)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis dataKey="fileCode" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={50} />
                  <Tooltip
                    content={<ErrorCountTooltip showSeverityBreakdown={true} />}
                  />
                  <Bar
                    dataKey="errors"
                    fill="hsl(var(--destructive))"
                    radius={[0, 4, 4, 0]}
                    isAnimationActive={true}
                    animationDuration={800}
                    animationBegin={200}
                    animationEasing="ease-out"
                    onMouseEnter={(data, index, e) => {
                      if (e?.target) {
                        (e.target as SVGElement).style.fillOpacity = '1';
                        (e.target as SVGElement).style.filter = 'drop-shadow(0 2px 4px rgba(0,0,0,0.15))';
                      }
                    }}
                    onMouseLeave={(data, index, e) => {
                      if (e?.target) {
                        (e.target as SVGElement).style.fillOpacity = '0.9';
                        (e.target as SVGElement).style.filter = 'none';
                      }
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No error data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Error Table */}
      <Card>
        <CardHeader>
          <CardTitle>Top Failing Measures</CardTitle>
          <CardDescription>Measures with the highest failure counts.</CardDescription>
        </CardHeader>
        <CardContent>
          {rulePerformance.filter(r => parseInt(r.failed_count || '0') > 0).length > 0 ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Measure ID</th>
                  <th className="text-left py-2 font-medium">Name</th>
                  <th className="text-left py-2 font-medium">File Type</th>
                  <th className="text-left py-2 font-medium">Severity</th>
                  <th className="text-right py-2 font-medium">Passed</th>
                  <th className="text-right py-2 font-medium">Flagged</th>
                  <th className="text-right py-2 font-medium">Failed</th>
                </tr>
              </thead>
              <tbody>
                {rulePerformance
                  .filter(r => parseInt(r.failed_count || '0') > 0)
                  .sort((a, b) => parseInt(b.failed_count || '0') - parseInt(a.failed_count || '0'))
                  .slice(0, 20)
                  .map(rule => (
                    <tr key={rule.rule_id} className="border-b hover:bg-muted/50">
                      <td className="py-2 font-mono text-xs font-medium">{rule.rule_id}</td>
                      <td className="py-2 text-muted-foreground">{rule.rule_name}</td>
                      <td className="py-2">
                        <Badge variant="outline">{rule.file_type}</Badge>
                      </td>
                      <td className="py-2">
                        <Badge
                          variant="outline"
                          className={
                            rule.severity === "Critical" ? "bg-red-50 text-red-700 border-red-200" :
                            rule.severity === "High" ? "bg-orange-50 text-orange-700 border-orange-200" :
                            rule.severity === "Medium" ? "bg-amber-50 text-amber-700 border-amber-200" :
                            "bg-slate-50 text-slate-600 border-slate-200"
                          }
                        >
                          {rule.severity}
                        </Badge>
                      </td>
                      <td className="py-2 text-right text-emerald-600">{parseInt(rule.passed_count || '0').toLocaleString()}</td>
                      <td className="py-2 text-right text-amber-600">{parseInt(rule.flagged_count || '0').toLocaleString()}</td>
                      <td className="py-2 text-right text-red-600 font-medium">{parseInt(rule.failed_count || '0').toLocaleString()}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No failing measures found
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
