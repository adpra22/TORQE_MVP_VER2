/**
 * Generator utility for NC T-MSIS submission mock data
 * Creates consistent, realistic mock data that reflects trends over time
 */

import {
  MeasureData,
  FileData,
  ErrantRecord,
  SubmissionData,
  FILE_TYPES,
  OBA_CATEGORIES,
  PRIORITIES,
  TOTAL_MEASURES,
  TrendPoint
} from "./types";

// Key measures that are tracked across submissions (from our root cause and benchmark data)
export const KEY_MEASURES = [
  // Critical failures - these improve over time
  { id: "FFS-7-020-1", name: "Missing Billing Provider NPI", file: "FFS", priority: "Critical" as const, category: "Provider Characteristics", baseThreshold: 10, monthlyImprovement: 0.08 },
  { id: "EL-1-001-1", name: "Missing Social Security Number", file: "ELG", priority: "Critical" as const, category: "Eligibility Characteristics", baseThreshold: 5, monthlyImprovement: 0.12 },
  { id: "ALL-17-007-7", name: "Invalid Diagnosis Code", file: "CIP", priority: "High" as const, category: "Utilization", baseThreshold: 1, monthlyImprovement: 0.05 },
  { id: "CRX-3-001-1", name: "Missing NDC Code", file: "CRX", priority: "High" as const, category: "Utilization", baseThreshold: 1, monthlyImprovement: 0.03 },
  { id: "EL-1-014-2", name: "Overlapping Enrollment Segments", file: "ELG", priority: "High" as const, category: "Eligibility Characteristics", baseThreshold: 1, monthlyImprovement: 0.02 },
  { id: "PRV-2-010-1", name: "Missing Provider Taxonomy", file: "PRV", priority: "Medium" as const, category: "Provider Characteristics", baseThreshold: 2, monthlyImprovement: 0.04 },

  // Borderline measures - these fluctuate near threshold
  { id: "EL-2-015-3", name: "Invalid Date of Birth Format", file: "ELG", priority: "Medium" as const, category: "Eligibility Characteristics", baseThreshold: 2, monthlyImprovement: 0.01 },
  { id: "MC-3-008-2", name: "Missing MCO Plan ID", file: "MCR", priority: "High" as const, category: "Managed Care", baseThreshold: 1, monthlyImprovement: 0.02 },
  { id: "COT-5-001-1", name: "Missing Service End Date", file: "COT", priority: "Medium" as const, category: "Utilization", baseThreshold: 1, monthlyImprovement: 0.01 },
  { id: "CIP-6-001-1", name: "Missing Principal Diagnosis", file: "CIP", priority: "Critical" as const, category: "Utilization", baseThreshold: 0.5, monthlyImprovement: 0.01 },
  { id: "PRV-6-001-1", name: "Missing Provider Specialty", file: "PRV", priority: "Medium" as const, category: "Provider Characteristics", baseThreshold: 5, monthlyImprovement: 0.02 },

  // Benchmark comparison measures
  { id: "PRV-1-001-1", name: "Missing Provider NPI", file: "PRV", priority: "Critical" as const, category: "Provider Characteristics", baseThreshold: 1, monthlyImprovement: 0.01 },
  { id: "EL-1-002-1", name: "Missing Date of Birth", file: "ELG", priority: "Critical" as const, category: "Eligibility Characteristics", baseThreshold: 0.5, monthlyImprovement: 0.005 },
  { id: "MCR-2-005-1", name: "Missing Plan Effective Date", file: "MCR", priority: "High" as const, category: "Managed Care", baseThreshold: 1, monthlyImprovement: 0.03 },
];

// Starting values for key measures in June 2025 (month 0)
const KEY_MEASURE_START_VALUES: Record<string, number> = {
  "FFS-7-020-1": 42.5,  // Very high - major issue
  "EL-1-001-1": 9.8,    // High
  "ALL-17-007-7": 1.8,  // Above threshold
  "CRX-3-001-1": 2.4,   // Above threshold
  "EL-1-014-2": 1.6,    // Above threshold
  "PRV-2-010-1": 3.2,   // Above threshold
  "EL-2-015-3": 2.3,    // Near threshold
  "MC-3-008-2": 1.8,    // Above threshold
  "COT-5-001-1": 1.1,   // Near threshold
  "CIP-6-001-1": 0.58,  // Near threshold
  "PRV-6-001-1": 5.2,   // Near threshold
  "PRV-1-001-1": 0.18,  // Good - below threshold
  "EL-1-002-1": 0.02,   // Excellent
  "MCR-2-005-1": 1.8,   // Above threshold
};

