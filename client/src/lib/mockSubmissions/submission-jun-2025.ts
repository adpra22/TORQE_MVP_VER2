/**
 * NC T-MSIS Submission - June 2025
 * Period: 202506
 * Quality Score: 88.2%
 * Status: Completed
 */

import { SubmissionData, NC_TREND_DATA } from "./types";
import { generateSubmission } from "./generator";

const PERIOD = "202506";
const TREND = NC_TREND_DATA[0]; // June 2025

// Generate the complete submission data
export const submissionJun2025: SubmissionData = generateSubmission(PERIOD, 1, TREND, false);

// Export summary for quick access
export const jun2025Summary = {
  id: submissionJun2025.id,
  ticketNumber: submissionJun2025.ticket_number,
  period: PERIOD,
  periodDisplay: "June 2025",
  qualityScore: TREND.qualityScore,
  status: "Completed" as const,
  totalRecords: TREND.totalRecords,
  passedMeasures: TREND.passedMeasures,
  failedMeasures: TREND.failedMeasures,
  flaggedMeasures: TREND.flaggedMeasures,
};

export default submissionJun2025;
