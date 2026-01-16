import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  ResponsiveContainer
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  Layers,
  Target,
  Loader2,
  Filter
} from "lucide-react";
import type { Submission } from "./types";
import { SEGMENT_NAMES, OBA_CATEGORIES } from "./types";
import type {
  MeasureComparison,
  CompareMeasuresResponse,
  ObaCategoryComparison,
  FileTypeComparison,
  TopMover
} from "@/lib/api";

interface CompareSubmissionsTabProps {
  submissions: Submission[];
  compareSubmission1: string;
  setCompareSubmission1: (value: string) => void;
  compareSubmission2: string;
  setCompareSubmission2: (value: string) => void;
  sub1: Submission | undefined;
  sub2: Submission | undefined;
  comparisonMeasures: MeasureComparison[];
  comparisonSummary: CompareMeasuresResponse['summary'] | null;
  obaCategoryBreakdown: ObaCategoryComparison[];
  fileTypeBreakdown: FileTypeComparison[];
  topMovers: { improvements: TopMover[]; regressions: TopMover[] } | null;
  impactAnalysis: CompareMeasuresResponse['impactAnalysis'] | null;
  isLoadingComparison: boolean;
  selectedSegment: string;
  setSelectedSegment: (value: string) => void;
  selectedObaCategory: string;
  setSelectedObaCategory: (value: string) => void;
  selectedSeverity: string;
  setSelectedSeverity: (value: string) => void;
}

