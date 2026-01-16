/**
 * Mock Alerts Data for NC November 2025 Submission
 * All data aligned with mockMeasures.ts failed and flagged measures
 * Categories: Root Cause Analysis, Benchmark Comparisons, Trend Analysis, Borderline Measures
 */

// Root Cause Analysis - identifies where errors are concentrated (linked to actual failed measures)
export interface RootCauseItem {
  id: string;
  issue: string;
  measureId: string;
  measureName: string;
  source: string;
  sourceType: "provider" | "county" | "plan" | "facility" | "system";
  affectedMeasures: string[];
  errorCount: number;
  percentageOfTotal: number;
  recommendation: string;
}

export const rootCauseAnalysis: RootCauseItem[] = [
  {
    id: "rc1",
    issue: "Missing Billing Provider NPI",
    measureId: "FFS-7-020-1",
    measureName: "Missing Billing Provider NPI",
    source: "Community Health Partners Network",
    sourceType: "provider",
    affectedMeasures: ["FFS-7-020-1"],
    errorCount: 2847293,
    percentageOfTotal: 84,
    recommendation: "Contact provider group to update billing system NPI configuration"
  },
  {
    id: "rc2",
    issue: "Missing Social Security Numbers",
    measureId: "EL-1-001-1",
    measureName: "Missing Social Security Number",
    source: "Mecklenburg County DSS",
    sourceType: "county",
    affectedMeasures: ["EL-1-001-1"],
    errorCount: 156832,
    percentageOfTotal: 69,
    recommendation: "Review county eligibility intake process - SSN collection may be optional in system"
  },
  {
    id: "rc3",
    issue: "Invalid Diagnosis Codes",
    measureId: "ALL-17-007-7",
    measureName: "Invalid Diagnosis Code",
    source: "Legacy Claims System Migration",
    sourceType: "system",
    affectedMeasures: ["ALL-17-007-7", "CIP-2-003-1"],
    errorCount: 3672,
    percentageOfTotal: 72,
    recommendation: "ICD-9 to ICD-10 mapping table needs update for migrated historical claims"
  },
  {
    id: "rc4",
    issue: "Missing NDC Codes",
    measureId: "CRX-3-001-1",
    measureName: "Missing NDC Code",
    source: "CVS Caremark PBM",
    sourceType: "provider",
    affectedMeasures: ["CRX-3-001-1"],
    errorCount: 77675,
    percentageOfTotal: 62,
    recommendation: "PBM data feed truncating NDC field - request format correction from vendor"
  },
  {
    id: "rc5",
    issue: "Overlapping Enrollment Segments",
    measureId: "EL-1-014-2",
    measureName: "Overlapping Enrollment Segments",
    source: "Wake County DSS",
    sourceType: "county",
    affectedMeasures: ["EL-1-014-2"],
    errorCount: 9096,
    percentageOfTotal: 45,
    recommendation: "Enrollment system allows overlapping dates - implement validation rule at intake"
  },
  {
    id: "rc6",
    issue: "Missing Provider Taxonomy",
    measureId: "PRV-2-010-1",
    measureName: "Missing Provider Taxonomy",
    source: "Provider Enrollment Portal",
    sourceType: "system",
    affectedMeasures: ["PRV-2-010-1", "ALL-5-001-1"],
    errorCount: 9755,
    percentageOfTotal: 58,
    recommendation: "Provider enrollment form does not require taxonomy - add as mandatory field"
  }
];

// Benchmark Comparisons - how this state compares to national/peer averages (using actual failed measures)
export interface BenchmarkItem {
  id: string;
  measureId: string;
  measureName: string;
  stateValue: number;
  nationalAverage: number;
  peerStateAverage: number;
  percentile: number;
  status: "above" | "below" | "at";
  comparison: string;
}

