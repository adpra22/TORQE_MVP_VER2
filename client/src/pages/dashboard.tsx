import { useState, useEffect, useCallback, useMemo } from "react";
import { useFilter } from "@/context/FilterContext";
import { useStateConfig } from "@/hooks/use-state-config";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertCircle,
  Loader2,
  Activity
} from "lucide-react";
import { getDashboardStats, getSubmissions, getQualityTrends } from "@/lib/api";
import { ActivityTimeline } from "@/components/activity-timeline";
import {
  KPICards,
  QualityTrendsChart,
  AlertsPanel,
  NeedsAttentionList,
} from "@/components/dashboard";
import type { PriorityCategory } from "@/components/dashboard/QualityTrendsChart";

interface DashboardData {
  statusCounts: Record<string, number>;
  environmentCounts: Record<string, number>;
  recentSubmissions: number;
  averageQualityScore: number;
  measureSummary: {
    total: number;
    passed: number;
    flagged: number;
    failed: number;
  };
  submissionsTrend: Array<{ month: string; count: number }>;
  stateDistribution: Array<{ stateCode: string; count: number }>;
}

interface Submission {
  id: string;
  ticket_number: string;
  state_code: string;
  period_display: string;
  environment: string;
  status: string;
  quality_score: number | null;
  created_at: string;
}

interface QualityTrend {
  month: string;
  avgScore: number;
  submissionCount: number;
}