export function CompareSubmissionsTab({
  submissions,
  compareSubmission1,
  setCompareSubmission1,
  compareSubmission2,
  setCompareSubmission2,
  sub1,
  sub2,
  comparisonMeasures,
  comparisonSummary,
  obaCategoryBreakdown,
  fileTypeBreakdown,
  topMovers,
  impactAnalysis,
  isLoadingComparison,
  selectedSegment,
  setSelectedSegment,
  selectedObaCategory,
  setSelectedObaCategory,
  selectedSeverity,
  setSelectedSeverity,
}: CompareSubmissionsTabProps) {
  return (
    <div className="space-y-6">
      {/* Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Submissions to Compare</CardTitle>
          <CardDescription>Choose two submissions for side-by-side analysis.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">First Submission</label>
              <Select value={compareSubmission1} onValueChange={setCompareSubmission1}>
                <SelectTrigger>
                  <SelectValue placeholder="Select submission..." />
                </SelectTrigger>
                <SelectContent>
                  {submissions.filter(s => s.status === "completed" && s.quality_score).map(sub => (
                    <SelectItem key={sub.id} value={sub.id}>
                      {sub.ticket_number} - {sub.period_display} ({sub.quality_score}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Second Submission</label>
              <Select value={compareSubmission2} onValueChange={setCompareSubmission2}>
                <SelectTrigger>
                  <SelectValue placeholder="Select submission..." />
                </SelectTrigger>
                <SelectContent>
                  {submissions.filter(s => s.status === "completed" && s.quality_score && s.id !== compareSubmission1).map(sub => (
                    <SelectItem key={sub.id} value={sub.id}>
                      {sub.ticket_number} - {sub.period_display} ({sub.quality_score}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comparison Results */}
      {sub1 && sub2 ? (
        <>
          {/* Side by Side Summary Cards */}
          <div className="grid grid-cols-2 gap-6">
            {/* Submission 1 */}
            <Card className="border-l-4 border-l-primary">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold">{sub1.ticket_number}</CardTitle>
                <CardDescription>{sub1.period_display} - {sub1.environment === "P" ? "Production" : "Test"}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-muted-foreground">Quality Score</div>
                    <div className="text-4xl font-bold text-primary">{sub1.quality_score}%</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Total Records</div>
                    <div className="text-2xl font-bold">{(sub1.total_records || 0).toLocaleString()}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                    <div className="text-xl font-bold text-emerald-700">{sub1.measures_passed || 0}</div>
                    <div className="text-xs text-emerald-600">Passed</div>
                  </div>
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                    <div className="text-xl font-bold text-amber-700">{sub1.measures_flagged || 0}</div>
                    <div className="text-xs text-amber-600">Flagged</div>
                  </div>
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                    <div className="text-xl font-bold text-red-700">{sub1.measures_failed || 0}</div>
                    <div className="text-xs text-red-600">Failed</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submission 2 */}
            <Card className="border-l-4 border-l-gray-400">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold">{sub2.ticket_number}</CardTitle>
                <CardDescription>{sub2.period_display} - {sub2.environment === "P" ? "Production" : "Test"}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-muted-foreground">Quality Score</div>
                    <div className="text-4xl font-bold">{sub2.quality_score}%</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Total Records</div>
                    <div className="text-2xl font-bold">{(sub2.total_records || 0).toLocaleString()}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                    <div className="text-xl font-bold text-emerald-700">{sub2.measures_passed || 0}</div>
                    <div className="text-xs text-emerald-600">Passed</div>
                  </div>
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                    <div className="text-xl font-bold text-amber-700">{sub2.measures_flagged || 0}</div>
                    <div className="text-xs text-amber-600">Flagged</div>
                  </div>
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                    <div className="text-xl font-bold text-red-700">{sub2.measures_failed || 0}</div>
                    <div className="text-xs text-red-600">Failed</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* What Changed Summary */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">What Changed</CardTitle>
                {isLoadingComparison && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
              </div>
              <CardDescription>Summary of improvements and regressions between submissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-6 gap-3">
                {/* Quality Change - Large */}
                <div className="col-span-2 p-4 rounded-lg bg-slate-50 border">
                  <div className="flex items-center gap-2 mb-1">
                    {((sub1.quality_score || 0) - (sub2.quality_score || 0)) >= 0 ?
                      <ArrowUpRight className="h-5 w-5 text-slate-600" /> :
                      <ArrowDownRight className="h-5 w-5 text-slate-600" />}
                    <span className="text-sm font-medium text-muted-foreground">Quality Change</span>
                  </div>
                  <div className={`text-3xl font-bold ${((sub1.quality_score || 0) - (sub2.quality_score || 0)) >= 0 ? "text-slate-700" : "text-slate-700"}`}>
                    {((sub1.quality_score || 0) - (sub2.quality_score || 0)) > 0 ? "+" : ""}{((sub1.quality_score || 0) - (sub2.quality_score || 0)).toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {sub1.quality_score}% vs {sub2.quality_score}%
                  </div>
                </div>

                {/* Improved */}
                <div className="p-4 rounded-lg bg-slate-50 border">
                  <div className="flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="h-4 w-4 text-slate-500" />
                    <span className="text-xs font-medium text-slate-600">Improved</span>
                  </div>
                  <div className="text-2xl font-bold text-slate-700">{comparisonSummary?.improved || 0}</div>
                  <div className="text-xs text-slate-500">rules</div>
                </div>

                {/* Worsened */}
                <div className="p-4 rounded-lg bg-slate-50 border">
                  <div className="flex items-center gap-1.5 mb-1">
                    <XCircle className="h-4 w-4 text-slate-500" />
                    <span className="text-xs font-medium text-slate-600">Worsened</span>
                  </div>
                  <div className="text-2xl font-bold text-slate-700">{comparisonSummary?.worsened || 0}</div>
                  <div className="text-xs text-slate-500">rules</div>
                </div>

                {/* New Issues */}
                <div className="p-4 rounded-lg bg-slate-50 border">
                  <div className="flex items-center gap-1.5 mb-1">
                    <AlertCircle className="h-4 w-4 text-slate-500" />
                    <span className="text-xs font-medium text-slate-600">New</span>
                  </div>
                  <div className="text-2xl font-bold text-slate-700">{comparisonSummary?.new || 0}</div>
                  <div className="text-xs text-slate-500">issues</div>
                </div>

                {/* Resolved */}
                <div className="p-4 rounded-lg bg-slate-50 border">
                  <div className="flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="h-4 w-4 text-slate-500" />
                    <span className="text-xs font-medium text-slate-600">Resolved</span>
                  </div>
                  <div className="text-2xl font-bold text-slate-700">{comparisonSummary?.resolved || 0}</div>
                  <div className="text-xs text-slate-500">issues</div>
                </div>
              </div>

              {/* Impact Analysis */}
              {impactAnalysis && (
                <div className="mt-4 pt-4 border-t">
                  <div className="text-sm font-medium mb-3">Primary Drivers of Change</div>
                  <div className="grid grid-cols-2 gap-3">
                    {impactAnalysis.primaryDrivers.map((driver, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-slate-50 border">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm text-slate-700">{driver.category}</span>
                          <span className={`text-sm font-bold ${driver.impact >= 0 ? 'text-slate-600' : 'text-slate-600'}`}>
                            {driver.impact > 0 ? '+' : ''}{driver.impact.toFixed(1)}%
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">{driver.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* OBA Category Comparison */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                <CardTitle>OBA Category Comparison</CardTitle>
              </div>
              <CardDescription>Quality scores broken down by T-MSIS Outcome Based Assessment categories</CardDescription>
            </CardHeader>
            <CardContent>
              {obaCategoryBreakdown.length > 0 ? (
                <div className="space-y-4">
                  {/* Chart */}
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={obaCategoryBreakdown} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                        <XAxis type="number" domain={[80, 100]} stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(v) => `${v}%`} />
                        <YAxis dataKey="category" type="category" width={140} stroke="hsl(var(--muted-foreground))" fontSize={11} />
                        <Tooltip
                          contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                          formatter={(value: number) => [`${value.toFixed(1)}%`, '']}
                        />
                        <Legend />
                        <Bar dataKey="sub1Quality" name={sub1.period_display} fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={12} />
                        <Bar dataKey="sub2Quality" name={sub2.period_display} fill="#94a3b8" radius={[0, 4, 4, 0]} barSize={12} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/30">
                          <th className="text-left py-2 px-3 font-semibold">OBA Category</th>
                          <th className="text-right py-2 px-3 font-semibold text-primary">{sub1.period_display}</th>
                          <th className="text-right py-2 px-3 font-semibold text-gray-500">{sub2.period_display}</th>
                          <th className="text-right py-2 px-3 font-semibold">Change</th>
                          <th className="text-center py-2 px-3 font-semibold">Trend</th>
                        </tr>
                      </thead>
                      <tbody>
                        {obaCategoryBreakdown.map((cat) => (
                          <tr key={cat.category} className="border-b hover:bg-muted/50">
                            <td className="py-2 px-3 font-medium">{cat.category}</td>
                            <td className="py-2 px-3 text-right text-primary font-semibold">{cat.sub1Quality.toFixed(1)}%</td>
                            <td className="py-2 px-3 text-right text-gray-500">{cat.sub2Quality.toFixed(1)}%</td>
                            <td className={`py-2 px-3 text-right font-semibold ${cat.qualityChange >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                              {cat.qualityChange > 0 ? '+' : ''}{cat.qualityChange.toFixed(1)}%
                            </td>
                            <td className="py-2 px-3 text-center">
                              {cat.trend === 'improved' && <span className="inline-flex items-center gap-1 text-emerald-600"><ArrowUpRight className="h-3 w-3" /> Better</span>}
                              {cat.trend === 'worsened' && <span className="inline-flex items-center gap-1 text-red-600"><ArrowDownRight className="h-3 w-3" /> Worse</span>}
                              {cat.trend === 'unchanged' && <span className="inline-flex items-center gap-1 text-gray-400"><Minus className="h-3 w-3" /> Same</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Select two submissions to see OBA category comparison
                </div>
              )}
            </CardContent>
          </Card>

          {/* File Type Comparison */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <CardTitle>T-MSIS File Comparison</CardTitle>
              </div>
              <CardDescription>Quality and error comparison across all 8 T-MSIS file types</CardDescription>
            </CardHeader>
            <CardContent>
              {fileTypeBreakdown.length > 0 ? (
                <div className="space-y-4">
                  {/* Chart */}
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={fileTypeBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="fileType" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                        <YAxis domain={[85, 100]} stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(v) => `${v}%`} />
                        <Tooltip
                          contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                          formatter={(value: number, name: string) => [`${value.toFixed(1)}%`, name]}
                        />
                        <Legend />
                        <Bar dataKey="sub1Quality" name={sub1.period_display} fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="sub2Quality" name={sub2.period_display} fill="#94a3b8" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/30">
                          <th className="text-left py-2 px-3 font-semibold">File</th>
                          <th className="text-left py-2 px-3 font-semibold">Name</th>
                          <th className="text-right py-2 px-3 font-semibold text-primary">{sub1.period_display} Quality</th>
                          <th className="text-right py-2 px-3 font-semibold text-gray-500">{sub2.period_display} Quality</th>
                          <th className="text-right py-2 px-3 font-semibold">Errors {sub1.period_display.split(' ')[0]}</th>
                          <th className="text-right py-2 px-3 font-semibold">Errors {sub2.period_display.split(' ')[0]}</th>
                          <th className="text-center py-2 px-3 font-semibold">Trend</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fileTypeBreakdown.map((file) => (
                          <tr key={file.fileType} className="border-b hover:bg-muted/50">
                            <td className="py-2 px-3 font-mono font-semibold">{file.fileType}</td>
                            <td className="py-2 px-3 text-muted-foreground">{file.fileName}</td>
                            <td className="py-2 px-3 text-right text-primary font-semibold">{file.sub1Quality.toFixed(1)}%</td>
                            <td className="py-2 px-3 text-right text-gray-500">{file.sub2Quality.toFixed(1)}%</td>
                            <td className="py-2 px-3 text-right tabular-nums">{file.sub1Errors.toLocaleString()}</td>
                            <td className="py-2 px-3 text-right tabular-nums">{file.sub2Errors.toLocaleString()}</td>
                            <td className="py-2 px-3 text-center">
                              {file.trend === 'improved' && (
                                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                  <ArrowUpRight className="h-3 w-3 mr-1" />+{file.qualityChange.toFixed(1)}%
                                </Badge>
                              )}
                              {file.trend === 'worsened' && (
                                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                                  <ArrowDownRight className="h-3 w-3 mr-1" />{file.qualityChange.toFixed(1)}%
                                </Badge>
                              )}
                              {file.trend === 'unchanged' && (
                                <Badge variant="outline" className="bg-gray-50 text-gray-500 border-gray-200">
                                  <Minus className="h-3 w-3 mr-1" />0%
                                </Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Select two submissions to see file type comparison
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Movers */}
          {topMovers && (topMovers.improvements.length > 0 || topMovers.regressions.length > 0) && (
            <div className="grid grid-cols-2 gap-6">
              {/* Top Improvements */}
              <Card className="border-l-4 border-l-emerald-400">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-emerald-600" />
                    <CardTitle className="text-base">Top Improvements</CardTitle>
                  </div>
                  <CardDescription>Measures with the biggest quality gains</CardDescription>
                </CardHeader>
                <CardContent>
                  {topMovers.improvements.length > 0 ? (
                    <div className="space-y-3">
                      {topMovers.improvements.slice(0, 5).map((mover, idx) => (
                        <div key={mover.ruleId} className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                            {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-mono text-xs text-emerald-700">{mover.ruleId}</div>
                            <div className="text-sm font-medium truncate">{mover.ruleName}</div>
                            <div className="text-xs text-muted-foreground">
                              {mover.segment} - {mover.previousStatus} → {mover.currentStatus}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-emerald-600">+{mover.qualityImpact.toFixed(1)}%</div>
                            <div className="text-xs text-emerald-600">-{mover.errorReduction} errors</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">No improvements found</div>
                  )}
                </CardContent>
              </Card>

              {/* Top Regressions */}
              <Card className="border-l-4 border-l-red-400">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="h-5 w-5 text-red-600" />
                    <CardTitle className="text-base">Regressions</CardTitle>
                  </div>
                  <CardDescription>Measures that need attention</CardDescription>
                </CardHeader>
                <CardContent>
                  {topMovers.regressions.length > 0 ? (
                    <div className="space-y-3">
                      {topMovers.regressions.slice(0, 5).map((mover, idx) => (
                        <div key={mover.ruleId} className="flex items-center gap-3 p-3 rounded-lg bg-red-50 border border-red-100">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-red-100 text-red-700 flex items-center justify-center text-xs font-bold">
                            {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-mono text-xs text-red-700">{mover.ruleId}</div>
                            <div className="text-sm font-medium truncate">{mover.ruleName}</div>
                            <div className="text-xs text-muted-foreground">
                              {mover.segment} - {mover.previousStatus} → {mover.currentStatus}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-red-600">{mover.qualityImpact.toFixed(1)}%</div>
                            <div className="text-xs text-red-600">+{Math.abs(mover.errorReduction)} errors</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-emerald-600 font-medium">No regressions - great job!</div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Filters for Detailed Comparison */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">Filter Detailed Comparison</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Segment</label>
                  <Select value={selectedSegment} onValueChange={setSelectedSegment}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SEGMENT_NAMES.map(seg => (
                        <SelectItem key={seg.value} value={seg.value}>{seg.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">OBA Category</label>
                  <Select value={selectedObaCategory} onValueChange={setSelectedObaCategory}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OBA_CATEGORIES.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Severity</label>
                  <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Severities</SelectItem>
                      <SelectItem value="Critical">Critical</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Measures Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Detailed Measures Comparison</CardTitle>
                  <CardDescription>
                    Individual measure results showing status changes and error count differences
                    {comparisonSummary && (
                      <span className="ml-2">
                        - {comparisonSummary.improved} improved - {comparisonSummary.worsened} worsened - {comparisonSummary.total} total rules
                      </span>
                    )}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Filtering: {selectedSegment === "all" ? "All Segments" : selectedSegment} | {selectedObaCategory === "all" ? "All Categories" : selectedObaCategory} | {selectedSeverity === "all" ? "All Severities" : selectedSeverity}</span>
                  {isLoadingComparison && <Loader2 className="h-4 w-4 animate-spin" />}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Measures Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="text-left py-3 px-3 font-semibold text-primary">MEASURE ID</th>
                      <th className="text-left py-3 px-3 font-semibold text-primary">SEGMENT</th>
                      <th className="text-left py-3 px-3 font-semibold text-primary">OBA CATEGORY</th>
                      <th className="text-left py-3 px-3 font-semibold text-primary">SEVERITY</th>
                      <th className="text-center py-3 px-3 font-semibold">{sub1.period_display} Status</th>
                      <th className="text-right py-3 px-3 font-semibold">{sub1.period_display} Errors</th>
                      <th className="text-center py-3 px-3 font-semibold">{sub2.period_display} Status</th>
                      <th className="text-right py-3 px-3 font-semibold">{sub2.period_display} Errors</th>
                      <th className="text-center py-3 px-3 font-semibold">TREND</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoadingComparison ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-muted-foreground">
                          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                          Loading comparison data...
                        </td>
                      </tr>
                    ) : comparisonMeasures.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-muted-foreground">
                          {compareSubmission1 && compareSubmission2
                            ? "No measure differences found between these submissions for the selected filters"
                            : "Select two submissions above to compare measure results"}
                        </td>
                      </tr>
                    ) : (
                      comparisonMeasures.map((measure) => (
                        <tr key={measure.ruleId} className="border-b hover:bg-muted/50">
                          <td className="py-3 px-3 font-mono text-xs font-semibold">{measure.ruleId}</td>
                          <td className="py-3 px-3">{measure.segment}</td>
                          <td className="py-3 px-3">{measure.obaCategory}</td>
                          <td className="py-3 px-3">
                            <Badge
                              variant="outline"
                              className={
                                measure.severity === "Critical" ? "bg-red-50 text-red-700 border-red-200" :
                                measure.severity === "High" ? "bg-orange-50 text-orange-700 border-orange-200" :
                                measure.severity === "Medium" ? "bg-amber-50 text-amber-700 border-amber-200" :
                                "bg-slate-50 text-slate-600 border-slate-200"
                              }
                            >
                              {measure.severity}
                            </Badge>
                          </td>
                          <td className="py-3 px-3 text-center">
                            {measure.sub1Status ? (
                              <Badge
                                variant="outline"
                                className={
                                  measure.sub1Status === "Passed" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                  measure.sub1Status === "Flagged" ? "bg-amber-50 text-amber-700 border-amber-200" :
                                  "bg-red-50 text-red-700 border-red-200"
                                }
                              >
                                {measure.sub1Status}
                              </Badge>
                            ) : <span className="text-gray-400">-</span>}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold">
                            {measure.sub1ErrorCount > 0 ? measure.sub1ErrorCount.toLocaleString() : "-"}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {measure.sub2Status ? (
                              <Badge
                                variant="outline"
                                className={
                                  measure.sub2Status === "Passed" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                  measure.sub2Status === "Flagged" ? "bg-amber-50 text-amber-700 border-amber-200" :
                                  "bg-red-50 text-red-700 border-red-200"
                                }
                              >
                                {measure.sub2Status}
                              </Badge>
                            ) : <span className="text-gray-400">-</span>}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold">
                            {measure.sub2ErrorCount > 0 ? measure.sub2ErrorCount.toLocaleString() : "-"}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {measure.trend === 'improved' && <span className="text-emerald-600 font-medium">Improved</span>}
                            {measure.trend === 'worsened' && <span className="text-red-600 font-medium">Worsened</span>}
                            {measure.trend === 'new' && <span className="text-blue-600 font-medium">New</span>}
                            {measure.trend === 'resolved' && <span className="text-purple-600 font-medium">Resolved</span>}
                            {measure.trend === 'unchanged' && <span className="text-gray-400">-</span>}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Target className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">Select Submissions to Compare</h3>
            <p className="text-muted-foreground mt-2 max-w-md mx-auto">
              Choose two completed submissions from the dropdowns above to view a detailed
              side-by-side comparison of quality scores, error rates, and file metrics.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
