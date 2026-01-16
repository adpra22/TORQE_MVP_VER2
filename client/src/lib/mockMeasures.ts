/**
 * Mock DQ Measures Data for NC November 2025 Submission
 * Total: 1992 measures (v4.1)
 * Passed: 1841 (92.4%), Flagged: 71, Failed: 80 (4 Critical, 13 High, 27 Medium, 36 Low)
 */

// Sample errant record structure
export interface ErrantRecord {
  record_key: string;        // MSIS ID or claim ID
  failed_field: string;      // Field name that failed
  value: string;             // Actual value (may be masked)
  display_value: string;     // Value to display (masked if PII/PHI)
  is_pii: boolean;           // Whether this is PII/PHI data
  reason: string;            // Reason for failure
}

export interface MeasureData {
  id: string;
  rule_code: string;
  rule_name: string;
  description: string;
  file_type: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  oba_category: string;
  claim_category?: string;   // Claim category (e.g., "Medicaid and S-CHIP", "All Paid Claims")
  tpi_indicator?: string;    // TPI indicator code
  measure_value: number;
  threshold_min: number;
  threshold_max: number;
  status: "Failed" | "Flagged" | "Passed";
  status_detail: "Out of Range" | "Near Threshold" | "In Range";
  errant_count: number;      // Numerator - count of errant records
  denominator: number;       // Total records evaluated
  change_from_last_period?: number; // Change percentage from last period
  history: number[];         // Historical values (6 months)
  history_status?: boolean[]; // true = in range (checkmark), false = out of range (X)
  history_labels?: string[]; // Month labels for history (e.g., ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"])
  sample_errant_records?: ErrantRecord[]; // Sample of errant records (up to 25 shown)
  total_errant_records?: number; // Total errant records available for export
}

// OBA Categories for T-MSIS DQ Measures
export const OBA_CATEGORIES = [
  "File Integrity",
  "Eligibility Characteristics",
  "Provider Characteristics",
  "Managed Care",
  "Third Party Liability",
  "Utilization",
  "Expenditures",
];

// File Types
export const FILE_TYPES = ["ELG", "CLT", "CIP", "COT", "CRX", "MCR", "PRV", "TPL", "FTX"];

// Priority Levels
export const PRIORITIES = ["Critical", "High", "Medium", "Low"];

// Status Options
export const STATUSES = ["Failed", "Flagged", "Passed"];

// Claim Categories
export const CLAIM_CATEGORIES = [
  "N/A",
  "Medicaid and S-CHIP",
  "All Paid Claims",
  "FFS and Encounter",
  "Original, Non-Crossover",
  "Managed Care Only",
];

// History month labels (last 6 months)
export const HISTORY_LABELS = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"];

// PII/PHI field names that should be masked
const PII_FIELDS = ["SSN", "DOB", "Name", "Address", "Phone", "Email", "Medicare ID", "Medicaid ID"];

// Generate sample MSIS ID
function generateMsisId(): string {
  const prefix = "MSIS";
  const num = Math.floor(100000000 + Math.random() * 900000000);
  return `${prefix}${num}`;
}

// Generate sample claim ID
function generateClaimId(fileType: string): string {
  const year = "2025";
  const num = Math.floor(1000000 + Math.random() * 9000000);
  return `${fileType}${year}${num}`;
}

// Check if a field contains PII/PHI
function isPiiField(fieldName: string): boolean {
  return PII_FIELDS.some(pii => fieldName.toLowerCase().includes(pii.toLowerCase()));
}

// Generate masked value for PII/PHI
function maskValue(value: string, fieldName: string): string {
  if (fieldName.toLowerCase().includes("ssn")) {
    return "XXX-XX-XXXX";
  }
  if (fieldName.toLowerCase().includes("dob") || fieldName.toLowerCase().includes("date of birth")) {
    return "XX/XX/XXXX";
  }
  if (fieldName.toLowerCase().includes("phone")) {
    return "XXX-XXX-XXXX";
  }
  if (fieldName.toLowerCase().includes("email")) {
    return "XXX@XXX.XXX";
  }
  if (fieldName.toLowerCase().includes("name")) {
    return "XXXXXXXXXX";
  }
  if (fieldName.toLowerCase().includes("address")) {
    return "XXX XXXXXX XX";
  }
  return "XXXXXXXX";
}

// Generate sample errant records for a measure
export function generateSampleErrantRecords(
  measureId: string,
  ruleName: string,
  fileType: string,
  errantCount: number,
  maxRecords: number = 25
): ErrantRecord[] {
  const records: ErrantRecord[] = [];
  const numRecords = Math.min(maxRecords, errantCount);

  // Determine the failed field based on rule name
  const failedField = extractFailedField(ruleName);
  const isPii = isPiiField(failedField);

  // Common failure reasons based on rule type
  const reasons = getFailureReasons(ruleName, failedField);

  for (let i = 0; i < numRecords; i++) {
    const recordKey = fileType === "ELG" || fileType === "MCR" || fileType === "TPL"
      ? generateMsisId()
      : generateClaimId(fileType);

    const reasonIdx = i % reasons.length;
    const rawValue = generateRawValue(failedField, reasons[reasonIdx]);
    const displayValue = isPii ? maskValue(rawValue, failedField) : rawValue;

    records.push({
      record_key: recordKey,
      failed_field: failedField,
      value: rawValue,
      display_value: displayValue,
      is_pii: isPii,
      reason: reasons[reasonIdx],
    });
  }

  return records;
}

// Extract the failed field name from rule name
function extractFailedField(ruleName: string): string {
  const lowerName = ruleName.toLowerCase();

  if (lowerName.includes("ssn") || lowerName.includes("social security")) return "SSN";
  if (lowerName.includes("npi")) return "NPI";
  if (lowerName.includes("date of birth") || lowerName.includes("dob")) return "DOB";
  if (lowerName.includes("gender")) return "Gender Code";
  if (lowerName.includes("admission date")) return "Admission Date";
  if (lowerName.includes("discharge date")) return "Discharge Date";
  if (lowerName.includes("service date")) return "Service Date";
  if (lowerName.includes("ndc")) return "NDC Code";
  if (lowerName.includes("diagnosis")) return "Diagnosis Code";
  if (lowerName.includes("procedure")) return "Procedure Code";
  if (lowerName.includes("county")) return "County Code";
  if (lowerName.includes("eligibility group")) return "Eligibility Group";
  if (lowerName.includes("plan id")) return "Plan ID";
  if (lowerName.includes("provider")) return "Provider ID";
  if (lowerName.includes("taxonomy")) return "Taxonomy Code";
  if (lowerName.includes("payment")) return "Payment Amount";
  if (lowerName.includes("type-of-claim")) return "Type of Claim";
  if (lowerName.includes("phone")) return "Phone Number";
  if (lowerName.includes("email")) return "Email Address";
  if (lowerName.includes("address")) return "Address";
  if (lowerName.includes("race")) return "Race Code";
  if (lowerName.includes("citizenship")) return "Citizenship Status";
  if (lowerName.includes("language")) return "Primary Language";

  // Default: extract from "Missing X" or "Invalid X" pattern
  const match = ruleName.match(/(?:Missing|Invalid|Incomplete)\s+(.+?)(?:\s+(?:Format|Code|Date|Number|ID))?$/i);
  if (match) return match[1];

  return "Field Value";
}