interface QualityTrendByEnv {
  month: string;
  environment: string;
  avgScore: number;
  submissionCount: number;
}

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [qualityTrends, setQualityTrends] = useState<QualityTrend[]>([]);
  const [qualityTrendsByEnv, setQualityTrendsByEnv] = useState<QualityTrendByEnv[]>([]);
  const [trendMonths, setTrendMonths] = useState<number>(6);
  const [priorityCategory, setPriorityCategory] = useState<PriorityCategory>("critical");
  const [isLoading, setIsLoading] = useState(true);
  const [isTrendsLoading, setIsTrendsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get global filters from context
  const { getEnvironmentParam, searchQuery, environmentFilter } = useFilter();

  // Get state configuration (submission deadline, quality target, etc.)
  const {
    getDaysUntilDeadline,
    getDeadlineUrgency,
    qualityScoreTarget,
    qualityTargetCritical,
    qualityTargetHigh,
    qualityTargetExpenditures,
    submissionDeadlineDay
  } = useStateConfig();

  // Debounced search to avoid too many API calls
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch dashboard data when filters change
  const fetchDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      const envParam = getEnvironmentParam();

      const [dashboardRes, submissionsRes, trendsRes] = await Promise.all([
        getDashboardStats({ environment: envParam, search: debouncedSearch }),
        getSubmissions({ pageSize: 5, environment: envParam, search: debouncedSearch }),
        getQualityTrends({ months: trendMonths, environment: envParam, search: debouncedSearch, category: priorityCategory })
      ]);

      if (dashboardRes.success) {
        setDashboardData(dashboardRes.data);
      }
      if (submissionsRes.success) {
        setSubmissions(submissionsRes.data.data || []);
      }
      if (trendsRes.success) {
        setQualityTrends(trendsRes.data || []);
        // Store environment-specific data if available (when no filter is applied)
        setQualityTrendsByEnv(trendsRes.dataByEnvironment || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setIsLoading(false);
    }
  }, [getEnvironmentParam, debouncedSearch, trendMonths, environmentFilter, priorityCategory]);

  // Fetch initial dashboard data and when filters change
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Fetch trends when trend months or priority category filter changes (separate effect for just trends)
  useEffect(() => {
    async function fetchTrends() {
      if (isLoading) return; // Skip if initial load is still in progress
      try {
        setIsTrendsLoading(true);
        const envParam = getEnvironmentParam();
        const trendsRes = await getQualityTrends({ months: trendMonths, environment: envParam, search: debouncedSearch, category: priorityCategory });
        if (trendsRes.success) {
          setQualityTrends(trendsRes.data || []);
          setQualityTrendsByEnv(trendsRes.dataByEnvironment || []);
        }
      } catch (err) {
        console.error('Failed to fetch trends:', err);
      } finally {
        setIsTrendsLoading(false);
      }
    }

    fetchTrends();
  }, [trendMonths, priorityCategory, isLoading, getEnvironmentParam, debouncedSearch]);

  // Calculate days until submission deadline (uses configurable deadline day from state config)
  const daysUntilDeadline = getDaysUntilDeadline();
  const deadlineUrgency = getDeadlineUrgency();

  const processingCount = dashboardData?.statusCounts?.['processing'] || dashboardData?.statusCounts?.['submitted'] || 0;
  const failedMeasures = dashboardData?.measureSummary?.failed || 0;
  const flaggedMeasures = dashboardData?.measureSummary?.flagged || 0;

  // Transform quality trends for chart
  // When showing "All" environments and we have env-specific data, create combined data with both Production and Test scores
  const { chartData, isMultiEnvChart } = useMemo(() => {
    const hasEnvData = qualityTrendsByEnv.length > 0;
    const shouldShowMultiEnv = environmentFilter === "All" && hasEnvData;

    if (shouldShowMultiEnv) {
      // Group by month and create combined objects
      const monthMap = new Map<string, { month: string; production?: number; test?: number }>();

      qualityTrendsByEnv.forEach(t => {
        const existing = monthMap.get(t.month) || { month: t.month };
        if (t.environment === 'P') {
          existing.production = t.avgScore;
        } else if (t.environment === 'T') {
          existing.test = t.avgScore;
        }
        monthMap.set(t.month, existing);
      });

      return {
        chartData: Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month)),
        isMultiEnvChart: true
      };
    }

    return {
      chartData: qualityTrends.map(t => ({
        month: t.month,
        score: t.avgScore
      })),
      isMultiEnvChart: false
    };
  }, [environmentFilter, qualityTrendsByEnv, qualityTrends]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96" role="status" aria-label="Loading dashboard">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" aria-hidden="true" />
        <span className="sr-only">Loading dashboard data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96" role="alert" aria-live="assertive">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" aria-hidden="true" />
          <p className="text-lg font-medium">Failed to load dashboard</p>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of submission activity and data quality metrics.</p>
      </div>

      {/* KPI Cards */}
      <KPICards
        daysUntilDeadline={daysUntilDeadline}
        deadlineUrgency={deadlineUrgency}
        processingCount={processingCount}
        failedMeasures={failedMeasures}
        flaggedMeasures={flaggedMeasures}
        submissionDeadlineDay={submissionDeadlineDay}
      />

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quality Trends Chart - 2 cols */}
        <QualityTrendsChart
          chartData={chartData}
          isMultiEnvChart={isMultiEnvChart}
          trendMonths={trendMonths}
          onTrendMonthsChange={setTrendMonths}
          isLoading={isTrendsLoading}
          qualityTarget={qualityScoreTarget}
          qualityTargetCritical={qualityTargetCritical}
          qualityTargetHigh={qualityTargetHigh}
          qualityTargetExpenditures={qualityTargetExpenditures}
          selectedPriority={priorityCategory}
          onPriorityChange={setPriorityCategory}
        />

        {/* Alerts Panel - 1 col */}
        <AlertsPanel
          failedMeasures={failedMeasures}
          flaggedMeasures={flaggedMeasures}
          processingCount={processingCount}
          submissions={submissions}
        />

        {/* Needs Attention - 2 cols */}
        <NeedsAttentionList failedMeasures={failedMeasures} />

        {/* Recent Activity - 1 col */}
        <Card className="flex flex-col h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 pt-0 overflow-hidden">
            <ActivityTimeline maxItems={3} showViewAll={true} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
