/**
 * NC T-MSIS Submission - September 2025 Version 1 (FAILED)
 * Period: 202509
 * Quality Score: 85.5% (below threshold)
 * Status: Failed - Resubmission required
 *
 * This submission failed validation due to:
 * - Multiple critical measure failures
 * - Quality score below 90% threshold
 * - Data quality issues in ELG and CIP files
 *
 * See submission-sep-2025-v2.ts for the corrected resubmission
 */

import { SubmissionData, NC_TREND_DATA } from "./types";
import { generateSubmission } from "./generator";

const PERIOD = "202509";
const TREND = NC_TREND_DATA[3]; // September 2025

// Generate the FAILED submission data
export const submissionSep2025V1: SubmissionData = generateSubmission(PERIOD, 1, TREND, true);

// Override specific fields for failed submission
submissionSep2025V1.status = "Failed";
submissionSep2025V1.quality_score = 85.5; // Below 90% threshold
submissionSep2025V1.notes = "Submission failed validation. Critical data quality issues detected in Eligibility and Inpatient Claims files. Resubmission required - see v2.";

// Export summary for quick access
export const sep2025V1Summary = {
  id: submissionSep2025V1.id,
  ticketNumber: submissionSep2025V1.ticket_number,
  period: PERIOD,
  periodDisplay: "September 2025",
  version: 1,
  qualityScore: 85.5,
  status: "Failed" as const,
  totalRecords: TREND.totalRecords,
  passedMeasures: submissionSep2025V1.passed_measures,
  failedMeasures: submissionSep2025V1.failed_measures,
  flaggedMeasures: submissionSep2025V1.flagged_measures,
  failureReason: "Quality score 85.5% below required 90% threshold",
};

export default submissionSep2025V1;