// Get failure reasons based on rule type
function getFailureReasons(ruleName: string, failedField: string): string[] {
  const lowerName = ruleName.toLowerCase();

  if (lowerName.includes("missing")) {
    return [
      `${failedField} field is NULL`,
      `${failedField} field is blank`,
      `${failedField} contains only spaces`,
      `${failedField} not provided`,
    ];
  }

  if (lowerName.includes("invalid")) {
    return [
      `${failedField} format invalid`,
      `${failedField} does not match expected pattern`,
      `${failedField} contains invalid characters`,
      `${failedField} value not in valid range`,
    ];
  }

  if (lowerName.includes("overlapping")) {
    return [
      "Date range overlaps with existing segment",
      "Enrollment period conflicts with another record",
      "Duplicate coverage period detected",
    ];
  }

  if (lowerName.includes("after")) {
    return [
      "Service date is after paid date",
      "Date sequence is invalid",
      "End date precedes start date",
    ];
  }

  if (lowerName.includes("without") || lowerName.includes("mismatch")) {
    return [
      `Referenced ${failedField} not found in system`,
      `${failedField} does not match linked record`,
      "Cross-reference validation failed",
    ];
  }

  return [
    `${failedField} validation failed`,
    `${failedField} does not meet requirements`,
    `Data quality check failed for ${failedField}`,
  ];
}

// Generate a raw value based on field type and reason
function generateRawValue(failedField: string, reason: string): string {
  const lowerReason = reason.toLowerCase();

  if (lowerReason.includes("null")) return "NULL";
  if (lowerReason.includes("blank") || lowerReason.includes("spaces")) return "";

  // Generate realistic-looking invalid values
  if (failedField === "SSN") return "000-00-0000";
  if (failedField === "NPI") return "0000000000";
  if (failedField === "DOB") return "00/00/0000";
  if (failedField === "Gender Code") return "X";
  if (failedField === "Diagnosis Code") return "INVALID";
  if (failedField === "Procedure Code") return "99999";
  if (failedField === "County Code") return "000";
  if (failedField === "NDC Code") return "00000000000";
  if (failedField === "Taxonomy Code") return "0000000000X";
  if (failedField === "Payment Amount") return "-999.99";
  if (failedField === "Phone Number") return "000-000-0000";
  if (failedField === "Email Address") return "invalid@";
  if (failedField.includes("Date")) return "13/32/2025";
  if (failedField.includes("Code")) return "INVALID";
  if (failedField.includes("ID")) return "NOT_FOUND";

  return "INVALID_VALUE";
}

