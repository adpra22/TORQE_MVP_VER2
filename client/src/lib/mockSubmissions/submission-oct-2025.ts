/**
 * NC T-MSIS Submission - October 2025
 * Period: 202510
 * Quality Score: 91.2%
 * Status: Completed
 */

import { SubmissionData, NC_TREND_DATA } from "./types";
import { generateSubmission } from "./generator";

const PERIOD = "202510";
const TREND = NC_TREND_DATA[4]; // October 2025

// Generate the complete submission data
export const submissionOct2025: SubmissionData = generateSubmission(PERIOD, 1, TREND, false);

// Export summary for quick access
export const oct2025Summary = {
  id: submissionOct2025.id,
  ticketNumber: submissionOct2025.ticket_number,
  period: PERIOD,
  periodDisplay: "October 2025",
  qualityScore: TREND.qualityScore,
  status: "Completed" as const,
  totalRecords: TREND.totalRecords,
  passedMeasures: TREND.passedMeasures,
  failedMeasures: TREND.failedMeasures,
  flaggedMeasures: TREND.flaggedMeasures,
};

export default submissionOct2025;
