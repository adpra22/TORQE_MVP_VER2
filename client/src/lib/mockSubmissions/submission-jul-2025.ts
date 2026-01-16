/**
 * NC T-MSIS Submission - July 2025
 * Period: 202507
 * Quality Score: 89.1%
 * Status: Completed
 */

import { SubmissionData, NC_TREND_DATA } from "./types";
import { generateSubmission } from "./generator";

const PERIOD = "202507";
const TREND = NC_TREND_DATA[1]; // July 2025

// Generate the complete submission data
export const submissionJul2025: SubmissionData = generateSubmission(PERIOD, 1, TREND, false);

// Export summary for quick access
export const jul2025Summary = {
  id: submissionJul2025.id,
  ticketNumber: submissionJul2025.ticket_number,
  period: PERIOD,
  periodDisplay: "July 2025",
  qualityScore: TREND.qualityScore,
  status: "Completed" as const,
  totalRecords: TREND.totalRecords,
  passedMeasures: TREND.passedMeasures,
  failedMeasures: TREND.failedMeasures,
  flaggedMeasures: TREND.flaggedMeasures,
};

export default submissionJul2025;
