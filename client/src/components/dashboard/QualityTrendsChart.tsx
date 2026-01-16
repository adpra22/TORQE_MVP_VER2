import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { QualityScoreTooltip } from "@/components/ui/chart-tooltip";

interface ChartDataPoint {
  month: string;
  score?: number;
  production?: number;
  test?: number;
}

// CMS Priority Category type - exported for use in parent components
export type PriorityCategory = "critical" | "high" | "expenditures";

// Priority category metadata for display
const PRIORITY_CATEGORIES: Record<PriorityCategory, { label: string; color: string; description: string }> = {
  critical: {
    label: "Critical Priority",
    color: "#dc2626", // red-600
    description: "Issues making data unusable or affecting TAF"
  },
  high: {
    label: "High Priority",
    color: "#d97706", // amber-600
    description: "Accuracy/completeness issues impacting research"
  },
  expenditures: {
    label: "Expenditures",
    color: "#059669", // emerald-600
    description: "Specific focus area for data quality"
  }
};

interface QualityTrendsChartProps {
  chartData: ChartDataPoint[];
  isMultiEnvChart: boolean;
  trendMonths: number;
  onTrendMonthsChange: (months: number) => void;
  isLoading: boolean;
  qualityTarget?: number;
  // CMS Priority Category Targets
  qualityTargetCritical?: number;
  qualityTargetHigh?: number;
  qualityTargetExpenditures?: number;
  // Priority category selection (controlled by parent for data fetching)
  selectedPriority: PriorityCategory;
  onPriorityChange: (category: PriorityCategory) => void;
}

export function QualityTrendsChart({
  chartData,
  isMultiEnvChart,
  trendMonths,
  onTrendMonthsChange,
  isLoading,
  qualityTarget = 90,
  qualityTargetCritical = 100,
  qualityTargetHigh = 99,
  qualityTargetExpenditures = 95,
  selectedPriority,
  onPriorityChange,
}: QualityTrendsChartProps) {

  // Get the target value based on selected priority category
  const getTargetForPriority = (priority: PriorityCategory): number => {
    switch (priority) {
      case "critical":
        return qualityTargetCritical;
      case "high":
        return qualityTargetHigh;
      case "expenditures":
        return qualityTargetExpenditures;
      default:
        return qualityTarget;
    }
  };

  const currentTarget = getTargetForPriority(selectedPriority);
  const currentCategory = PRIORITY_CATEGORIES[selectedPriority];

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle>Quality Score Trends</CardTitle>
          <CardDescription>Historical view of data quality performance</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          {/* Priority Category Filter */}
          <Select
            value={selectedPriority}
            onValueChange={(value) => onPriorityChange(value as PriorityCategory)}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Select target" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="critical">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600" />
                  Critical (100%)
                </div>
              </SelectItem>
              <SelectItem value="high">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-600" />
                  High (99%)
                </div>
              </SelectItem>
              <SelectItem value="expenditures">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  Expenditures (95%)
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
          {/* Time Period Filter */}
          <Select
            value={String(trendMonths)}
            onValueChange={(value) => onTrendMonthsChange(Number(value))}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">3 Months</SelectItem>
              <SelectItem value="6">6 Months</SelectItem>
              <SelectItem value="12">1 Year</SelectItem>
              <SelectItem value="18">18 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="h-[280px]">
        {isLoading ? (
          <div className="flex items-center justify-center h-full" role="status">
            <Loader2 className="h-6 w-6 animate-spin text-orange-500" aria-hidden="true" />
            <span className="sr-only">Loading quality trends...</span>
          </div>
        ) : chartData.length > 0 ? (
          <div
            className="h-full"
            role="img"
            aria-label={`Quality score trends chart showing ${trendMonths} months of data with ${currentTarget}% ${currentCategory.label} target. ${isMultiEnvChart ? 'Comparing Production and Test environments.' : `Current average score: ${chartData.length > 0 ? chartData[chartData.length - 1]?.score || 'N/A' : 'N/A'}%.`}`}
          >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorProduction" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorTest" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                fontSize={12}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                fontSize={12}
                stroke="hsl(var(--muted-foreground))"
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              {/* Quality Target Reference Line - uses selected priority category */}
              <ReferenceLine
                y={currentTarget}
                stroke={currentCategory.color}
                strokeDasharray="6 4"
                strokeWidth={1.5}
                label={{
                  value: `${currentTarget}% ${currentCategory.label}`,
                  position: "insideTopRight",
                  fill: currentCategory.color,
                  fontSize: 11,
                  fontWeight: 500
                }}
              />
              <Tooltip
                content={<QualityScoreTooltip showTarget={true} target={currentTarget} />}
              />
              {isMultiEnvChart && (
                <Legend
                  verticalAlign="top"
                  align="right"
                  height={36}
                  formatter={(value: string) => (
                    <span style={{ color: 'hsl(var(--foreground))', fontSize: '12px' }}>
                      {value === 'production' ? 'Production' : value === 'test' ? 'Test' : value}
                    </span>
                  )}
                />
              )}
              {isMultiEnvChart && (
                <Area
                  type="monotone"
                  dataKey="production"
                  name="production"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorProduction)"
                  connectNulls
                  isAnimationActive={true}
                  animationDuration={800}
                  animationBegin={0}
                  animationEasing="ease-out"
                />
              )}
              {isMultiEnvChart && (
                <Area
                  type="monotone"
                  dataKey="test"
                  name="test"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorTest)"
                  connectNulls
                  isAnimationActive={true}
                  animationDuration={800}
                  animationBegin={200}
                  animationEasing="ease-out"
                />
              )}
              {!isMultiEnvChart && (
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#f97316"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorScore)"
                  connectNulls
                  isAnimationActive={true}
                  animationDuration={1000}
                  animationBegin={100}
                  animationEasing="ease-out"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            No trend data available
          </div>
        )}
      </CardContent>
    </Card>
  );
}
