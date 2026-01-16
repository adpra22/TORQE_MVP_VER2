import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  ReferenceLine
} from "recharts";
import {
  QualityScoreTooltip,
  ErrorCountTooltip,
  RecordsTooltip
} from "@/components/ui/chart-tooltip";
import {
  Calendar,
  TrendingUp,
  TrendingDown,
  Filter
} from "lucide-react";
import type { ComprehensiveTrendsData } from "./types";

interface TrendsTabProps {
  comprehensiveTrends: ComprehensiveTrendsData | null;
  animationKey: number;
  environmentFilter: "All" | "Production" | "Test";
  setEnvironmentFilter: (value: "All" | "Production" | "Test") => void;
  selectedPeriod: string;
  setSelectedPeriod: (value: string) => void;
  trendObaCategory: string;
  setTrendObaCategory: (value: string) => void;
  trendFileType: string;
  setTrendFileType: (value: string) => void;
  trendRule: string;
  setTrendRule: (value: string) => void;
  navigateToSubmissionByMonth: (month: string, tab?: string) => void;
}

export function TrendsTab({
  comprehensiveTrends,
  animationKey,
  environmentFilter,
  setEnvironmentFilter,
  selectedPeriod,
  setSelectedPeriod,
  trendObaCategory,
  setTrendObaCategory,
  trendFileType,
  setTrendFileType,
  trendRule,
  setTrendRule,
  navigateToSubmissionByMonth,
}: TrendsTabProps) {
  return (
    <div className="space-y-6">
      {/* Filters Row */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Filters:</span>
            </div>
            <Select value={environmentFilter} onValueChange={(value) => setEnvironmentFilter(value as "All" | "Production" | "Test")}>
              <SelectTrigger className="w-[140px] h-9">
                <SelectValue placeholder="Environment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Environments</SelectItem>
                <SelectItem value="Production">Production</SelectItem>
                <SelectItem value="Test">Test</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-[130px] h-9">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3">Last 3 Months</SelectItem>
                <SelectItem value="6">Last 6 Months</SelectItem>
                <SelectItem value="12">Last 12 Months</SelectItem>
              </SelectContent>
            </Select>
            <div className="h-6 w-px bg-border mx-1" />
            <Select value={trendObaCategory} onValueChange={setTrendObaCategory}>
              <SelectTrigger className="w-[160px] h-9">
                <SelectValue placeholder="OBA Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Beneficiary Demographics">Beneficiary Demographics</SelectItem>
                <SelectItem value="Beneficiary Eligibility">Beneficiary Eligibility</SelectItem>
                <SelectItem value="Utilization">Utilization</SelectItem>
                <SelectItem value="Provider Information">Provider Information</SelectItem>
                <SelectItem value="File Integrity">File Integrity</SelectItem>
                <SelectItem value="Expenditures">Expenditures</SelectItem>
              </SelectContent>
            </Select>
            <Select value={trendFileType} onValueChange={setTrendFileType}>
              <SelectTrigger className="w-[130px] h-9">
                <SelectValue placeholder="File Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Files</SelectItem>
                <SelectItem value="ELG">ELG - Eligibility</SelectItem>
                <SelectItem value="CIP">CIP - Inpatient</SelectItem>
                <SelectItem value="CLT">CLT - Long Term</SelectItem>
                <SelectItem value="COT">COT - Other</SelectItem>
                <SelectItem value="CRX">CRX - Pharmacy</SelectItem>
                <SelectItem value="MCR">MCR - Managed Care</SelectItem>
                <SelectItem value="PRV">PRV - Provider</SelectItem>
                <SelectItem value="TPL">TPL - Third Party</SelectItem>
              </SelectContent>
            </Select>
            <Select value={trendRule} onValueChange={setTrendRule}>
              <SelectTrigger className="w-[180px] h-9">
                <SelectValue placeholder="Select Rule" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Rules</SelectItem>
                {comprehensiveTrends?.availableRules.map(rule => (
                  <SelectItem key={rule.id} value={rule.id}>{rule.id} - {rule.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Quality Score Trend */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Quality Score Trend</CardTitle>
          <CardDescription>Historical data quality scores over time.</CardDescription>
        </CardHeader>
        <CardContent className="h-[320px]">
          {comprehensiveTrends?.trends && comprehensiveTrends.trends.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart key={`quality-trend-${animationKey}`} data={comprehensiveTrends.trends}>
                <defs>
                  <linearGradient id="colorQualityTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  domain={[80, 100]}
                  tickFormatter={(value) => `${value}%`}
                  tickLine={false}
                  axisLine={false}
                />
                {/* Quality Target Reference Line at 90% */}
                <ReferenceLine
                  y={90}
                  stroke="#3b82f6"
                  strokeDasharray="6 4"
                  strokeWidth={1.5}
                  label={{
                    value: "90% Target",
                    position: "insideTopRight",
                    fill: "#3b82f6",
                    fontSize: 11,
                    fontWeight: 500
                  }}
                />
                <Tooltip
                  content={<QualityScoreTooltip showTarget={true} target={90} />}
                />
                <Area
                  type="monotone"
                  dataKey="qualityScore"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorQualityTrend)"
                  dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 3, cursor: 'pointer' }}
                  activeDot={{ r: 6, stroke: 'hsl(var(--background))', strokeWidth: 2, cursor: 'pointer', onClick: (e: { payload?: { month?: string } }) => e.payload?.month && navigateToSubmissionByMonth(e.payload.month) }}
                  isAnimationActive={true}
                  animationDuration={1000}
                  animationBegin={100}
                  animationEasing="ease-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No trend data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Records Processed & Error Count Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Records Processed */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Records Processed</CardTitle>
            <CardDescription>Monthly record volume over time.</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            {comprehensiveTrends?.trends && comprehensiveTrends.trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart key={`records-bar-${animationKey}`} data={comprehensiveTrends.trends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                    tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    content={<RecordsTooltip />}
                  />
                  <Bar
                    dataKey="totalRecords"
                    fill="hsl(var(--primary))"
                    radius={[3, 3, 0, 0]}
                    fillOpacity={0.8}
                    cursor="pointer"
                    onClick={(data: { month?: string }) => data.month && navigateToSubmissionByMonth(data.month)}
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
                        (e.target as SVGElement).style.fillOpacity = '0.8';
                        (e.target as SVGElement).style.filter = 'none';
                      }
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error Count Trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Error Count Trend</CardTitle>
            <CardDescription>Monthly error volume over time.</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            {comprehensiveTrends?.trends && comprehensiveTrends.trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart key={`error-line-${animationKey}`} data={comprehensiveTrends.trends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    content={<ErrorCountTooltip showSeverityBreakdown={true} />}
                  />
                  <Line
                    type="monotone"
                    dataKey="totalErrors"
                    name="Total Errors"
                    stroke="hsl(var(--destructive))"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--destructive))', r: 3, cursor: 'pointer' }}
                    activeDot={{ r: 5, cursor: 'pointer', onClick: (e: { payload?: { month?: string } }) => e.payload?.month && navigateToSubmissionByMonth(e.payload.month, 'measures') }}
                    isAnimationActive={true}
                    animationDuration={800}
                    animationBegin={300}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Processing Time & Error Severity Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Processing Time Trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Processing Time Trend</CardTitle>
            <CardDescription>Average processing time per submission (hours).</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            {comprehensiveTrends?.trends && comprehensiveTrends.trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart key={`processing-area-${animationKey}`} data={comprehensiveTrends.trends}>
                  <defs>
                    <linearGradient id="colorProcessing" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6b7280" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#6b7280" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                    tickFormatter={(value) => `${value}h`}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 8]}
                  />
                  {/* Processing time target reference */}
                  <ReferenceLine
                    y={4}
                    stroke="#10b981"
                    strokeDasharray="6 4"
                    strokeWidth={1.5}
                    label={{
                      value: "4h SLA",
                      position: "insideTopRight",
                      fill: "#10b981",
                      fontSize: 10,
                      fontWeight: 500
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(var(--border))',
                      fontSize: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    formatter={(value: number) => [`${value.toFixed(1)} hours`, 'Processing Time']}
                  />
                  <Area
                    type="monotone"
                    dataKey="processingTimeHours"
                    stroke="#6b7280"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorProcessing)"
                    dot={{ fill: '#6b7280', r: 3, cursor: 'pointer' }}
                    activeDot={{ r: 5, cursor: 'pointer', onClick: (e: { payload?: { month?: string } }) => e.payload?.month && navigateToSubmissionByMonth(e.payload.month) }}
                    isAnimationActive={true}
                    animationDuration={800}
                    animationBegin={400}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error by Severity Trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Errors by Severity</CardTitle>
            <CardDescription>Error breakdown by severity level over time.</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            {comprehensiveTrends?.trends && comprehensiveTrends.trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart key={`severity-bar-${animationKey}`} data={comprehensiveTrends.trends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    content={<ErrorCountTooltip showSeverityBreakdown={true} />}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="criticalErrors" name="Critical" stackId="a" fill="#dc2626" cursor="pointer" onClick={(data: { month?: string }) => data.month && navigateToSubmissionByMonth(data.month, 'measures')} isAnimationActive={true} animationDuration={600} animationBegin={0} />
                  <Bar dataKey="highErrors" name="High" stackId="a" fill="#ea580c" cursor="pointer" onClick={(data: { month?: string }) => data.month && navigateToSubmissionByMonth(data.month, 'measures')} isAnimationActive={true} animationDuration={600} animationBegin={100} />
                  <Bar dataKey="mediumErrors" name="Medium" stackId="a" fill="#f59e0b" cursor="pointer" onClick={(data: { month?: string }) => data.month && navigateToSubmissionByMonth(data.month, 'measures')} isAnimationActive={true} animationDuration={600} animationBegin={200} />
                  <Bar dataKey="lowErrors" name="Low" stackId="a" fill="#94a3b8" radius={[3, 3, 0, 0]} cursor="pointer" onClick={(data: { month?: string }) => data.month && navigateToSubmissionByMonth(data.month, 'measures')} isAnimationActive={true} animationDuration={600} animationBegin={300} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Measure Trend (when specific measure selected) or Top Measures */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">
            {trendRule !== 'all' ? 'Selected Measure Trend' : 'Top Failing Measures Trend'}
          </CardTitle>
          <CardDescription>
            {trendRule !== 'all'
              ? `Failure trend for ${trendRule}`
              : 'Historical failure counts for top problematic measures.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="h-[280px]">
          {comprehensiveTrends?.ruleTrends && comprehensiveTrends.ruleTrends.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart key={`rule-trend-${animationKey}`}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="month"
                  type="category"
                  allowDuplicatedCategory={false}
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid hsl(var(--border))',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                {comprehensiveTrends.ruleTrends.slice(0, 5).map((rule, idx) => {
                  // Professional palette matching theme
                  const colors = ['#f97316', '#dc2626', '#6b7280', '#0891b2', '#16a34a'];
                  return (
                    <Line
                      key={rule.ruleId}
                      data={rule.trend}
                      dataKey="failures"
                      name={rule.ruleId}
                      type="monotone"
                      stroke={colors[idx % colors.length]}
                      strokeWidth={2}
                      dot={{ r: 3, fill: colors[idx % colors.length] }}
                      isAnimationActive={true}
                      animationDuration={800}
                      animationBegin={idx * 100}
                      animationEasing="ease-out"
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No rule trend data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Monthly Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Summary</CardTitle>
          <CardDescription>Comprehensive breakdown of submission metrics by month.</CardDescription>
        </CardHeader>
        <CardContent>
          {comprehensiveTrends?.trends && comprehensiveTrends.trends.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left py-3 px-3 font-semibold">Month</th>
                    <th className="text-left py-3 px-3 font-semibold">Period</th>
                    <th className="text-right py-3 px-3 font-semibold">Quality Score</th>
                    <th className="text-right py-3 px-3 font-semibold">Records</th>
                    <th className="text-right py-3 px-3 font-semibold">Errors</th>
                    <th className="text-right py-3 px-3 font-semibold">Error Rate</th>
                    <th className="text-right py-3 px-3 font-semibold">Processing</th>
                    <th className="text-right py-3 px-3 font-semibold">Change</th>
                  </tr>
                </thead>
                <tbody>
                  {comprehensiveTrends.trends.map((row, idx) => {
                    const prevScore = idx > 0 ? comprehensiveTrends.trends[idx - 1].qualityScore : row.qualityScore;
                    const change = row.qualityScore - prevScore;
                    const errorRate = row.totalRecords > 0 ? (row.totalErrors / row.totalRecords * 100) : 0;
                    return (
                      <tr
                        key={row.month}
                        className="border-b hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => navigateToSubmissionByMonth(row.month)}
                      >
                        <td className="py-3 px-3 font-medium text-primary hover:underline">{row.month}</td>
                        <td className="py-3 px-3 text-muted-foreground">{row.period}</td>
                        <td className="py-3 px-3 text-right">
                          <span className={`font-semibold ${row.qualityScore >= 90 ? "text-emerald-600" : "text-amber-600"}`}>
                            {row.qualityScore.toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums">{row.totalRecords.toLocaleString()}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-red-600">{row.totalErrors.toLocaleString()}</td>
                        <td className="py-3 px-3 text-right tabular-nums">{errorRate.toFixed(4)}%</td>
                        <td className="py-3 px-3 text-right tabular-nums">{row.processingTimeHours.toFixed(1)}h</td>
                        <td className="py-3 px-3 text-right">
                          <span className={`flex items-center justify-end gap-1 font-medium ${change >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                            {change >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            {change >= 0 ? "+" : ""}{change.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No trend data available
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
