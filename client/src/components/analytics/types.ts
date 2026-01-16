// Shared types for analytics components

export interface DashboardData {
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

export interface QualityTrend {
  month: string;
  avgScore: number;
  submissionCount: number;
}

export interface FileTypeStat {
  file_type_code: string;
  file_type_name: string;
  total_files: string;
  total_records: string;
  total_size_bytes: string;
  total_critical_errors: string;
  total_high_errors: string;
  total_medium_errors: string;
  total_low_errors: string;
}

export interface RulePerformance {
  rule_id: string;
  rule_name: string;
  severity: string;
  file_type: string;
  total_evaluations: string;
  passed_count: string;
  flagged_count: string;
  failed_count: string;
  avg_measure_value: string;
}

export interface Submission {
  id: string;
  ticket_number: string;
  state_code: string;
  period_display: string;
  environment: string;
  status: string;
  quality_score: number | null;
  total_records: number | null;
  passed_measures: number | null;
  flagged_measures: number | null;
  failed_measures: number | null;
  measures_passed?: number;
  measures_flagged?: number;
  measures_failed?: number;
  submitted_at?: string;
}

export interface FileQualityData {
  fileCode: string;
  fileName: string;
  errors: number;
  records: number;
  errorRate: number;
  criticalErrors: number;
  highErrors: number;
  mediumErrors: number;
  lowErrors: number;
}

export interface TopFailingRule {
  id: string;
  name: string;
  count: number;
  rate: number;
  severity: string;
  fileType: string;
}

export interface ErrorBySeverity {
  name: string;
  value: number;
  color: string;
}

export interface ComprehensiveTrendsData {
  trends: Array<{
    month: string;
    period: string;
    qualityScore: number;
    totalRecords: number;
    totalErrors: number;
    criticalErrors: number;
    highErrors: number;
    mediumErrors: number;
    lowErrors: number;
    processingTimeHours: number;
    passedMeasures: number;
    flaggedMeasures: number;
    failedMeasures: number;
  }>;
  obaCategoryTrends: Record<string, Array<{ month: string; errors: number; passRate: number }>>;
  fileTypeTrends: Record<string, Array<{ month: string; quality: number; errors: number }>>;
  ruleTrends: Array<{ ruleId: string; ruleName: string; trend: Array<{ month: string; failures: number }> }>;
  prodVsTest: { production: Array<unknown>; test: Array<unknown> };
  availableRules: Array<{ id: string; name: string }>;
}

// Segment names for T-MSIS files
export const SEGMENT_NAMES = [
  { value: "all", label: "All Segments" },
  { value: "CIP", label: "CIP - Claims Inpatient" },
  { value: "CLT", label: "CLT - Claims Long Term" },
  { value: "COT", label: "COT - Claims Other" },
  { value: "CRX", label: "CRX - Claims Pharmacy" },
  { value: "ELG", label: "ELG - Eligibility" },
  { value: "MCR", label: "MCR - Managed Care" },
  { value: "PRV", label: "PRV - Provider" },
  { value: "TPL", label: "TPL - Third Party Liability" },
  { value: "FTX", label: "FTX - Financial Transactions" },
];

// OBA Categories
export const OBA_CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "Expenditures", label: "Expenditures" },
  { value: "File Integrity", label: "File Integrity" },
  { value: "N/A", label: "N/A" },
  { value: "Provider Enrollment", label: "Provider Enrollment" },
  { value: "Provider Information", label: "Provider Information" },
  { value: "Utilization", label: "Utilization" },
  { value: "Beneficiary Demographics", label: "Beneficiary Demographics" },
  { value: "Beneficiary Eligibility", label: "Beneficiary Eligibility" },
  { value: "Program Participation", label: "Program Participation" },
  { value: "Managed Care File", label: "Managed Care File" },
  { value: "Provider Characteristics", label: "Provider Characteristics" },
  { value: "Provider Identifiers", label: "Provider Identifiers" },
];