// Failed Measures (80 total: 4 Critical, 13 High, 27 Medium, 36 Low)
export const failedMeasures: Omit<MeasureData, 'status' | 'status_detail' | 'denominator'>[] = [
  // Critical Failed (4)
  { id: "mr1", rule_code: "EL-1-001-1", rule_name: "Missing Social Security Number", description: "Percentage of eligibility records missing SSN", file_type: "ELG", priority: "Critical", oba_category: "File Integrity", measure_value: 7.23, threshold_min: 0, threshold_max: 5, errant_count: 226832, history: [5.2, 5.8, 6.1, 6.5, 6.9, 7.23] },
  { id: "mr2", rule_code: "FFS-7-020-1", rule_name: "Missing Billing Provider NPI", description: "Percentage of claims missing billing provider NPI", file_type: "COT", priority: "Critical", oba_category: "Provider Characteristics", measure_value: 37.95, threshold_min: 0, threshold_max: 10, errant_count: 3389456, history: [32.1, 34.2, 35.8, 36.5, 37.2, 37.95] },
  { id: "mr3", rule_code: "EL-1-014-2", rule_name: "Overlapping Enrollment Segments", description: "Ratio of errors for overlapping segment dates", file_type: "ELG", priority: "Critical", oba_category: "File Integrity", measure_value: 0.29, threshold_min: 0, threshold_max: 0.1, errant_count: 9096, history: [0.15, 0.18, 0.21, 0.24, 0.27, 0.29] },
  { id: "mr4", rule_code: "ALL-1-015-1", rule_name: "Service Date After Paid Date", description: "Claims where service date is after paid date", file_type: "COT", priority: "Critical", oba_category: "File Integrity", measure_value: 0.18, threshold_min: 0, threshold_max: 0.05, errant_count: 16082, history: [0.08, 0.10, 0.12, 0.14, 0.16, 0.18] },

  // High Failed (13)
  { id: "mr5", rule_code: "ALL-1-001-1", rule_name: "Missing TYPE-OF-CLAIM", description: "Percentage of claim headers with missing type", file_type: "CLT", priority: "High", oba_category: "File Integrity", measure_value: 3.16, threshold_min: 0, threshold_max: 2, errant_count: 26776, history: [2.1, 2.4, 2.6, 2.8, 3.0, 3.16] },
  { id: "mr6", rule_code: "ALL-5-001-1", rule_name: "Provider Without Active Enrollment", description: "Providers referenced in claims without active enrollment", file_type: "PRV", priority: "High", oba_category: "Provider Characteristics", measure_value: 4.58, threshold_min: 0, threshold_max: 3, errant_count: 8575, history: [3.2, 3.5, 3.9, 4.1, 4.4, 4.58] },
  { id: "mr7", rule_code: "EL-6-022-1", rule_name: "Missing Eligibility Group Code", description: "Eligibility records missing eligibility group", file_type: "ELG", priority: "High", oba_category: "Eligibility Characteristics", measure_value: 1.79, threshold_min: 0, threshold_max: 1, errant_count: 56143, history: [1.2, 1.3, 1.5, 1.6, 1.7, 1.79] },
  { id: "mr8", rule_code: "CIP-2-003-1", rule_name: "Invalid Admission Date", description: "Inpatient claims with invalid admission date", file_type: "CIP", priority: "High", oba_category: "Utilization", measure_value: 2.34, threshold_min: 0, threshold_max: 1.5, errant_count: 9654, history: [1.6, 1.8, 2.0, 2.1, 2.2, 2.34] },
  { id: "mr9", rule_code: "CRX-3-001-1", rule_name: "Missing NDC Code", description: "Pharmacy claims missing NDC code", file_type: "CRX", priority: "High", oba_category: "Utilization", measure_value: 1.82, threshold_min: 0, threshold_max: 1, errant_count: 77675, history: [1.1, 1.3, 1.5, 1.6, 1.7, 1.82] },
  { id: "mr10", rule_code: "COT-4-012-1", rule_name: "Invalid Procedure Code", description: "Outpatient claims with invalid procedure code", file_type: "COT", priority: "High", oba_category: "Utilization", measure_value: 2.67, threshold_min: 0, threshold_max: 2, errant_count: 238511, history: [2.0, 2.2, 2.3, 2.5, 2.6, 2.67] },
  { id: "mr11", rule_code: "EXP-22-005-1", rule_name: "Payment Amount Outliers", description: "Financial transactions with payment amount outliers", file_type: "FTX", priority: "High", oba_category: "Expenditures", measure_value: 3.14, threshold_min: 0, threshold_max: 2, errant_count: 39114, history: [2.1, 2.4, 2.7, 2.9, 3.0, 3.14] },
  { id: "mr12", rule_code: "MCR-2-005-1", rule_name: "Missing Plan Effective Date", description: "Managed care records missing plan effective date", file_type: "MCR", priority: "High", oba_category: "Managed Care", measure_value: 1.24, threshold_min: 0, threshold_max: 0.5, errant_count: 35854, history: [0.6, 0.8, 0.9, 1.0, 1.1, 1.24] },
  { id: "mr13", rule_code: "TPL-4-002-1", rule_name: "Invalid Insurance Type Code", description: "TPL records with invalid insurance type", file_type: "TPL", priority: "High", oba_category: "Third Party Liability", measure_value: 1.87, threshold_min: 0, threshold_max: 1, errant_count: 13529, history: [1.0, 1.2, 1.4, 1.6, 1.7, 1.87] },
  { id: "mr14", rule_code: "EL-3-008-1", rule_name: "Invalid Race Code", description: "Eligibility records with invalid race code", file_type: "ELG", priority: "High", oba_category: "Eligibility Characteristics", measure_value: 2.45, threshold_min: 0, threshold_max: 2, errant_count: 76844, history: [1.8, 2.0, 2.1, 2.2, 2.3, 2.45] },
  { id: "mr15", rule_code: "CLT-5-001-1", rule_name: "Missing Discharge Date", description: "Long-term care claims missing discharge date", file_type: "CLT", priority: "High", oba_category: "Utilization", measure_value: 3.56, threshold_min: 0, threshold_max: 3, errant_count: 30161, history: [2.8, 3.0, 3.2, 3.3, 3.4, 3.56] },
  { id: "mr16", rule_code: "PRV-2-010-1", rule_name: "Missing Provider Taxonomy", description: "Provider records missing taxonomy code", file_type: "PRV", priority: "High", oba_category: "Provider Characteristics", measure_value: 5.21, threshold_min: 0, threshold_max: 5, errant_count: 9755, history: [4.2, 4.5, 4.7, 4.9, 5.0, 5.21] },
  { id: "mr17", rule_code: "ALL-17-007-7", rule_name: "Invalid Diagnosis Code", description: "Claims with invalid ICD-10 diagnosis code", file_type: "CIP", priority: "High", oba_category: "Utilization", measure_value: 0.89, threshold_min: 0, threshold_max: 0.5, errant_count: 3672, history: [0.4, 0.5, 0.6, 0.7, 0.8, 0.89] },

  // Medium Failed (27)
  { id: "mr18", rule_code: "EL-4-001-1", rule_name: "Missing County Code", description: "Eligibility records missing county code", file_type: "ELG", priority: "Medium", oba_category: "Eligibility Characteristics", measure_value: 1.45, threshold_min: 0, threshold_max: 1, errant_count: 45479, history: [0.9, 1.0, 1.1, 1.2, 1.3, 1.45] },
  { id: "mr19", rule_code: "COT-6-003-1", rule_name: "Missing Place of Service", description: "Outpatient claims missing place of service", file_type: "COT", priority: "Medium", oba_category: "Utilization", measure_value: 2.12, threshold_min: 0, threshold_max: 2, errant_count: 189451, history: [1.6, 1.7, 1.9, 2.0, 2.1, 2.12] },
  { id: "mr20", rule_code: "CRX-4-002-1", rule_name: "Missing Prescription Fill Date", description: "Pharmacy claims missing fill date", file_type: "CRX", priority: "Medium", oba_category: "File Integrity", measure_value: 0.09, threshold_min: 0, threshold_max: 0.05, errant_count: 3841, history: [0.03, 0.04, 0.06, 0.07, 0.08, 0.09] },
  { id: "mr21", rule_code: "MCR-1-001-1", rule_name: "Managed Care Plan ID Mismatch", description: "Enrollments with plan IDs not in managed care file", file_type: "MCR", priority: "Medium", oba_category: "Managed Care", measure_value: 0.67, threshold_min: 0, threshold_max: 0.5, errant_count: 19372, history: [0.3, 0.4, 0.5, 0.55, 0.6, 0.67] },
  { id: "mr22", rule_code: "EL-10-001-1", rule_name: "TPL Coverage Without Insurer ID", description: "TPL records missing insurer ID", file_type: "TPL", priority: "Medium", oba_category: "Third Party Liability", measure_value: 0.54, threshold_min: 0, threshold_max: 0.3, errant_count: 3907, history: [0.2, 0.3, 0.35, 0.4, 0.5, 0.54] },
  { id: "mr23", rule_code: "FTX-2-001-1", rule_name: "Missing Payment Method Code", description: "Financial transactions missing payment method", file_type: "FTX", priority: "Medium", oba_category: "Expenditures", measure_value: 1.23, threshold_min: 0, threshold_max: 1, errant_count: 15322, history: [0.7, 0.8, 0.9, 1.0, 1.1, 1.23] },
  { id: "mr24", rule_code: "CIP-3-005-1", rule_name: "Invalid DRG Code", description: "Inpatient claims with invalid DRG", file_type: "CIP", priority: "Medium", oba_category: "Utilization", measure_value: 0.78, threshold_min: 0, threshold_max: 0.5, errant_count: 3218, history: [0.4, 0.5, 0.6, 0.65, 0.7, 0.78] },
  { id: "mr25", rule_code: "PRV-3-001-1", rule_name: "Missing Provider License Number", description: "Provider records missing license number", file_type: "PRV", priority: "Medium", oba_category: "Provider Characteristics", measure_value: 2.34, threshold_min: 0, threshold_max: 2, errant_count: 4381, history: [1.6, 1.8, 2.0, 2.1, 2.2, 2.34] },
  { id: "mr26", rule_code: "CLT-3-002-1", rule_name: "Invalid Facility Type", description: "Long-term care with invalid facility type", file_type: "CLT", priority: "Medium", oba_category: "Utilization", measure_value: 1.56, threshold_min: 0, threshold_max: 1, errant_count: 13217, history: [0.9, 1.1, 1.2, 1.3, 1.4, 1.56] },
  { id: "mr27", rule_code: "EL-5-012-1", rule_name: "Missing Primary Language", description: "Eligibility records missing primary language", file_type: "ELG", priority: "Medium", oba_category: "Eligibility Characteristics", measure_value: 3.78, threshold_min: 0, threshold_max: 3, errant_count: 118557, history: [2.8, 3.1, 3.3, 3.5, 3.6, 3.78] },
  { id: "mr28", rule_code: "COT-7-001-1", rule_name: "Missing Revenue Code", description: "Outpatient claims missing revenue code", file_type: "COT", priority: "Medium", oba_category: "Expenditures", measure_value: 0.89, threshold_min: 0, threshold_max: 0.5, errant_count: 79517, history: [0.4, 0.5, 0.6, 0.7, 0.8, 0.89] },
  { id: "mr29", rule_code: "CRX-5-003-1", rule_name: "Invalid Days Supply", description: "Pharmacy claims with invalid days supply", file_type: "CRX", priority: "Medium", oba_category: "Utilization", measure_value: 0.67, threshold_min: 0, threshold_max: 0.5, errant_count: 28595, history: [0.3, 0.4, 0.5, 0.55, 0.6, 0.67] },
  { id: "mr30", rule_code: "MCR-3-002-1", rule_name: "Missing Capitation Amount", description: "Managed care missing capitation amount", file_type: "MCR", priority: "Medium", oba_category: "Expenditures", measure_value: 1.12, threshold_min: 0, threshold_max: 1, errant_count: 32384, history: [0.7, 0.8, 0.9, 1.0, 1.05, 1.12] },
  { id: "mr31", rule_code: "TPL-5-001-1", rule_name: "Missing Coverage Start Date", description: "TPL records missing coverage start date", file_type: "TPL", priority: "Medium", oba_category: "Third Party Liability", measure_value: 0.45, threshold_min: 0, threshold_max: 0.3, errant_count: 3256, history: [0.2, 0.25, 0.3, 0.35, 0.4, 0.45] },
  { id: "mr32", rule_code: "EL-7-003-1", rule_name: "Invalid Citizenship Status", description: "Eligibility with invalid citizenship status", file_type: "ELG", priority: "Medium", oba_category: "Eligibility Characteristics", measure_value: 0.34, threshold_min: 0, threshold_max: 0.2, errant_count: 10664, history: [0.15, 0.2, 0.25, 0.28, 0.32, 0.34] },
  { id: "mr33", rule_code: "CIP-4-001-1", rule_name: "Missing Attending Provider", description: "Inpatient claims missing attending provider", file_type: "CIP", priority: "Medium", oba_category: "Provider Characteristics", measure_value: 1.89, threshold_min: 0, threshold_max: 1.5, errant_count: 7797, history: [1.2, 1.4, 1.5, 1.6, 1.8, 1.89] },
  { id: "mr34", rule_code: "FTX-3-002-1", rule_name: "Invalid Adjustment Reason Code", description: "Financial transactions with invalid adjustment code", file_type: "FTX", priority: "Medium", oba_category: "Expenditures", measure_value: 0.78, threshold_min: 0, threshold_max: 0.5, errant_count: 9716, history: [0.4, 0.5, 0.6, 0.65, 0.7, 0.78] },
  { id: "mr35", rule_code: "CLT-4-003-1", rule_name: "Missing Level of Care", description: "Long-term care missing level of care code", file_type: "CLT", priority: "Medium", oba_category: "Utilization", measure_value: 2.23, threshold_min: 0, threshold_max: 2, errant_count: 18890, history: [1.6, 1.8, 1.9, 2.0, 2.1, 2.23] },
  { id: "mr36", rule_code: "PRV-4-002-1", rule_name: "Invalid Provider Type Code", description: "Provider records with invalid type code", file_type: "PRV", priority: "Medium", oba_category: "Provider Characteristics", measure_value: 0.56, threshold_min: 0, threshold_max: 0.3, errant_count: 1049, history: [0.2, 0.3, 0.4, 0.45, 0.5, 0.56] },
  { id: "mr37", rule_code: "COT-8-002-1", rule_name: "Missing Modifier Code", description: "Outpatient claims missing procedure modifier", file_type: "COT", priority: "Medium", oba_category: "Utilization", measure_value: 4.56, threshold_min: 0, threshold_max: 4, errant_count: 407413, history: [3.5, 3.8, 4.0, 4.2, 4.4, 4.56] },
  { id: "mr38", rule_code: "EL-8-001-1", rule_name: "Missing Income Amount", description: "Eligibility records missing income information", file_type: "ELG", priority: "Medium", oba_category: "Eligibility Characteristics", measure_value: 5.67, threshold_min: 0, threshold_max: 5, errant_count: 177839, history: [4.5, 4.8, 5.1, 5.3, 5.5, 5.67] },
  { id: "mr39", rule_code: "CRX-6-001-1", rule_name: "Missing Prescriber ID", description: "Pharmacy claims missing prescriber ID", file_type: "CRX", priority: "Medium", oba_category: "Provider Characteristics", measure_value: 0.34, threshold_min: 0, threshold_max: 0.2, errant_count: 14511, history: [0.15, 0.2, 0.25, 0.28, 0.32, 0.34] },
  { id: "mr40", rule_code: "MCR-4-001-1", rule_name: "Invalid Plan Type Code", description: "Managed care with invalid plan type", file_type: "MCR", priority: "Medium", oba_category: "Managed Care", measure_value: 0.23, threshold_min: 0, threshold_max: 0.1, errant_count: 6650, history: [0.08, 0.12, 0.15, 0.18, 0.2, 0.23] },
  { id: "mr41", rule_code: "CIP-5-002-1", rule_name: "Missing Operating Provider", description: "Inpatient claims missing operating provider", file_type: "CIP", priority: "Medium", oba_category: "Provider Characteristics", measure_value: 3.45, threshold_min: 0, threshold_max: 3, errant_count: 14233, history: [2.6, 2.9, 3.1, 3.2, 3.3, 3.45] },
  { id: "mr42", rule_code: "TPL-6-002-1", rule_name: "Invalid Policy Number Format", description: "TPL records with invalid policy number format", file_type: "TPL", priority: "Medium", oba_category: "Third Party Liability", measure_value: 0.89, threshold_min: 0, threshold_max: 0.5, errant_count: 6439, history: [0.4, 0.5, 0.6, 0.7, 0.8, 0.89] },
  { id: "mr43", rule_code: "FTX-4-003-1", rule_name: "Missing Check Number", description: "Financial transactions missing check number", file_type: "FTX", priority: "Medium", oba_category: "Expenditures", measure_value: 1.56, threshold_min: 0, threshold_max: 1, errant_count: 19432, history: [0.8, 1.0, 1.2, 1.3, 1.4, 1.56] },
  { id: "mr44", rule_code: "CLT-6-001-1", rule_name: "Invalid Service Unit Count", description: "Long-term care with invalid service units", file_type: "CLT", priority: "Medium", oba_category: "Utilization", measure_value: 0.67, threshold_min: 0, threshold_max: 0.5, errant_count: 5676, history: [0.3, 0.4, 0.5, 0.55, 0.6, 0.67] },

  // Low Failed (36) - key ones
  { id: "mr45", rule_code: "EL-9-001-1", rule_name: "Missing Household Size", description: "Eligibility records missing household size", file_type: "ELG", priority: "Low", oba_category: "Eligibility Characteristics", measure_value: 8.45, threshold_min: 0, threshold_max: 8, errant_count: 265034, history: [7.2, 7.5, 7.8, 8.0, 8.2, 8.45] },
  { id: "mr46", rule_code: "COT-9-001-1", rule_name: "Missing Referring Provider", description: "Outpatient claims missing referring provider", file_type: "COT", priority: "Low", oba_category: "Provider Characteristics", measure_value: 12.34, threshold_min: 0, threshold_max: 12, errant_count: 1102120, history: [11.0, 11.4, 11.7, 12.0, 12.2, 12.34] },
  { id: "mr47", rule_code: "CRX-7-001-1", rule_name: "Missing Pharmacy ID", description: "Pharmacy claims missing dispensing pharmacy ID", file_type: "CRX", priority: "Low", oba_category: "Provider Characteristics", measure_value: 0.23, threshold_min: 0, threshold_max: 0.2, errant_count: 9816, history: [0.12, 0.15, 0.17, 0.19, 0.21, 0.23] },
  { id: "mr48", rule_code: "PRV-5-001-1", rule_name: "Missing Provider Address", description: "Provider records missing address", file_type: "PRV", priority: "Low", oba_category: "Provider Characteristics", measure_value: 1.23, threshold_min: 0, threshold_max: 1, errant_count: 2303, history: [0.7, 0.8, 0.9, 1.0, 1.1, 1.23] },
  { id: "mr49", rule_code: "EL-11-001-1", rule_name: "Missing Email Address", description: "Eligibility records missing email", file_type: "ELG", priority: "Low", oba_category: "Eligibility Characteristics", measure_value: 45.67, threshold_min: 0, threshold_max: 45, errant_count: 1432413, history: [42.0, 43.2, 44.0, 44.8, 45.3, 45.67] },
  { id: "mr50", rule_code: "MCR-5-001-1", rule_name: "Missing Network ID", description: "Managed care records missing network ID", file_type: "MCR", priority: "Low", oba_category: "Managed Care", measure_value: 2.34, threshold_min: 0, threshold_max: 2, errant_count: 67660, history: [1.6, 1.8, 2.0, 2.1, 2.2, 2.34] },
  { id: "mr51", rule_code: "CIP-6-002-1", rule_name: "Missing Secondary Diagnosis", description: "Inpatient claims missing secondary diagnosis", file_type: "CIP", priority: "Low", oba_category: "Utilization", measure_value: 15.67, threshold_min: 0, threshold_max: 15, errant_count: 64666, history: [14.0, 14.5, 15.0, 15.2, 15.5, 15.67] },
  { id: "mr52", rule_code: "TPL-8-001-1", rule_name: "Missing Group Number", description: "TPL records missing group number", file_type: "TPL", priority: "Low", oba_category: "Third Party Liability", measure_value: 8.23, threshold_min: 0, threshold_max: 8, errant_count: 59540, history: [7.0, 7.4, 7.7, 7.9, 8.1, 8.23] },
  { id: "mr53", rule_code: "FTX-6-001-1", rule_name: "Missing Payee ID", description: "Financial transactions missing payee ID", file_type: "FTX", priority: "Low", oba_category: "Expenditures", measure_value: 3.45, threshold_min: 0, threshold_max: 3, errant_count: 42976, history: [2.5, 2.8, 3.0, 3.2, 3.4, 3.45] },
  { id: "mr54", rule_code: "CLT-8-001-1", rule_name: "Missing Room and Board Charges", description: "Long-term care missing room and board", file_type: "CLT", priority: "Low", oba_category: "Expenditures", measure_value: 5.12, threshold_min: 0, threshold_max: 5, errant_count: 43380, history: [4.2, 4.5, 4.7, 4.9, 5.0, 5.12] },
];