export const benchmarkComparisons: BenchmarkItem[] = [
  {
    id: "bm1",
    measureId: "EL-1-001-1",
    measureName: "Missing Social Security Number",
    stateValue: 7.23,
    nationalAverage: 2.1,
    peerStateAverage: 2.8,
    percentile: 12,
    status: "above",
    comparison: "3.4x higher than national average"
  },
  {
    id: "bm2",
    measureId: "FFS-7-020-1",
    measureName: "Missing Billing Provider NPI",
    stateValue: 37.95,
    nationalAverage: 8.5,
    peerStateAverage: 11.2,
    percentile: 5,
    status: "above",
    comparison: "4.5x higher than national average"
  },
  {
    id: "bm3",
    measureId: "CRX-3-001-1",
    measureName: "Missing NDC Code",
    stateValue: 1.82,
    nationalAverage: 0.8,
    peerStateAverage: 0.9,
    percentile: 22,
    status: "above",
    comparison: "2.3x higher than national average"
  },
  {
    id: "bm4",
    measureId: "PRV-1-001-1",
    measureName: "Missing Provider NPI",
    stateValue: 0.12,
    nationalAverage: 0.45,
    peerStateAverage: 0.38,
    percentile: 92,
    status: "below",
    comparison: "73% better than national average"
  },
  {
    id: "bm5",
    measureId: "EL-1-002-1",
    measureName: "Missing Date of Birth",
    stateValue: 0.00,
    nationalAverage: 0.15,
    peerStateAverage: 0.12,
    percentile: 99,
    status: "below",
    comparison: "100% compliant - best in class"
  },
  {
    id: "bm6",
    measureId: "MCR-2-005-1",
    measureName: "Missing Plan Effective Date",
    stateValue: 1.24,
    nationalAverage: 0.5,
    peerStateAverage: 0.6,
    percentile: 18,
    status: "above",
    comparison: "2.5x higher than national average"
  }
];

// Trend Analysis - quality score and key metrics over time (matching 92.4% current score)
export interface TrendDataPoint {
  period: string;
  qualityScore: number;
  passedMeasures: number;
  failedMeasures: number;
  flaggedMeasures: number;
  totalRecords: number;
}

export const trendAnalysis: TrendDataPoint[] = [
  { period: "Jun 2025", qualityScore: 88.2, passedMeasures: 1756, failedMeasures: 142, flaggedMeasures: 94, totalRecords: 2856432 },
  { period: "Jul 2025", qualityScore: 89.1, passedMeasures: 1778, failedMeasures: 128, flaggedMeasures: 86, totalRecords: 2912456 },
  { period: "Aug 2025", qualityScore: 89.8, passedMeasures: 1792, failedMeasures: 118, flaggedMeasures: 82, totalRecords: 2978234 },
  { period: "Sep 2025", qualityScore: 90.5, passedMeasures: 1805, failedMeasures: 108, flaggedMeasures: 79, totalRecords: 3045678 },
  { period: "Oct 2025", qualityScore: 91.2, passedMeasures: 1819, failedMeasures: 96, flaggedMeasures: 77, totalRecords: 3089234 },
  { period: "Nov 2025", qualityScore: 92.4, passedMeasures: 1841, failedMeasures: 80, flaggedMeasures: 71, totalRecords: 3136498 }
];

export interface TrendInsight {
  id: string;
  type: "improvement" | "decline" | "stable" | "milestone";
  metric: string;
  message: string;
  change: number;
  period: string;
}

export const trendInsights: TrendInsight[] = [
  {
    id: "ti1",
    type: "improvement",
    metric: "Quality Score",
    message: "Quality score improved 4.2 points over 6 months",
    change: 4.2,
    period: "Jun - Nov 2025"
  },
  {
    id: "ti2",
    type: "improvement",
    metric: "Failed Measures",
    message: "Failed measures reduced by 44% (142 → 80)",
    change: -44,
    period: "Jun - Nov 2025"
  },
  {
    id: "ti3",
    type: "milestone",
    metric: "Quality Score",
    message: "Crossed 90% quality threshold in September",
    change: 0,
    period: "Sep 2025"
  },
  {
    id: "ti4",
    type: "stable",
    metric: "Monthly Improvement",
    message: "Consistent ~0.8% monthly improvement trend",
    change: 0.8,
    period: "Monthly"
  }
];

// Borderline Measures - using actual flagged measures from mockMeasures.ts
export interface BorderlineMeasure {
  id: string;
  measureId: string;
  measureName: string;
  currentValue: number;
  threshold: number;
  percentToThreshold: number;
  trend: "improving" | "worsening" | "stable";
  projectedFailureDate?: string;
  riskLevel: "high" | "medium" | "low";
  recommendation: string;
}