// Month index mapping
const MONTH_INDEX: Record<string, number> = {
  "202506": 0, // June 2025
  "202507": 1, // July 2025
  "202508": 2, // August 2025
  "202509": 3, // September 2025
  "202510": 4, // October 2025
  "202511": 5, // November 2025
};

const MONTH_LABELS = ["Jun 2025", "Jul 2025", "Aug 2025", "Sep 2025", "Oct 2025", "Nov 2025"];

// PII field patterns for errant records
const PII_FIELDS = ["SSN", "Social Security", "Date of Birth", "DOB", "Phone", "Address", "Email"];

// Generate a deterministic random number based on seed
function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Generate errant records for a measure
function generateErrantRecords(
  measureId: string,
  measureName: string,
  failedField: string,
  count: number,
  seed: number
): ErrantRecord[] {
  const records: ErrantRecord[] = [];
  const isPii = PII_FIELDS.some(f => failedField.toLowerCase().includes(f.toLowerCase()));
  const sampleCount = Math.min(count, 5);

  for (let i = 0; i < sampleCount; i++) {
    const recordSeed = seed + i * 1000;
    const recordId = `NC${String(Math.floor(seededRandom(recordSeed) * 900000000) + 100000000)}`;

    let value = "";
    let displayValue = "";
    let reason = "";

    if (failedField.includes("NPI")) {
      value = seededRandom(recordSeed + 1) > 0.5 ? "NULL" : "";
      displayValue = value || "(blank)";
      reason = "Required field is missing";
    } else if (failedField.includes("SSN") || failedField.includes("Social Security")) {
      value = `${Math.floor(seededRandom(recordSeed + 2) * 900) + 100}-${Math.floor(seededRandom(recordSeed + 3) * 90) + 10}-${Math.floor(seededRandom(recordSeed + 4) * 9000) + 1000}`;
      displayValue = "***-**-" + value.slice(-4);
      reason = "Missing or invalid SSN";
    } else if (failedField.includes("Date") || failedField.includes("DOB")) {
      const invalidDates = ["00/00/0000", "99/99/9999", "NULL", "02/30/1990"];
      value = invalidDates[Math.floor(seededRandom(recordSeed + 5) * invalidDates.length)];
      displayValue = value;
      reason = "Invalid date format or value";
    } else if (failedField.includes("Code")) {
      value = seededRandom(recordSeed + 6) > 0.5 ? "INVALID" : "NULL";
      displayValue = value;
      reason = "Code not found in reference table";
    } else if (failedField.includes("NDC")) {
      value = seededRandom(recordSeed + 7) > 0.3 ? "" : "12345";
      displayValue = value || "(blank)";
      reason = "Missing or truncated NDC code";
    } else {
      value = seededRandom(recordSeed + 8) > 0.5 ? "NULL" : "";
      displayValue = value || "(blank)";
      reason = "Required field is missing";
    }

    records.push({
      record_key: recordId,
      failed_field: failedField,
      value,
      display_value: isPii ? displayValue : value || "(blank)",
      is_pii: isPii,
      reason
    });
  }

  return records;
}

// Calculate measure value based on month and key measure data
function getKeyMeasureValue(measureId: string, monthIndex: number): number {
  const startValue = KEY_MEASURE_START_VALUES[measureId];
  const measure = KEY_MEASURES.find(m => m.id === measureId);

  if (!startValue || !measure) return 0;

  // Calculate improvement over time (compounding reduction)
  const improvement = measure.monthlyImprovement * monthIndex;
  const value = startValue * (1 - improvement);

  return Math.max(0, Math.round(value * 100) / 100);
}

