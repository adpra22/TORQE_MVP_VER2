/**
 * Type definitions for NC T-MSIS submission mock data
 * All submissions are for North Carolina (NC) state
 */

export interface ErrantRecord {
  record_key: string;
  failed_field: string;
  value: string;
  display_value: string;
  is_pii: boolean;
  reason: string;
}

export interface MeasureData {
  id: string;
  rule_code: string;
  rule_name: string;
  description: string;
  file_type: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  oba_category: string;
  claim_category?: string;
  tpi_indicator?: string;
  numerator: number;
  denominator: number;
  measure_value: number;
  threshold_min: number;
  threshold_max: number;
  status: "Passed" | "Failed" | "Flagged";
  status_detail: "Out of Range" | "Near Threshold" | "In Range";
  errant_count: number;
  change_from_last_period?: number;
  history: number[];
  history_status: boolean[];
  history_labels: string[];
  sample_errant_records?: ErrantRecord[];
  total_errant_records?: number;
}

export interface FileData {
  id: string;
  file_type_code: string;
  file_type_name: string;
  file_type_full_name: string;
  original_filename: string;
  tmsis_filename: string;
  file_size: number;
  status: string;
  record_count: number;
  errors_critical: number;
  errors_high: number;
  errors_medium: number;
  errors_low: number;
  uploaded_at: string;
}

export interface AlertData {
  id: string;
  alert_type: string;
  severity: string;
  title: string;
  message: string;
  status: string;
  created_at: string;
}

export interface SubmissionData {
  id: string;
  ticket_number: string;
  state_code: "NC";
  state_name: "North Carolina";
  reporting_period_from: string;
  reporting_period_to: string | null;
  period_display: string;
  environment: "Production" | "Test";
  submission_type: "Monthly" | "Quarterly";
  sequence_number: number;
  status: "Completed" | "Failed" | "Processing" | "Draft";
  expected_file_count: number;
  actual_file_count: number;
  total_records: number;
  quality_score: number;
  total_measures: number;
  passed_measures: number;
  flagged_measures: number;
  failed_measures: number;
  tmsis_version: string;
  submitted_at: string;
  submitted_by_name: string;
  notes: string | null;
  created_at: string;
  files: FileData[];
  alerts: AlertData[];
  measureResults: MeasureData[];
}

// Trend data aligned with submission history
export interface TrendPoint {
  period: string;
  qualityScore: number;
  passedMeasures: number;
  failedMeasures: number;
  flaggedMeasures: number;
  totalRecords: number;
}

// Constants for NC submissions
export const NC_TREND_DATA: TrendPoint[] = [
  { period: "Jun 2025", qualityScore: 88.2, passedMeasures: 1756, failedMeasures: 142, flaggedMeasures: 94, totalRecords: 2856432 },
  { period: "Jul 2025", qualityScore: 89.1, passedMeasures: 1778, failedMeasures: 128, flaggedMeasures: 86, totalRecords: 2912456 },
  { period: "Aug 2025", qualityScore: 89.8, passedMeasures: 1792, failedMeasures: 118, flaggedMeasures: 82, totalRecords: 2978234 },
  { period: "Sep 2025", qualityScore: 90.5, passedMeasures: 1805, failedMeasures: 108, flaggedMeasures: 79, totalRecords: 3045678 },
  { period: "Oct 2025", qualityScore: 91.2, passedMeasures: 1819, failedMeasures: 96, flaggedMeasures: 77, totalRecords: 3089234 },
  { period: "Nov 2025", qualityScore: 92.4, passedMeasures: 1841, failedMeasures: 80, flaggedMeasures: 71, totalRecords: 3136498 }
];

export const TOTAL_MEASURES = 1992;

export const FILE_TYPES = [
  { code: "ELG", name: "Eligibility", fullName: "Eligible Beneficiary File" },
  { code: "PRV", name: "Provider", fullName: "Provider File" },
  { code: "MCR", name: "Managed Care", fullName: "Managed Care File" },
  { code: "CIP", name: "Inpatient", fullName: "Inpatient Claims File" },
  { code: "COT", name: "Outpatient", fullName: "Outpatient Claims File" },
  { code: "CRX", name: "Pharmacy", fullName: "Pharmacy Claims File" },
  { code: "CLT", name: "Long Term", fullName: "Long Term Care Claims File" },
  { code: "TPL", name: "TPL", fullName: "Third Party Liability File" }
];

export const OBA_CATEGORIES = [
  "File Integrity",
  "Eligibility Characteristics",
  "Provider Characteristics",
  "Managed Care",
  "Third Party Liability",
  "Utilization",
  "Expenditures"
];

export const PRIORITIES: ("Critical" | "High" | "Medium" | "Low")[] = ["Critical", "High", "Medium", "Low"];