// Flagged Measures (71 total - near threshold)
export const flaggedMeasures: Omit<MeasureData, 'status' | 'status_detail' | 'denominator'>[] = [
  { id: "mrf1", rule_code: "EL-2-015-3", rule_name: "Invalid Date of Birth Format", description: "Eligibility records with invalid DOB format", file_type: "ELG", priority: "High", oba_category: "File Integrity", measure_value: 2.10, threshold_min: 0, threshold_max: 2, errant_count: 65866, history: [1.5, 1.7, 1.8, 1.9, 2.0, 2.1] },
  { id: "mrf2", rule_code: "MC-3-008-2", rule_name: "Missing MCO Plan ID", description: "Managed care enrollments missing plan ID", file_type: "MCR", priority: "Medium", oba_category: "Managed Care", measure_value: 1.50, threshold_min: 0, threshold_max: 1, errant_count: 43372, history: [0.8, 0.9, 1.1, 1.2, 1.4, 1.5] },
  { id: "mrf3", rule_code: "COT-5-001-1", rule_name: "Missing Service End Date", description: "Outpatient claims missing service end date", file_type: "COT", priority: "Medium", oba_category: "File Integrity", measure_value: 0.98, threshold_min: 0, threshold_max: 1, errant_count: 87558, history: [0.7, 0.8, 0.85, 0.9, 0.95, 0.98] },
  { id: "mrf4", rule_code: "CIP-6-001-1", rule_name: "Missing Principal Diagnosis", description: "Inpatient claims missing principal diagnosis", file_type: "CIP", priority: "High", oba_category: "Utilization", measure_value: 0.48, threshold_min: 0, threshold_max: 0.5, errant_count: 1980, history: [0.3, 0.35, 0.4, 0.42, 0.45, 0.48] },
  { id: "mrf5", rule_code: "PRV-6-001-1", rule_name: "Missing Provider Specialty", description: "Provider records missing specialty code", file_type: "PRV", priority: "Medium", oba_category: "Provider Characteristics", measure_value: 4.89, threshold_min: 0, threshold_max: 5, errant_count: 9156, history: [4.0, 4.2, 4.5, 4.6, 4.8, 4.89] },
  { id: "mrf6", rule_code: "EL-12-001-1", rule_name: "Missing Phone Number", description: "Eligibility records missing phone number", file_type: "ELG", priority: "Low", oba_category: "Eligibility Characteristics", measure_value: 14.89, threshold_min: 0, threshold_max: 15, errant_count: 467054, history: [13.5, 14.0, 14.2, 14.5, 14.7, 14.89] },
  { id: "mrf7", rule_code: "FTX-5-001-1", rule_name: "Missing Remittance Date", description: "Financial transactions missing remittance date", file_type: "FTX", priority: "Medium", oba_category: "Expenditures", measure_value: 0.95, threshold_min: 0, threshold_max: 1, errant_count: 11834, history: [0.7, 0.8, 0.85, 0.9, 0.92, 0.95] },
  { id: "mrf8", rule_code: "CLT-7-001-1", rule_name: "Missing Admission Type", description: "Long-term care missing admission type", file_type: "CLT", priority: "Medium", oba_category: "Utilization", measure_value: 2.95, threshold_min: 0, threshold_max: 3, errant_count: 24999, history: [2.4, 2.6, 2.7, 2.8, 2.9, 2.95] },
  { id: "mrf9", rule_code: "TPL-7-001-1", rule_name: "Missing Employer Name", description: "TPL records missing employer name", file_type: "TPL", priority: "Low", oba_category: "Third Party Liability", measure_value: 9.87, threshold_min: 0, threshold_max: 10, errant_count: 71426, history: [8.5, 9.0, 9.3, 9.5, 9.7, 9.87] },
  { id: "mrf10", rule_code: "CRX-8-001-1", rule_name: "Missing Drug Strength", description: "Pharmacy claims missing drug strength", file_type: "CRX", priority: "Low", oba_category: "Utilization", measure_value: 1.98, threshold_min: 0, threshold_max: 2, errant_count: 84520, history: [1.5, 1.6, 1.7, 1.8, 1.9, 1.98] },
  { id: "mrf11", rule_code: "EL-13-001-1", rule_name: "Missing Mailing Address", description: "Eligibility records missing mailing address", file_type: "ELG", priority: "Medium", oba_category: "Eligibility Characteristics", measure_value: 4.95, threshold_min: 0, threshold_max: 5, errant_count: 155287, history: [4.2, 4.4, 4.6, 4.7, 4.9, 4.95] },
  { id: "mrf12", rule_code: "COT-10-001-1", rule_name: "Missing Rendering Provider", description: "Outpatient claims missing rendering provider", file_type: "COT", priority: "Medium", oba_category: "Provider Characteristics", measure_value: 2.95, threshold_min: 0, threshold_max: 3, errant_count: 263584, history: [2.4, 2.6, 2.7, 2.8, 2.9, 2.95] },
];

