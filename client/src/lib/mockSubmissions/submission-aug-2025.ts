/**
 * NC T-MSIS Submission - August 2025
 * Period: 202508
 * Quality Score: 89.8%
 * Status: Completed
 */

import { SubmissionData, NC_TREND_DATA } from "./types";
import { generateSubmission } from "./generator";

const PERIOD = "202508";
const TREND = NC_TREND_DATA[2]; // August 2025

// Generate the complete submission data
export const submissionAug2025: SubmissionData = generateSubmission(PERIOD, 1, TREND, false);

// Export summary for quick access
export const aug2025Summary = {
  id: submissionAug2025.id,
  ticketNumber: submissionAug2025.ticket_number,
  period: PERIOD,
  periodDisplay: "August 2025",
  qualityScore: TREND.qualityScore,
  status: "Completed" as const,
  totalRecords: TREND.totalRecords,
  passedMeasures: TREND.passedMeasures,
  failedMeasures: TREND.failedMeasures,
  flaggedMeasures: TREND.flaggedMeasures,
};

export default submissionAug2025;