// Generate history for a measure
function generateMeasureHistory(
  measureId: string,
  currentMonthIndex: number,
  currentValue: number,
  threshold: number
): { history: number[]; historyStatus: boolean[]; historyLabels: string[] } {
  const history: number[] = [];
  const historyStatus: boolean[] = [];
  const historyLabels: string[] = [];

  // Generate up to 6 months of history ending at current month
  const startMonth = Math.max(0, currentMonthIndex - 5);

  for (let i = startMonth; i <= currentMonthIndex; i++) {
    const keyMeasure = KEY_MEASURES.find(m => m.id === measureId);
    let value: number;

    if (keyMeasure) {
      value = getKeyMeasureValue(measureId, i);
    } else {
      // For non-key measures, generate consistent history
      const seed = measureId.charCodeAt(0) * 1000 + i;
      const variation = (seededRandom(seed) - 0.5) * 0.5;
      value = Math.max(0, currentValue + variation);
    }

    history.push(Math.round(value * 100) / 100);
    historyStatus.push(value <= threshold);
    historyLabels.push(MONTH_LABELS[i]);
  }

  return { history, historyStatus, historyLabels };
}

// Generate all measures for a submission
export function generateMeasures(
  period: string,
  trend: TrendPoint,
  isFailedSubmission: boolean = false
): MeasureData[] {
  const monthIndex = MONTH_INDEX[period] ?? 5;
  const measures: MeasureData[] = [];

  // Adjust counts for failed submission
  let targetFailed = trend.failedMeasures;
  let targetFlagged = trend.flaggedMeasures;
  let targetPassed = trend.passedMeasures;

  if (isFailedSubmission) {
    // Failed submission has more failures
    targetFailed = Math.floor(targetFailed * 1.5);
    targetFlagged = Math.floor(targetFlagged * 1.2);
    targetPassed = TOTAL_MEASURES - targetFailed - targetFlagged;
  }

  let failedCount = 0;
  let flaggedCount = 0;
  let passedCount = 0;

  // Generate key measures first
  for (const keyMeasure of KEY_MEASURES) {
    const value = getKeyMeasureValue(keyMeasure.id, monthIndex);
    const threshold = keyMeasure.baseThreshold;

    // Determine status
    let status: "Passed" | "Failed" | "Flagged";
    let statusDetail: "Out of Range" | "Near Threshold" | "In Range";

    // Adjust for failed submission
    const effectiveValue = isFailedSubmission ? value * 1.3 : value;

    if (effectiveValue > threshold) {
      status = "Failed";
      statusDetail = "Out of Range";
      failedCount++;
    } else if (effectiveValue > threshold * 0.8) {
      status = "Flagged";
      statusDetail = "Near Threshold";
      flaggedCount++;
    } else {
      status = "Passed";
      statusDetail = "In Range";
      passedCount++;
    }

    const denominator = Math.floor(trend.totalRecords / 10);
    const errantCount = Math.floor((effectiveValue / 100) * denominator);

    const { history, historyStatus, historyLabels } = generateMeasureHistory(
      keyMeasure.id,
      monthIndex,
      effectiveValue,
      threshold
    );

    // Calculate change from last period
    const prevValue = history.length > 1 ? history[history.length - 2] : effectiveValue;
    const changeFromLastPeriod = Math.round((effectiveValue - prevValue) * 100) / 100;

    const measure: MeasureData = {
      id: keyMeasure.id,
      rule_code: keyMeasure.id,
      rule_name: keyMeasure.name,
      description: `Validates ${keyMeasure.name.toLowerCase()} in ${keyMeasure.file} file`,
      file_type: keyMeasure.file,
      priority: keyMeasure.priority,
      oba_category: keyMeasure.category,
      claim_category: keyMeasure.file.startsWith("C") ? "Claims" : undefined,
      tpi_indicator: keyMeasure.category === "Third Party Liability" ? "Y" : "N",
      numerator: errantCount,
      denominator,
      measure_value: Math.round(effectiveValue * 100) / 100,
      threshold_min: 0,
      threshold_max: threshold,
      status,
      status_detail: statusDetail,
      errant_count: errantCount,
      change_from_last_period: changeFromLastPeriod,
      history,
      history_status: historyStatus,
      history_labels: historyLabels,
      sample_errant_records: status !== "Passed"
        ? generateErrantRecords(keyMeasure.id, keyMeasure.name, keyMeasure.name.replace("Missing ", "").replace("Invalid ", ""), errantCount, monthIndex * 10000 + keyMeasure.id.charCodeAt(0))
        : undefined,
      total_errant_records: errantCount
    };

    measures.push(measure);
  }

  // Generate remaining measures to fill quota
  const remainingMeasures = TOTAL_MEASURES - KEY_MEASURES.length;
  const remainingFailed = Math.max(0, targetFailed - failedCount);
  const remainingFlagged = Math.max(0, targetFlagged - flaggedCount);
  const remainingPassed = remainingMeasures - remainingFailed - remainingFlagged;

  let genFailed = 0;
  let genFlagged = 0;

  for (let i = 0; i < remainingMeasures; i++) {
    const seed = i * 12345 + monthIndex;
    const fileType = FILE_TYPES[i % FILE_TYPES.length];
    const category = OBA_CATEGORIES[i % OBA_CATEGORIES.length];
    const priority = PRIORITIES[Math.floor(seededRandom(seed) * PRIORITIES.length)];

    // Determine status based on remaining quotas
    let status: "Passed" | "Failed" | "Flagged";
    let statusDetail: "Out of Range" | "Near Threshold" | "In Range";
    let threshold = 1 + seededRandom(seed + 1) * 9; // Random threshold 1-10%
    let value: number;

    if (genFailed < remainingFailed) {
      status = "Failed";
      statusDetail = "Out of Range";
      value = threshold * (1.1 + seededRandom(seed + 2) * 0.9); // 110-200% of threshold
      genFailed++;
    } else if (genFlagged < remainingFlagged) {
      status = "Flagged";
      statusDetail = "Near Threshold";
      value = threshold * (0.85 + seededRandom(seed + 3) * 0.1); // 85-95% of threshold
      genFlagged++;
    } else {
      status = "Passed";
      statusDetail = "In Range";
      value = threshold * (0.1 + seededRandom(seed + 4) * 0.6); // 10-70% of threshold
    }

    const measureIndex = KEY_MEASURES.length + i + 1;
    const measureId = `${fileType.code}-${Math.floor(measureIndex / 100) + 1}-${String(measureIndex % 100).padStart(3, "0")}-${Math.floor(seededRandom(seed + 5) * 9) + 1}`;

    const measureNames = [
      `Missing ${fileType.name} Field ${measureIndex}`,
      `Invalid ${fileType.name} Code ${measureIndex}`,
      `${fileType.name} Data Quality Check ${measureIndex}`,
      `${fileType.name} Completeness ${measureIndex}`,
    ];
    const measureName = measureNames[i % measureNames.length];

    const denominator = Math.floor(trend.totalRecords / (10 + seededRandom(seed + 6) * 40));
    const errantCount = Math.floor((value / 100) * denominator);

    const { history, historyStatus, historyLabels } = generateMeasureHistory(
      measureId,
      monthIndex,
      value,
      threshold
    );

    const prevValue = history.length > 1 ? history[history.length - 2] : value;
    const changeFromLastPeriod = Math.round((value - prevValue) * 100) / 100;

    const measure: MeasureData = {
      id: measureId,
      rule_code: measureId,
      rule_name: measureName,
      description: `Validates data quality for ${fileType.fullName}`,
      file_type: fileType.code,
      priority,
      oba_category: category,
      claim_category: fileType.code.startsWith("C") ? "Claims" : undefined,
      tpi_indicator: category === "Third Party Liability" ? "Y" : "N",
      numerator: errantCount,
      denominator,
      measure_value: Math.round(value * 100) / 100,
      threshold_min: 0,
      threshold_max: Math.round(threshold * 100) / 100,
      status,
      status_detail: statusDetail,
      errant_count: errantCount,
      change_from_last_period: changeFromLastPeriod,
      history,
      history_status: historyStatus,
      history_labels: historyLabels,
      sample_errant_records: status !== "Passed" && seededRandom(seed + 7) > 0.7
        ? generateErrantRecords(measureId, measureName, measureName.split(" ")[1] || "Field", errantCount, seed + 8)
        : undefined,
      total_errant_records: errantCount
    };

    measures.push(measure);
  }

  return measures;
}