// Passed Measures (sample of 1841)
export const passedMeasures: Omit<MeasureData, 'status' | 'status_detail' | 'denominator'>[] = [
  { id: "mrp1", rule_code: "EL-1-002-1", rule_name: "Missing Date of Birth", description: "Eligibility records missing date of birth", file_type: "ELG", priority: "Critical", oba_category: "File Integrity", measure_value: 0.00, threshold_min: 0, threshold_max: 1, errant_count: 0, history: [0, 0, 0, 0, 0, 0] },
  { id: "mrp2", rule_code: "EL-1-003-1", rule_name: "Missing Gender Code", description: "Eligibility records missing gender code", file_type: "ELG", priority: "Critical", oba_category: "File Integrity", measure_value: 0.01, threshold_min: 0, threshold_max: 1, errant_count: 314, history: [0.02, 0.02, 0.01, 0.01, 0.01, 0.01] },
  { id: "mrp3", rule_code: "ALL-2-001-1", rule_name: "Missing Claim ID", description: "Claims missing unique claim identifier", file_type: "COT", priority: "Critical", oba_category: "File Integrity", measure_value: 0.00, threshold_min: 0, threshold_max: 0.1, errant_count: 0, history: [0, 0, 0, 0, 0, 0] },
  { id: "mrp4", rule_code: "EL-1-004-1", rule_name: "Missing State Code", description: "Eligibility records missing state code", file_type: "ELG", priority: "Critical", oba_category: "File Integrity", measure_value: 0.00, threshold_min: 0, threshold_max: 0.1, errant_count: 0, history: [0, 0, 0, 0, 0, 0] },
  { id: "mrp5", rule_code: "PRV-1-001-1", rule_name: "Missing Provider NPI", description: "Provider records missing NPI", file_type: "PRV", priority: "Critical", oba_category: "Provider Characteristics", measure_value: 0.12, threshold_min: 0, threshold_max: 1, errant_count: 225, history: [0.2, 0.18, 0.15, 0.14, 0.13, 0.12] },
  { id: "mrp6", rule_code: "MCR-1-002-1", rule_name: "Missing Plan Name", description: "Managed care records missing plan name", file_type: "MCR", priority: "High", oba_category: "Managed Care", measure_value: 0.02, threshold_min: 0, threshold_max: 0.5, errant_count: 578, history: [0.05, 0.04, 0.03, 0.03, 0.02, 0.02] },
  { id: "mrp7", rule_code: "CIP-1-001-1", rule_name: "Missing Admission Date", description: "Inpatient claims missing admission date", file_type: "CIP", priority: "Critical", oba_category: "File Integrity", measure_value: 0.01, threshold_min: 0, threshold_max: 0.5, errant_count: 41, history: [0.02, 0.02, 0.01, 0.01, 0.01, 0.01] },
  { id: "mrp8", rule_code: "COT-1-001-1", rule_name: "Missing Service Start Date", description: "Outpatient claims missing service start date", file_type: "COT", priority: "Critical", oba_category: "File Integrity", measure_value: 0.00, threshold_min: 0, threshold_max: 0.1, errant_count: 0, history: [0, 0, 0, 0, 0, 0] },
  { id: "mrp9", rule_code: "CRX-1-001-1", rule_name: "Missing Claim ID", description: "Pharmacy claims missing claim ID", file_type: "CRX", priority: "Critical", oba_category: "File Integrity", measure_value: 0.00, threshold_min: 0, threshold_max: 0.1, errant_count: 0, history: [0, 0, 0, 0, 0, 0] },
  { id: "mrp10", rule_code: "TPL-1-001-1", rule_name: "Missing Beneficiary ID", description: "TPL records missing beneficiary ID", file_type: "TPL", priority: "Critical", oba_category: "File Integrity", measure_value: 0.00, threshold_min: 0, threshold_max: 0.1, errant_count: 0, history: [0, 0, 0, 0, 0, 0] },
  { id: "mrp11", rule_code: "FTX-1-001-1", rule_name: "Missing Transaction ID", description: "Financial transactions missing ID", file_type: "FTX", priority: "Critical", oba_category: "File Integrity", measure_value: 0.00, threshold_min: 0, threshold_max: 0.1, errant_count: 0, history: [0, 0, 0, 0, 0, 0] },
  { id: "mrp12", rule_code: "CLT-1-001-1", rule_name: "Missing Claim ID", description: "Long-term care claims missing ID", file_type: "CLT", priority: "Critical", oba_category: "File Integrity", measure_value: 0.00, threshold_min: 0, threshold_max: 0.1, errant_count: 0, history: [0, 0, 0, 0, 0, 0] },
  { id: "mrp13", rule_code: "EL-2-001-1", rule_name: "Invalid Gender Code", description: "Eligibility records with invalid gender code", file_type: "ELG", priority: "High", oba_category: "File Integrity", measure_value: 0.02, threshold_min: 0, threshold_max: 0.5, errant_count: 627, history: [0.05, 0.04, 0.03, 0.03, 0.02, 0.02] },
  { id: "mrp14", rule_code: "COT-2-001-1", rule_name: "Invalid Service Date", description: "Outpatient claims with invalid service date", file_type: "COT", priority: "High", oba_category: "File Integrity", measure_value: 0.01, threshold_min: 0, threshold_max: 0.5, errant_count: 893, history: [0.02, 0.02, 0.01, 0.01, 0.01, 0.01] },
  { id: "mrp15", rule_code: "CRX-2-001-1", rule_name: "Invalid Drug Code", description: "Pharmacy claims with invalid drug code", file_type: "CRX", priority: "High", oba_category: "Utilization", measure_value: 0.05, threshold_min: 0, threshold_max: 0.5, errant_count: 2134, history: [0.08, 0.07, 0.06, 0.05, 0.05, 0.05] },
  { id: "mrp16", rule_code: "MCR-2-001-1", rule_name: "Invalid Plan ID", description: "Managed care with invalid plan ID", file_type: "MCR", priority: "High", oba_category: "Managed Care", measure_value: 0.01, threshold_min: 0, threshold_max: 0.2, errant_count: 289, history: [0.03, 0.02, 0.02, 0.01, 0.01, 0.01] },
  { id: "mrp17", rule_code: "PRV-2-001-1", rule_name: "Invalid NPI Format", description: "Provider records with invalid NPI format", file_type: "PRV", priority: "Critical", oba_category: "Provider Characteristics", measure_value: 0.00, threshold_min: 0, threshold_max: 0.1, errant_count: 0, history: [0, 0, 0, 0, 0, 0] },
  { id: "mrp18", rule_code: "TPL-2-001-1", rule_name: "Invalid Coverage Type", description: "TPL records with invalid coverage type", file_type: "TPL", priority: "Medium", oba_category: "Third Party Liability", measure_value: 0.15, threshold_min: 0, threshold_max: 0.5, errant_count: 1085, history: [0.2, 0.18, 0.17, 0.16, 0.15, 0.15] },
  { id: "mrp19", rule_code: "FTX-2-002-1", rule_name: "Invalid Amount Format", description: "Financial transactions with invalid amount", file_type: "FTX", priority: "High", oba_category: "Expenditures", measure_value: 0.00, threshold_min: 0, threshold_max: 0.1, errant_count: 0, history: [0, 0, 0, 0, 0, 0] },
  { id: "mrp20", rule_code: "CLT-2-001-1", rule_name: "Invalid Service Date", description: "Long-term care with invalid service date", file_type: "CLT", priority: "High", oba_category: "File Integrity", measure_value: 0.02, threshold_min: 0, threshold_max: 0.5, errant_count: 169, history: [0.04, 0.03, 0.03, 0.02, 0.02, 0.02] },
];

