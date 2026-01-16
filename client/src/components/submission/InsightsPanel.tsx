import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis as RechartsXAxis,
  YAxis as RechartsYAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";
import {
  rootCauseAnalysis,
  benchmarkComparisons,
  borderlineMeasures,
  getAlertsSummary
} from "@/lib/mockAlerts";

export function InsightsPanel() {
  // Collapsible sections state
  const [rootCauseOpen, setRootCauseOpen] = useState(true);
  const [benchmarkOpen, setBenchmarkOpen] = useState(true);
  const [atRiskOpen, setAtRiskOpen] = useState(true);

  // Filter state
  const [rootCauseTypeFilter, setRootCauseTypeFilter] = useState<string>("all");
  const [atRiskLevelFilter, setAtRiskLevelFilter] = useState<string>("high");
  const [benchmarkStatusFilter, setBenchmarkStatusFilter] = useState<string>("all");

  // Sort state
  const [rootCauseSortCol, setRootCauseSortCol] = useState<string>("errorCount");
  const [rootCauseSortDir, setRootCauseSortDir] = useState<"asc" | "desc">("desc");
  const [benchmarkSortCol, setBenchmarkSortCol] = useState<string>("stateValue");
  const [benchmarkSortDir, setBenchmarkSortDir] = useState<"asc" | "desc">("desc");

  const alertsSummary = getAlertsSummary();

  // Filter root cause data
  const filteredRootCause = rootCauseAnalysis.filter(item =>
    rootCauseTypeFilter === "all" || item.sourceType === rootCauseTypeFilter
  ).sort((a, b) => {
    const aVal = a[rootCauseSortCol as keyof typeof a];
    const bVal = b[rootCauseSortCol as keyof typeof b];
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return rootCauseSortDir === 'asc' ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });

  // Filter benchmark data
  const filteredBenchmark = benchmarkComparisons.filter(item =>
    benchmarkStatusFilter === "all" || item.status === benchmarkStatusFilter
  ).sort((a, b) => {
    const aVal = a[benchmarkSortCol as keyof typeof a];
    const bVal = b[benchmarkSortCol as keyof typeof b];
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return benchmarkSortDir === 'asc' ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });

  // Filter at-risk data
  const filteredAtRisk = borderlineMeasures.filter(item =>
    atRiskLevelFilter === "all" || item.riskLevel === atRiskLevelFilter
  );

  // Sortable header component
  const SortHeader = ({ column, label, sortCol, sortDir, onSort }: {
    column: string;
    label: string;
    sortCol: string;
    sortDir: "asc" | "desc";
    onSort: (col: string) => void;
  }) => (
    <TableHead
      className="cursor-pointer hover:bg-muted/80 select-none"
      onClick={() => onSort(column)}
    >
      <div className="flex items-center gap-1">
        {label}
        {sortCol === column ? (
          sortDir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-30" />
        )}
      </div>
    </TableHead>
  );

  return (
    <div className="space-y-6">
      {/* Summary Cards - Subtle styling */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-red-400">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground uppercase tracking-wide">High Risk Measures</div>
            <div className="text-2xl font-semibold text-red-600 mt-1">{alertsSummary.highRiskCount}</div>
            <div className="text-xs text-muted-foreground mt-1">Require immediate attention</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-400">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Medium Risk</div>
            <div className="text-2xl font-semibold text-amber-600 mt-1">{alertsSummary.mediumRiskCount}</div>
            <div className="text-xs text-muted-foreground mt-1">Monitor closely</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-400">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Root Causes Identified</div>
            <div className="text-2xl font-semibold text-blue-600 mt-1">{alertsSummary.rootCauseCount}</div>
            <div className="text-xs text-muted-foreground mt-1">Error patterns found</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-400">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Below Benchmark</div>
            <div className="text-2xl font-semibold text-emerald-600 mt-1">{alertsSummary.belowBenchmark}</div>
            <div className="text-xs text-muted-foreground mt-1">Outperforming peers</div>
          </CardContent>
        </Card>
      </div>

      {/* Root Cause Analysis Section - Collapsible with filter */}
      <Collapsible open={rootCauseOpen} onOpenChange={setRootCauseOpen}>
        <Card>
          <CollapsibleTrigger className="w-full">
            <CardHeader className="pb-2 hover:bg-muted/30 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base font-medium">Root Cause Analysis</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Top sources of data quality issues</span>
                  {rootCauseOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0">
              {/* Filter */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b">
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground">Source Type:</Label>
                  <Select value={rootCauseTypeFilter} onValueChange={setRootCauseTypeFilter}>
                    <SelectTrigger className="h-8 w-[140px] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="provider">Provider</SelectItem>
                      <SelectItem value="county">County</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                      <SelectItem value="plan">Plan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <span className="text-xs text-muted-foreground">
                  Showing {filteredRootCause.length} of {rootCauseAnalysis.length} items
                </span>
              </div>
              <div className="border rounded-md overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="font-medium">Issue</TableHead>
                      <TableHead className="font-medium">Source</TableHead>
                      <TableHead className="font-medium">Type</TableHead>
                      <SortHeader
                        column="errorCount"
                        label="Error Count"
                        sortCol={rootCauseSortCol}
                        sortDir={rootCauseSortDir}
                        onSort={(col) => {
                          if (rootCauseSortCol === col) {
                            setRootCauseSortDir(rootCauseSortDir === 'asc' ? 'desc' : 'asc');
                          } else {
                            setRootCauseSortCol(col);
                            setRootCauseSortDir('desc');
                          }
                        }}
                      />
                      <SortHeader
                        column="percentageOfTotal"
                        label="% of Total"
                        sortCol={rootCauseSortCol}
                        sortDir={rootCauseSortDir}
                        onSort={(col) => {
                          if (rootCauseSortCol === col) {
                            setRootCauseSortDir(rootCauseSortDir === 'asc' ? 'desc' : 'asc');
                          } else {
                            setRootCauseSortCol(col);
                            setRootCauseSortDir('desc');
                          }
                        }}
                      />
                      <TableHead className="font-medium">Recommendation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRootCause.map(item => (
                      <TableRow key={item.id} className="hover:bg-muted/20">
                        <TableCell>
                          <div>
                            <div className="font-medium text-sm">{item.issue}</div>
                            <div className="text-xs text-muted-foreground font-mono">{item.measureId}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{item.source}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs font-normal capitalize">
                            {item.sourceType}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm">{item.errorCount.toLocaleString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-orange-400 rounded-full"
                                style={{ width: `${item.percentageOfTotal}%` }}
                              />
                            </div>
                            <span className="font-mono text-xs text-muted-foreground w-8">{item.percentageOfTotal}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[220px]">{item.recommendation}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Benchmark Comparisons Section - Collapsible with filter */}
      <Collapsible open={benchmarkOpen} onOpenChange={setBenchmarkOpen}>
        <Card>
          <CollapsibleTrigger className="w-full">
            <CardHeader className="pb-2 hover:bg-muted/30 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base font-medium">Benchmark Comparisons</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">How NC compares to national and peer state averages</span>
                  {benchmarkOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-6">
                {/* Benchmark Chart */}
                <div className="border rounded-lg p-4 bg-muted/20">
                  <div className="h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={filteredBenchmark.slice(0, 6)}
                        layout="vertical"
                        margin={{ left: 10, right: 20, top: 10, bottom: 10 }}
                        barGap={2}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={true} vertical={false} />
                        <RechartsXAxis
                          type="number"
                          fontSize={10}
                          tickFormatter={(v) => `${v}%`}
                          tickLine={false}
                          axisLine={{ stroke: '#e5e7eb' }}
                        />
                        <RechartsYAxis
                          type="category"
                          dataKey="measureId"
                          fontSize={10}
                          width={70}
                          tickLine={false}
                          axisLine={false}
                        />
                        <RechartsTooltip
                          contentStyle={{
                            borderRadius: '6px',
                            fontSize: '12px',
                            border: '1px solid #e5e7eb',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                          }}
                          formatter={(value: number) => [`${value.toFixed(2)}%`]}
                        />
                        <Bar dataKey="stateValue" name="NC Value" fill="#3b82f6" radius={[0, 2, 2, 0]} barSize={12} />
                        <Bar dataKey="nationalAverage" name="National Avg" fill="#d1d5db" radius={[0, 2, 2, 0]} barSize={12} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-2 bg-blue-500 rounded-sm"></div>
                      <span>NC Value</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-2 bg-gray-300 rounded-sm"></div>
                      <span>National Avg</span>
                    </div>
                  </div>
                </div>
                {/* Benchmark Table */}
                <div>
                  {/* Filter */}
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex items-center gap-2">
                      <Label className="text-xs text-muted-foreground">Status:</Label>
                      <Select value={benchmarkStatusFilter} onValueChange={setBenchmarkStatusFilter}>
                        <SelectTrigger className="h-8 w-[140px] text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="above">Above Avg</SelectItem>
                          <SelectItem value="below">Below Avg</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="border rounded-md overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30">
                          <TableHead className="font-medium">Measure</TableHead>
                          <SortHeader
                            column="stateValue"
                            label="NC"
                            sortCol={benchmarkSortCol}
                            sortDir={benchmarkSortDir}
                            onSort={(col) => {
                              if (benchmarkSortCol === col) {
                                setBenchmarkSortDir(benchmarkSortDir === 'asc' ? 'desc' : 'asc');
                              } else {
                                setBenchmarkSortCol(col);
                                setBenchmarkSortDir('desc');
                              }
                            }}
                          />
                          <SortHeader
                            column="nationalAverage"
                            label="National"
                            sortCol={benchmarkSortCol}
                            sortDir={benchmarkSortDir}
                            onSort={(col) => {
                              if (benchmarkSortCol === col) {
                                setBenchmarkSortDir(benchmarkSortDir === 'asc' ? 'desc' : 'asc');
                              } else {
                                setBenchmarkSortCol(col);
                                setBenchmarkSortDir('desc');
                              }
                            }}
                          />
                          <TableHead className="font-medium">Comparison</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredBenchmark.map(item => (
                          <TableRow key={item.id} className="hover:bg-muted/20">
                            <TableCell className="text-xs font-mono">{item.measureId}</TableCell>
                            <TableCell className="text-right font-mono text-sm">{item.stateValue.toFixed(2)}%</TableCell>
                            <TableCell className="text-right font-mono text-sm">{item.nationalAverage.toFixed(2)}%</TableCell>
                            <TableCell>
                              <span className={`text-xs ${
                                item.status === 'above' ? 'text-red-600' :
                                item.status === 'below' ? 'text-emerald-600' :
                                'text-gray-600'
                              }`}>
                                {item.comparison}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* At-Risk Measures Section - Collapsible with filter */}
      <Collapsible open={atRiskOpen} onOpenChange={setAtRiskOpen}>
        <Card>
          <CollapsibleTrigger className="w-full">
            <CardHeader className="pb-2 hover:bg-muted/30 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base font-medium">At-Risk Measures</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Measures near threshold that may fail soon</span>
                  {atRiskOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0">
              {/* Filter */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b">
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground">Risk Level:</Label>
                  <Select value={atRiskLevelFilter} onValueChange={setAtRiskLevelFilter}>
                    <SelectTrigger className="h-8 w-[140px] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <span className="text-xs text-muted-foreground">
                  Showing {filteredAtRisk.length} of {borderlineMeasures.length} measures
                </span>
              </div>
              <div className="space-y-2">
                {filteredAtRisk.map(item => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-md border hover:bg-muted/20 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Badge
                        variant="secondary"
                        className={`text-[10px] font-medium w-14 justify-center ${
                          item.riskLevel === 'high' ? 'bg-red-100 text-red-700' :
                          item.riskLevel === 'medium' ? 'bg-amber-100 text-amber-700' :
                          'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {item.riskLevel.toUpperCase()}
                      </Badge>
                      <div>
                        <div className="font-medium text-sm">{item.measureName}</div>
                        <div className="text-xs text-muted-foreground font-mono">{item.measureId}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <div className="text-right">
                        <div className="text-[10px] text-muted-foreground uppercase">Current</div>
                        <div className="font-mono text-sm">{item.currentValue.toFixed(2)}%</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-muted-foreground uppercase">Threshold</div>
                        <div className="font-mono text-sm">{item.threshold.toFixed(2)}%</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-muted-foreground uppercase">Distance</div>
                        <div className={`font-mono text-sm ${
                          item.currentValue > item.threshold ? 'text-red-600' : 'text-emerald-600'
                        }`}>
                          {item.currentValue > item.threshold ? '+' : ''}{(item.currentValue - item.threshold).toFixed(2)}%
                        </div>
                      </div>
                      <div className="flex items-center gap-1 w-20">
                        {item.trend === 'worsening' && <TrendingUp className="h-3.5 w-3.5 text-red-500" />}
                        {item.trend === 'stable' && <Minus className="h-3.5 w-3.5 text-gray-400" />}
                        {item.trend === 'improving' && <TrendingDown className="h-3.5 w-3.5 text-emerald-500" />}
                        <span className="text-xs text-muted-foreground capitalize">{item.trend}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredAtRisk.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No measures match the selected filter
                  </div>
                )}
              </div>
              {/* Recommendation footer */}
              {filteredAtRisk.some(m => m.projectedFailureDate) && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Projected Failures</h4>
                  <div className="flex flex-wrap gap-2">
                    {filteredAtRisk.filter(m => m.projectedFailureDate).map(m => (
                      <span key={m.id} className="text-xs px-2 py-1 bg-red-50 text-red-700 rounded">
                        {m.measureId}: {m.projectedFailureDate}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
}
