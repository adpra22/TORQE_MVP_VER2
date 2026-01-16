/**
 * NC T-MSIS Submission - September 2025 Version 2 (PASSED)
 * Period: 202509
 * Quality Score: 90.5%
 * Status: Completed - Resubmission after v1 failure
 *
 * This is the corrected resubmission that passed validation.
 * Fixes applied:
 * - Corrected SSN validation issues in ELG file
 * - Fixed diagnosis code mapping in CIP file
 * - Updated provider NPI data in PRV file
 *
 * Previous failed submission: submission-sep-2025-v1.ts
 */

import { SubmissionData, NC_TREND_DATA } from "./types";
import { generateSubmission } from "./generator";

const PERIOD = "202509";
const TREND = NC_TREND_DATA[3]; // September 2025

// Generate the PASSED resubmission data
export const submissionSep2025V2: SubmissionData = generateSubmission(PERIOD, 2, TREND, false);

// Override specific fields for resubmission
submissionSep2025V2.id = "sub-nc-202509-02";
submissionSep2025V2.ticket_number = "P-NC-202509-02";
submissionSep2025V2.sequence_number = 2;
submissionSep2025V2.notes = "Resubmission after v1 failure. Data quality issues corrected: SSN validation, diagnosis code mapping, and provider NPI updates.";

// Adjust submission timestamps (submitted 3 days after v1 failure)
const v2SubmitDate = new Date(2025, 8, 18, 16, 45, 0); // Sep 18, 2025
submissionSep2025V2.submitted_at = v2SubmitDate.toISOString();

// Export summary for quick access
export const sep2025V2Summary = {
  id: submissionSep2025V2.id,
  ticketNumber: submissionSep2025V2.ticket_number,
  period: PERIOD,
  periodDisplay: "September 2025",
  version: 2,
  qualityScore: TREND.qualityScore,
  status: "Completed" as const,
  totalRecords: TREND.totalRecords,
  passedMeasures: TREND.passedMeasures,
  failedMeasures: TREND.failedMeasures,
  flaggedMeasures: TREND.flaggedMeasures,
  isResubmission: true,
  previousVersion: "P-NC-202509-01",
};

export default submissionSep2025V2;