// Measure name templates for generating additional measures
const MEASURE_TEMPLATES = {
  ELG: ["Missing {field}", "Invalid {field} Format", "{field} Validation Error", "Incomplete {field} Data", "{field} Out of Range"],
  CLT: ["Missing {field}", "Invalid {field}", "{field} Mismatch", "Incomplete {field}", "{field} Validation"],
  CIP: ["Missing {field}", "Invalid {field}", "{field} Error", "Incomplete {field}", "{field} Out of Range"],
  COT: ["Missing {field}", "Invalid {field}", "{field} Mismatch", "Incomplete {field}", "{field} Validation"],
  CRX: ["Missing {field}", "Invalid {field}", "{field} Error", "Incomplete {field}", "{field} Out of Range"],
  MCR: ["Missing {field}", "Invalid {field}", "{field} Mismatch", "Incomplete {field}", "{field} Validation"],
  PRV: ["Missing {field}", "Invalid {field}", "{field} Error", "Incomplete {field}", "{field} Out of Range"],
  TPL: ["Missing {field}", "Invalid {field}", "{field} Mismatch", "Incomplete {field}", "{field} Validation"],
  FTX: ["Missing {field}", "Invalid {field}", "{field} Error", "Incomplete {field}", "{field} Out of Range"],
};