export const borderlineMeasures: BorderlineMeasure[] = [
  {
    id: "bl1",
    measureId: "EL-2-015-3",
    measureName: "Invalid Date of Birth Format",
    currentValue: 2.10,
    threshold: 2.0,
    percentToThreshold: 5.0,
    trend: "worsening",
    projectedFailureDate: "Dec 2025",
    riskLevel: "high",
    recommendation: "Just crossed threshold - immediate attention needed on DOB validation"
  },
  {
    id: "bl2",
    measureId: "MC-3-008-2",
    measureName: "Missing MCO Plan ID",
    currentValue: 1.50,
    threshold: 1.0,
    percentToThreshold: 50.0,
    trend: "worsening",
    projectedFailureDate: "Jan 2026",
    riskLevel: "high",
    recommendation: "Already failed - coordinate with MCOs to improve plan ID reporting"
  },
  {
    id: "bl3",
    measureId: "COT-5-001-1",
    measureName: "Missing Service End Date",
    currentValue: 0.98,
    threshold: 1.0,
    percentToThreshold: 2.0,
    trend: "worsening",
    riskLevel: "high",
    recommendation: "Very close to threshold - review outpatient claims processing"
  },
  {
    id: "bl4",
    measureId: "CIP-6-001-1",
    measureName: "Missing Principal Diagnosis",
    currentValue: 0.48,
    threshold: 0.5,
    percentToThreshold: 4.0,
    trend: "stable",
    riskLevel: "high",
    recommendation: "Critical measure near threshold - monitor inpatient claims closely"
  },
  {
    id: "bl5",
    measureId: "PRV-6-001-1",
    measureName: "Missing Provider Specialty",
    currentValue: 4.89,
    threshold: 5.0,
    percentToThreshold: 2.2,
    trend: "worsening",
    riskLevel: "medium",
    recommendation: "Approaching threshold - review provider enrollment data"
  },
  {
    id: "bl6",
    measureId: "EL-12-001-1",
    measureName: "Missing Phone Number",
    currentValue: 14.89,
    threshold: 15.0,
    percentToThreshold: 0.7,
    trend: "worsening",
    projectedFailureDate: "Dec 2025",
    riskLevel: "medium",
    recommendation: "Very close to threshold - low priority but monitor"
  },
  {
    id: "bl7",
    measureId: "FTX-5-001-1",
    measureName: "Missing Remittance Date",
    currentValue: 0.95,
    threshold: 1.0,
    percentToThreshold: 5.0,
    trend: "stable",
    riskLevel: "medium",
    recommendation: "Near threshold but stable - maintain current processes"
  },
  {
    id: "bl8",
    measureId: "CLT-7-001-1",
    measureName: "Missing Admission Type",
    currentValue: 2.95,
    threshold: 3.0,
    percentToThreshold: 1.7,
    trend: "worsening",
    riskLevel: "medium",
    recommendation: "Long-term care admission type field needs attention"
  },
  {
    id: "bl9",
    measureId: "TPL-7-001-1",
    measureName: "Missing Employer Name",
    currentValue: 9.87,
    threshold: 10.0,
    percentToThreshold: 1.3,
    trend: "stable",
    riskLevel: "low",
    recommendation: "Low priority - stable near threshold"
  },
  {
    id: "bl10",
    measureId: "CRX-8-001-1",
    measureName: "Missing Drug Strength",
    currentValue: 1.98,
    threshold: 2.0,
    percentToThreshold: 1.0,
    trend: "stable",
    riskLevel: "low",
    recommendation: "Very close but stable - continue monitoring pharmacy claims"
  },
  {
    id: "bl11",
    measureId: "EL-13-001-1",
    measureName: "Missing Mailing Address",
    currentValue: 4.95,
    threshold: 5.0,
    percentToThreshold: 1.0,
    trend: "worsening",
    riskLevel: "low",
    recommendation: "Address collection process may need review"
  },
  {
    id: "bl12",
    measureId: "COT-10-001-1",
    measureName: "Missing Rendering Provider",
    currentValue: 2.95,
    threshold: 3.0,
    percentToThreshold: 1.7,
    trend: "stable",
    riskLevel: "low",
    recommendation: "Stable - outpatient claims rendering provider field"
  }
];

// Summary counts for the Alerts tab header
export function getAlertsSummary() {
  const highRiskCount = borderlineMeasures.filter(m => m.riskLevel === "high").length;
  const mediumRiskCount = borderlineMeasures.filter(m => m.riskLevel === "medium").length;
  const lowRiskCount = borderlineMeasures.filter(m => m.riskLevel === "low").length;
  const aboveBenchmark = benchmarkComparisons.filter(b => b.status === "above").length;
  const belowBenchmark = benchmarkComparisons.filter(b => b.status === "below").length;
  const rootCauseCount = rootCauseAnalysis.length;

  return {
    highRiskCount,
    mediumRiskCount,
    lowRiskCount,
    aboveBenchmark,
    belowBenchmark,
    rootCauseCount,
    totalAlerts: highRiskCount + mediumRiskCount
  };
}