// Generate files for a submission
export function generateFiles(
  period: string,
  trend: TrendPoint,
  isFailedSubmission: boolean = false
): FileData[] {
  const monthIndex = MONTH_INDEX[period] ?? 5;
  const files: FileData[] = [];

  const baseRecordsPerFile = Math.floor(trend.totalRecords / FILE_TYPES.length);

  for (let i = 0; i < FILE_TYPES.length; i++) {
    const fileType = FILE_TYPES[i];
    const seed = period.charCodeAt(0) * 1000 + i;

    // Vary record counts per file type
    const recordVariation = 0.5 + seededRandom(seed) * 1.0;
    const recordCount = Math.floor(baseRecordsPerFile * recordVariation);

    // Error distribution based on file type and month
    const errorMultiplier = isFailedSubmission ? 1.5 : 1.0;
    const improvementFactor = 1 - (monthIndex * 0.05); // 5% improvement per month

    const criticalErrors = Math.floor(seededRandom(seed + 1) * 50 * errorMultiplier * improvementFactor);
    const highErrors = Math.floor(seededRandom(seed + 2) * 200 * errorMultiplier * improvementFactor);
    const mediumErrors = Math.floor(seededRandom(seed + 3) * 500 * errorMultiplier * improvementFactor);
    const lowErrors = Math.floor(seededRandom(seed + 4) * 1000 * errorMultiplier * improvementFactor);

    const submittedDate = new Date(2025, parseInt(period.slice(4, 6)) - 1, 15, 10, 30, 0);

    files.push({
      id: `file-${period}-${fileType.code}`,
      file_type_code: fileType.code,
      file_type_name: fileType.name,
      file_type_full_name: fileType.fullName,
      original_filename: `NC_${fileType.code}_${period}_data.txt`,
      tmsis_filename: `P_NC_C${fileType.code.charAt(0)}_${period}_01.txt`,
      file_size: recordCount * (800 + Math.floor(seededRandom(seed + 5) * 400)),
      status: isFailedSubmission && criticalErrors > 30 ? "Failed" : "Validated",
      record_count: recordCount,
      errors_critical: criticalErrors,
      errors_high: highErrors,
      errors_medium: mediumErrors,
      errors_low: lowErrors,
      uploaded_at: submittedDate.toISOString()
    });
  }

  return files;
}