const FIELD_NAMES = {
  ELG: ["Beneficiary ID", "Enrollment Date", "Coverage Type", "Aid Category", "Dual Status", "Disability Flag", "Pregnancy Flag", "Employment Status", "Living Arrangement", "CHIP Code", "Waiver ID", "EPSDT Indicator", "Restricted Benefits", "Medicare ID", "Managed Care Plan"],
  CLT: ["Claim Header", "Service Line", "Diagnosis Code", "Procedure Code", "Provider ID", "Facility Type", "Discharge Status", "Admission Source", "Patient Status", "Revenue Code", "DRG Code", "Modifier", "Units", "Charges", "Payment Amount"],
  CIP: ["Admission Date", "Discharge Date", "Principal Diagnosis", "Procedure Code", "Attending Provider", "Operating Provider", "DRG", "Room Charges", "Ancillary Charges", "Professional Fees", "Revenue Center", "Condition Code", "Occurrence Code", "Value Code", "Payer ID"],
  COT: ["Service Date", "Procedure Code", "Modifier", "Place of Service", "Rendering Provider", "Referring Provider", "Diagnosis Pointer", "Units", "Charges", "Allowed Amount", "Copay", "Deductible", "Prior Auth", "CLIA Number", "Service Facility"],
  CRX: ["NDC Code", "Fill Date", "Days Supply", "Quantity", "Prescriber ID", "Pharmacy ID", "Drug Name", "Strength", "Dosage Form", "DAW Code", "Compound Code", "Refill Number", "Ingredient Cost", "Dispensing Fee", "Patient Pay"],
  MCR: ["Plan ID", "Enrollment Date", "Disenrollment Date", "Plan Type", "Capitation Amount", "Network ID", "PCP Assignment", "Risk Score", "Rate Cell", "Benefit Package", "Service Area", "Contract ID", "Premium Amount", "Cost Share", "Copay Structure"],
  PRV: ["NPI", "Taxonomy Code", "License Number", "DEA Number", "Address", "Phone", "Specialty", "Provider Type", "Enrollment Date", "Termination Date", "Accepting Patients", "Panel Size", "Group Affiliation", "Hospital Privileges", "Board Certification"],
  TPL: ["Policy ID", "Insurer ID", "Coverage Type", "Effective Date", "Term Date", "Policy Holder", "Group Number", "Employer Name", "COB Order", "Subscriber ID", "Relationship Code", "Coverage Amount", "Deductible", "Copay", "Out of Pocket Max"],
  FTX: ["Transaction ID", "Payment Date", "Check Number", "Payment Amount", "Adjustment Code", "Remittance Date", "Payee ID", "Payment Method", "Voucher Number", "Batch ID", "Recoupment Flag", "Interest Amount", "Penalty Amount", "Withhold Amount", "Net Payment"],
};

// Generate history with status for each period (true = in range, false = out of range)
function generateHistoryWithStatus(value: number, threshold_max: number, status: string): { values: number[], statuses: boolean[] } {
  const periods = 6;
  const values: number[] = [];
  const statuses: boolean[] = [];

  if (status === "Failed") {
    // Gradually increasing trend leading to failure
    for (let i = 0; i < periods; i++) {
      const variation = (Math.random() - 0.3) * (threshold_max * 0.2);
      const periodValue = value * (0.7 + (i * 0.06)) + variation;
      values.push(Math.max(0, Number(periodValue.toFixed(2))));
      statuses.push(values[i] <= threshold_max);
    }
  } else if (status === "Flagged") {
    // Near threshold, sometimes crossing
    for (let i = 0; i < periods; i++) {
      const variation = (Math.random() - 0.5) * (threshold_max * 0.3);
      const periodValue = threshold_max * (0.85 + (i * 0.025)) + variation;
      values.push(Math.max(0, Number(periodValue.toFixed(2))));
      statuses.push(values[i] <= threshold_max);
    }
  } else {
    // Passed - consistently in range
    for (let i = 0; i < periods; i++) {
      const variation = (Math.random() - 0.5) * (threshold_max * 0.2);
      const periodValue = value + variation;
      values.push(Math.max(0, Math.min(threshold_max * 0.9, Number(periodValue.toFixed(2)))));
      statuses.push(true);
    }
  }

  return { values, statuses };
}

