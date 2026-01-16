import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  BarChart3,
  LineChartIcon,
  PieChartIcon,
  AlertTriangle,
  Loader2
} from "lucide-react";
import { useFilter } from "@/context/FilterContext";
import {
  getDashboardStats,
  getQualityTrends,
  getRulePerformance,
  getFileTypeStats,
  getSubmissions,
  compareMeasures,
  getComprehensiveTrends,
  type MeasureComparison,
  type CompareMeasuresResponse,
  type ObaCategoryComparison,
  type FileTypeComparison,
  type TopMover
} from "@/lib/api";
import { ExportButton } from "@/components/ui/export-button";
import { getAnalyticsExportColumns } from "@/lib/export";

// Import extracted components
import {
  QualityAnalysisTab,
  TrendsTab,
  CompareSubmissionsTab,
  ErrorAnalysisTab,
  type DashboardData,
  type QualityTrend,
  type FileTypeStat,
  type RulePerformance,
  type Submission,
  type ComprehensiveTrendsData,
  type FileQualityData,
  type TopFailingRule,
  type ErrorBySeverity
} from "@/components/analytics";

export default function Analytics() {
  const [, navigate] = useLocation();
  const [selectedPeriod, setSelectedPeriod] = useState("6");
  const [compareSubmission1, setCompareSubmission1] = useState<string>("");
  const [compareSubmission2, setCompareSubmission2] = useState<string>("");

  // Comparison filters
  const [selectedSegment, setSelectedSegment] = useState<string>("all");
  const [selectedObaCategory, setSelectedObaCategory] = useState<string>("all");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all");

  // Use global filter context
  const { environmentFilter, setEnvironmentFilter, searchQuery, getEnvironmentParam } = useFilter();

  // Helper to find submission by month and navigate
  const navigateToSubmissionByMonth = (month: string, tab?: string) => {
    const submission = submissions.find(s => {
      const submittedDate = new Date(s.submitted_at || '');
      const monthYear = submittedDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      return monthYear === month;
    });
    if (submission) {
      navigate(`/submissions/${submission.id}${tab ? `?tab=${tab}` : ''}`);
    }
  };

  // Data states
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [qualityTrends, setQualityTrends] = useState<QualityTrend[]>([]);
  const [fileTypeStats, setFileTypeStats] = useState<FileTypeStat[]>([]);
  const [rulePerformance, setRulePerformance] = useState<RulePerformance[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Comparison measures data from API
  const [comparisonMeasures, setComparisonMeasures] = useState<MeasureComparison[]>([]);
  const [comparisonSummary, setComparisonSummary] = useState<CompareMeasuresResponse['summary'] | null>(null);
  const [obaCategoryBreakdown, setObaCategoryBreakdown] = useState<ObaCategoryComparison[]>([]);
  const [fileTypeBreakdown, setFileTypeBreakdown] = useState<FileTypeComparison[]>([]);
  const [topMovers, setTopMovers] = useState<{ improvements: TopMover[]; regressions: TopMover[] } | null>(null);
  const [impactAnalysis, setImpactAnalysis] = useState<CompareMeasuresResponse['impactAnalysis'] | null>(null);
  const [isLoadingComparison, setIsLoadingComparison] = useState(false);

  // Comprehensive trends data
  const [comprehensiveTrends, setComprehensiveTrends] = useState<ComprehensiveTrendsData | null>(null);

  // Trends tab filters
  const [trendObaCategory, setTrendObaCategory] = useState<string>("all");
  const [trendFileType, setTrendFileType] = useState<string>("all");
  const [trendRule, setTrendRule] = useState<string>("all");

  // Tab animation key - changes when tab switches to trigger re-animation
  const [animationKey, setAnimationKey] = useState(0);
  const [activeTab, setActiveTab] = useState("quality");

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch all analytics data
  const fetchAnalyticsData = useCallback(async () => {
    try {
      setIsLoading(true);
      const envParam = getEnvironmentParam();

      const [dashboardRes, trendsRes, fileTypesRes, rulesRes, submissionsRes, comprehensiveRes] = await Promise.all([
        getDashboardStats({ environment: envParam, search: debouncedSearch }),
        getQualityTrends({ months: parseInt(selectedPeriod), environment: envParam, search: debouncedSearch }),
        getFileTypeStats(),
        getRulePerformance(),
        getSubmissions({ pageSize: 50, environment: envParam, search: debouncedSearch }),
        getComprehensiveTrends({ months: parseInt(selectedPeriod), environment: envParam, obaCategory: trendObaCategory, fileType: trendFileType, ruleId: trendRule !== 'all' ? trendRule : undefined })
      ]) as [
        { success: boolean; data: DashboardData },
        { success: boolean; data: QualityTrend[] },
        { success: boolean; data: FileTypeStat[] },
        { success: boolean; data: RulePerformance[] },
        { success: boolean; data: { data: Submission[] } },
        { success: boolean; data: ComprehensiveTrendsData }
      ];

      if (dashboardRes.success) {
        setDashboardData(dashboardRes.data);
      }
      if (trendsRes.success) {
        setQualityTrends(trendsRes.data || []);
      }
      if (fileTypesRes.success) {
        setFileTypeStats(fileTypesRes.data || []);
      }
      if (rulesRes.success) {
        setRulePerformance(rulesRes.data || []);
      }
      if (submissionsRes.success) {
        setSubmissions(submissionsRes.data.data || []);
      }
      if (comprehensiveRes.success) {
        setComprehensiveTrends(comprehensiveRes.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
    } finally {
      setIsLoading(false);
    }
  }, [getEnvironmentParam, debouncedSearch, selectedPeriod, trendObaCategory, trendFileType, trendRule]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  // Fetch comparison measures when both submissions are selected and filters change
  const fetchComparisonMeasures = useCallback(async () => {
    if (!compareSubmission1 || !compareSubmission2) {
      setComparisonMeasures([]);
      setComparisonSummary(null);
      setObaCategoryBreakdown([]);
      setFileTypeBreakdown([]);
      setTopMovers(null);
      setImpactAnalysis(null);
      return;
    }

    try {
      setIsLoadingComparison(true);
      const response = await compareMeasures({
        submission1: compareSubmission1,
        submission2: compareSubmission2,
        segment: selectedSegment,
        obaCategory: selectedObaCategory,
        severity: selectedSeverity
      }) as { success: boolean; data: CompareMeasuresResponse };

      if (response.success && response.data) {
        setComparisonMeasures(response.data.measures || []);
        setComparisonSummary(response.data.summary || null);
        setObaCategoryBreakdown(response.data.obaCategoryBreakdown || []);
        setFileTypeBreakdown(response.data.fileTypeBreakdown || []);
        setTopMovers(response.data.topMovers || null);
        setImpactAnalysis(response.data.impactAnalysis || null);
      }
    } catch (err) {
      console.error('Failed to fetch comparison measures:', err);
    } finally {
      setIsLoadingComparison(false);
    }
  }, [compareSubmission1, compareSubmission2, selectedSegment, selectedObaCategory, selectedSeverity]);

  useEffect(() => {
    fetchComparisonMeasures();
  }, [fetchComparisonMeasures]);

  // Calculate derived metrics
  const totalMeasures = dashboardData?.measureSummary?.total || 0;
  const passedMeasures = dashboardData?.measureSummary?.passed || 0;
  const failedMeasures = dashboardData?.measureSummary?.failed || 0;
  const flaggedMeasures = dashboardData?.measureSummary?.flagged || 0;
  const passRate = totalMeasures > 0 ? ((passedMeasures / totalMeasures) * 100).toFixed(1) : '0';
  const avgQualityScore = dashboardData?.averageQualityScore?.toFixed(1) || '0';

  // Transform file type stats for charts
  const fileQualityData: FileQualityData[] = fileTypeStats.map(f => {
    const totalErrors = parseInt(f.total_critical_errors || '0') +
                       parseInt(f.total_high_errors || '0') +
                       parseInt(f.total_medium_errors || '0') +
                       parseInt(f.total_low_errors || '0');
    const records = parseInt(f.total_records || '0');
    const errorRate = records > 0 ? (totalErrors / records) * 100 : 0;
    return {
      fileCode: f.file_type_code,
      fileName: f.file_type_name,
      errors: totalErrors,
      records: records,
      errorRate: errorRate,
      criticalErrors: parseInt(f.total_critical_errors || '0'),
      highErrors: parseInt(f.total_high_errors || '0'),
      mediumErrors: parseInt(f.total_medium_errors || '0'),
      lowErrors: parseInt(f.total_low_errors || '0')
    };
  });

  // Error distribution by severity
  const errorBySeverity: ErrorBySeverity[] = [
    { name: "Critical", value: fileQualityData.reduce((sum, f) => sum + f.criticalErrors, 0), color: "#ef4444" },
    { name: "High", value: fileQualityData.reduce((sum, f) => sum + f.highErrors, 0), color: "#f97316" },
    { name: "Medium", value: fileQualityData.reduce((sum, f) => sum + f.mediumErrors, 0), color: "#f59e0b" },
    { name: "Low", value: fileQualityData.reduce((sum, f) => sum + f.lowErrors, 0), color: "#3b82f6" },
  ].filter(e => e.value > 0);

  // Top failing rules
  const topFailingRules: TopFailingRule[] = rulePerformance
    .filter(r => parseInt(r.failed_count || '0') > 0)
    .sort((a, b) => parseInt(b.failed_count || '0') - parseInt(a.failed_count || '0'))
    .slice(0, 5)
    .map(r => ({
      id: r.rule_id,
      name: r.rule_name,
      count: parseInt(r.failed_count || '0'),
      rate: parseInt(r.total_evaluations || '0') > 0
        ? (parseInt(r.failed_count || '0') / parseInt(r.total_evaluations || '0')) * 100
        : 0,
      severity: r.severity,
      fileType: r.file_type
    }));

  // Compare submissions
  const sub1 = submissions.find(s => s.id === compareSubmission1);
  const sub2 = submissions.find(s => s.id === compareSubmission2);

  // Tab change handler - triggers chart re-animation
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setAnimationKey(prev => prev + 1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <p className="text-lg font-medium">Failed to load analytics</p>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground mt-1">Data quality insights, trends, and submission comparisons.</p>
        </div>
        <ExportButton
          data={[
            { metric: "Average Quality Score", value: `${avgQualityScore}%`, trend: "+2.3%", period: `Last ${selectedPeriod} months` },
            { metric: "Total Measures", value: totalMeasures.toLocaleString(), trend: "-", period: `Last ${selectedPeriod} months` },
            { metric: "Pass Rate", value: `${passRate}%`, trend: "-", period: `Last ${selectedPeriod} months` },
            { metric: "Passed Measures", value: passedMeasures.toLocaleString(), trend: "-", period: `Last ${selectedPeriod} months` },
            { metric: "Flagged Measures", value: flaggedMeasures.toLocaleString(), trend: "-", period: `Last ${selectedPeriod} months` },
            { metric: "Failed Measures", value: failedMeasures.toLocaleString(), trend: "-", period: `Last ${selectedPeriod} months` },
            ...qualityTrends.map(t => ({
              metric: `Quality Score (${t.month})`,
              value: `${t.avgScore}%`,
              trend: "-",
              period: t.month
            }))
          ]}
          filename="analytics-export"
          title="T-MSIS Analytics Report"
          columns={getAnalyticsExportColumns()}
          sheetName="Analytics"
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="quality" value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="quality" className="gap-2 transition-all duration-200 data-[state=active]:shadow-sm">
            <BarChart3 className="h-4 w-4" /> Quality Analysis
          </TabsTrigger>
          <TabsTrigger value="trends" className="gap-2 transition-all duration-200 data-[state=active]:shadow-sm">
            <LineChartIcon className="h-4 w-4" /> Trends
          </TabsTrigger>
          <TabsTrigger value="compare" className="gap-2 transition-all duration-200 data-[state=active]:shadow-sm">
            <PieChartIcon className="h-4 w-4" /> Compare Submissions
          </TabsTrigger>
          <TabsTrigger value="errors" className="gap-2 transition-all duration-200 data-[state=active]:shadow-sm">
            <AlertTriangle className="h-4 w-4" /> Error Analysis
          </TabsTrigger>
        </TabsList>

        {/* QUALITY ANALYSIS TAB */}
        <TabsContent value="quality">
          <QualityAnalysisTab
            dashboardData={dashboardData}
            avgQualityScore={avgQualityScore}
            totalMeasures={totalMeasures}
            passRate={passRate}
            passedMeasures={passedMeasures}
            failedMeasures={failedMeasures}
            flaggedMeasures={flaggedMeasures}
            submissionsCount={submissions.length}
            topFailingRules={topFailingRules}
            fileQualityData={fileQualityData}
            animationKey={animationKey}
          />
        </TabsContent>

        {/* TRENDS TAB */}
        <TabsContent value="trends">
          <TrendsTab
            comprehensiveTrends={comprehensiveTrends}
            animationKey={animationKey}
            environmentFilter={environmentFilter}
            setEnvironmentFilter={setEnvironmentFilter}
            selectedPeriod={selectedPeriod}
            setSelectedPeriod={setSelectedPeriod}
            trendObaCategory={trendObaCategory}
            setTrendObaCategory={setTrendObaCategory}
            trendFileType={trendFileType}
            setTrendFileType={setTrendFileType}
            trendRule={trendRule}
            setTrendRule={setTrendRule}
            navigateToSubmissionByMonth={navigateToSubmissionByMonth}
          />
        </TabsContent>

        {/* COMPARE SUBMISSIONS TAB */}
        <TabsContent value="compare">
          <CompareSubmissionsTab
            submissions={submissions}
            compareSubmission1={compareSubmission1}
            setCompareSubmission1={setCompareSubmission1}
            compareSubmission2={compareSubmission2}
            setCompareSubmission2={setCompareSubmission2}
            sub1={sub1}
            sub2={sub2}
            comparisonMeasures={comparisonMeasures}
            comparisonSummary={comparisonSummary}
            obaCategoryBreakdown={obaCategoryBreakdown}
            fileTypeBreakdown={fileTypeBreakdown}
            topMovers={topMovers}
            impactAnalysis={impactAnalysis}
            isLoadingComparison={isLoadingComparison}
            selectedSegment={selectedSegment}
            setSelectedSegment={setSelectedSegment}
            selectedObaCategory={selectedObaCategory}
            setSelectedObaCategory={setSelectedObaCategory}
            selectedSeverity={selectedSeverity}
            setSelectedSeverity={setSelectedSeverity}
          />
        </TabsContent>

        {/* ERROR ANALYSIS TAB */}
        <TabsContent value="errors">
          <ErrorAnalysisTab
            errorBySeverity={errorBySeverity}
            fileQualityData={fileQualityData}
            rulePerformance={rulePerformance}
            animationKey={animationKey}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