// Generate a complete submission
export function generateSubmission(
  period: string,
  sequenceNumber: number,
  trend: TrendPoint,
  isFailedSubmission: boolean = false
): SubmissionData {
  const year = parseInt(period.slice(0, 4));
  const month = parseInt(period.slice(4, 6));
  const monthNames = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const measures = generateMeasures(period, trend, isFailedSubmission);
  const files = generateFiles(period, trend, isFailedSubmission);

  const actualFailed = measures.filter(m => m.status === "Failed").length;
  const actualFlagged = measures.filter(m => m.status === "Flagged").length;
  const actualPassed = measures.filter(m => m.status === "Passed").length;

  // Calculate quality score based on actual measure results
  const qualityScore = isFailedSubmission
    ? Math.round((trend.qualityScore - 5) * 10) / 10
    : trend.qualityScore;

  const submittedDate = new Date(year, month - 1, 15, 14, 30, 0);
  const createdDate = new Date(year, month - 1, 10, 9, 0, 0);

  const status = isFailedSubmission ? "Failed" : "Completed";

  const alerts = isFailedSubmission ? [
    {
      id: `alert-${period}-1`,
      alert_type: "validation_failure",
      severity: "critical",
      title: "Critical Validation Failures",
      message: "Multiple files failed critical validation checks. Review and resubmit required.",
      status: "active",
      created_at: submittedDate.toISOString()
    },
    {
      id: `alert-${period}-2`,
      alert_type: "threshold_exceeded",
      severity: "high",
      title: "Quality Threshold Not Met",
      message: `Quality score ${qualityScore}% is below required threshold of 90%`,
      status: "active",
      created_at: submittedDate.toISOString()
    }
  ] : [];

  return {
    id: `sub-nc-${period}-${String(sequenceNumber).padStart(2, "0")}`,
    ticket_number: `P-NC-${period}-${String(sequenceNumber).padStart(2, "0")}`,
    state_code: "NC",
    state_name: "North Carolina",
    reporting_period_from: `${year}-${String(month).padStart(2, "0")}-01`,
    reporting_period_to: null,
    period_display: `${monthNames[month]} ${year}`,
    environment: "Production",
    submission_type: "Monthly",
    sequence_number: sequenceNumber,
    status,
    expected_file_count: 8,
    actual_file_count: 8,
    total_records: trend.totalRecords,
    quality_score: qualityScore,
    total_measures: TOTAL_MEASURES,
    passed_measures: actualPassed,
    flagged_measures: actualFlagged,
    failed_measures: actualFailed,
    tmsis_version: "4.0.3",
    submitted_at: submittedDate.toISOString(),
    submitted_by_name: "Sarah Chen",
    notes: isFailedSubmission ? "Initial submission - failed validation. See v2 for corrected submission." : null,
    created_at: createdDate.toISOString(),
    files,
    alerts,
    measureResults: measures
  };
}