// Helper function to add common enrichment to a measure
function enrichMeasure(
  measure: Partial<MeasureData>,
  status: "Failed" | "Flagged" | "Passed",
  denominator: number
): MeasureData {
  const historyData = generateHistoryWithStatus(
    measure.measure_value || 0,
    measure.threshold_max || 0,
    status
  );

  // Calculate change from last period
  const historyValues = historyData.values;
  const change_from_last_period = historyValues.length >= 2
    ? Number((historyValues[historyValues.length - 1] - historyValues[historyValues.length - 2]).toFixed(2))
    : 0;

  // Generate TPI indicator based on rule code
  const tpi_indicator = `TPI-${Math.floor(100 + Math.random() * 900)}`;

  // Assign claim category based on file type
  const claimCategoryMap: Record<string, string> = {
    ELG: "N/A",
    CLT: "All Paid Claims",
    CIP: "FFS and Encounter",
    COT: "Medicaid and S-CHIP",
    CRX: "All Paid Claims",
    MCR: "Managed Care Only",
    PRV: "N/A",
    TPL: "N/A",
    FTX: "All Paid Claims",
  };

  const errant_count = measure.errant_count || 0;
  const file_type = measure.file_type || "ELG";
  const rule_name = measure.rule_name || "";

  // Generate sample errant records only for failed/flagged measures with errant records
  const sample_errant_records = (status === "Failed" || status === "Flagged") && errant_count > 0
    ? generateSampleErrantRecords(measure.id || "", rule_name, file_type, errant_count, 25)
    : [];

  return {
    ...measure,
    status,
    status_detail: status === "Failed" ? "Out of Range" : status === "Flagged" ? "Near Threshold" : "In Range",
    denominator,
    change_from_last_period,
    claim_category: claimCategoryMap[file_type] || "N/A",
    tpi_indicator,
    history: historyData.values,
    history_status: historyData.statuses,
    history_labels: HISTORY_LABELS,
    sample_errant_records,
    total_errant_records: errant_count,
  } as MeasureData;
}

// Helper function to generate all measures
export function generateAllMeasures(denominator: number = 3136498): MeasureData[] {
  const allMeasures: MeasureData[] = [];

  // Add detailed failed measures (54 defined)
  failedMeasures.forEach(m => {
    allMeasures.push(enrichMeasure({ ...m, denominator }, "Failed", denominator));
  });

  // Generate additional failed measures to reach 80 total
  const additionalFailed = 80 - failedMeasures.length;
  const failedPriorities: ("Critical" | "High" | "Medium" | "Low")[] = ["Low", "Low", "Medium", "Medium", "Low"];
  for (let i = 0; i < additionalFailed; i++) {
    const fileType = FILE_TYPES[i % FILE_TYPES.length];
    const fields = FIELD_NAMES[fileType as keyof typeof FIELD_NAMES];
    const field = fields[i % fields.length];
    const templates = MEASURE_TEMPLATES[fileType as keyof typeof MEASURE_TEMPLATES];
    const template = templates[i % templates.length];
    const threshold_max = 1 + Math.random() * 4;
    const measure_value = threshold_max * (1.1 + Math.random() * 0.5);
    const errant_count = Math.floor(denominator * (measure_value / 100) * (0.5 + Math.random()));

    allMeasures.push(enrichMeasure({
      id: `mrf_gen_${i}`,
      rule_code: `${fileType}-${Math.floor(10 + Math.random() * 89)}-${String(i + 1).padStart(3, '0')}-1`,
      rule_name: template.replace('{field}', field),
      description: `${fileType} records with ${template.replace('{field}', field.toLowerCase())} issues`,
      file_type: fileType,
      priority: failedPriorities[i % failedPriorities.length],
      oba_category: OBA_CATEGORIES[i % OBA_CATEGORIES.length],
      measure_value: Number(measure_value.toFixed(2)),
      threshold_min: 0,
      threshold_max: Number(threshold_max.toFixed(2)),
      errant_count,
    }, "Failed", denominator));
  }

  // Add detailed flagged measures (12 defined)
  flaggedMeasures.forEach(m => {
    allMeasures.push(enrichMeasure({ ...m, denominator }, "Flagged", denominator));
  });

  // Generate additional flagged measures to reach 71 total
  const additionalFlagged = 71 - flaggedMeasures.length;
  for (let i = 0; i < additionalFlagged; i++) {
    const fileType = FILE_TYPES[i % FILE_TYPES.length];
    const fields = FIELD_NAMES[fileType as keyof typeof FIELD_NAMES];
    const field = fields[(i + 3) % fields.length];
    const templates = MEASURE_TEMPLATES[fileType as keyof typeof MEASURE_TEMPLATES];
    const template = templates[(i + 2) % templates.length];
    const threshold_max = 1 + Math.random() * 5;
    const measure_value = threshold_max * (0.92 + Math.random() * 0.08);
    const errant_count = Math.floor(denominator * (measure_value / 100) * (0.3 + Math.random() * 0.4));

    const priorities: ("Critical" | "High" | "Medium" | "Low")[] = ["Medium", "Low", "Medium", "High", "Low"];
    allMeasures.push(enrichMeasure({
      id: `mrfl_gen_${i}`,
      rule_code: `${fileType}-${Math.floor(10 + Math.random() * 89)}-${String(100 + i).padStart(3, '0')}-1`,
      rule_name: template.replace('{field}', field),
      description: `${fileType} records with ${template.replace('{field}', field.toLowerCase())} near threshold`,
      file_type: fileType,
      priority: priorities[i % priorities.length],
      oba_category: OBA_CATEGORIES[(i + 2) % OBA_CATEGORIES.length],
      measure_value: Number(measure_value.toFixed(2)),
      threshold_min: 0,
      threshold_max: Number(threshold_max.toFixed(2)),
      errant_count,
    }, "Flagged", denominator));
  }

  // Add detailed passed measures (20 defined)
  passedMeasures.forEach(m => {
    allMeasures.push(enrichMeasure({ ...m, denominator }, "Passed", denominator));
  });

  // Generate additional passed measures to reach 1841 total
  const additionalPassed = 1841 - passedMeasures.length;
  for (let i = 0; i < additionalPassed; i++) {
    const fileType = FILE_TYPES[i % FILE_TYPES.length];
    const fields = FIELD_NAMES[fileType as keyof typeof FIELD_NAMES];
    const field = fields[(i + 5) % fields.length];
    const templates = MEASURE_TEMPLATES[fileType as keyof typeof MEASURE_TEMPLATES];
    const template = templates[(i + 1) % templates.length];
    const threshold_max = 0.5 + Math.random() * 10;
    const measure_value = threshold_max * Math.random() * 0.7;
    const errant_count = Math.floor(denominator * (measure_value / 100) * Math.random() * 0.5);

    const priorities: ("Critical" | "High" | "Medium" | "Low")[] = ["Low", "Medium", "Low", "High", "Medium", "Low", "Critical", "Low"];
    allMeasures.push(enrichMeasure({
      id: `mrp_gen_${i}`,
      rule_code: `${fileType}-${Math.floor(1 + Math.random() * 99)}-${String(200 + (i % 800)).padStart(3, '0')}-${1 + (i % 9)}`,
      rule_name: template.replace('{field}', field),
      description: `${fileType} records ${template.replace('{field}', field.toLowerCase())} validation`,
      file_type: fileType,
      priority: priorities[i % priorities.length],
      oba_category: OBA_CATEGORIES[i % OBA_CATEGORIES.length],
      measure_value: Number(measure_value.toFixed(2)),
      threshold_min: 0,
      threshold_max: Number(threshold_max.toFixed(2)),
      errant_count,
    }, "Passed", denominator));
  }

  return allMeasures;
}

// Summary stats
export const measuresSummary = {
  total: 1992,
  passed: 1841,
  flagged: 71,
  failed: 80,
  failedBySeverity: {
    critical: 4,
    high: 13,
    medium: 27,
    low: 36,
  },
};
