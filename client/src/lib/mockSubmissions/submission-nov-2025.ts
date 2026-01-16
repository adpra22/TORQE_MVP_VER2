/**
 * NC T-MSIS Submission - November 2025 (Current)
 * Period: 202511
 * Quality Score: 92.4%
 * Status: Completed
 *
 * This is the current/latest submission displayed in the main view.
 */

import { SubmissionData, NC_TREND_DATA } from "./types";
import { generateSubmission } from "./generator";

const PERIOD = "202511";
const TREND = NC_TREND_DATA[5]; // November 2025

// Generate the complete submission data
export const submissionNov2025: SubmissionData = generateSubmission(PERIOD, 1, TREND, false);

// Export summary for quick access
export const nov2025Summary = {
  id: submissionNov2025.id,
  ticketNumber: submissionNov2025.ticket_number,
  period: PERIOD,
  periodDisplay: "November 2025",
  qualityScore: TREND.qualityScore,
  status: "Completed" as const,
  totalRecords: TREND.totalRecords,
  passedMeasures: TREND.passedMeasures,
  failedMeasures: TREND.failedMeasures,
  flaggedMeasures: TREND.flaggedMeasures,
  isCurrent: true,
};

export default submissionNov2025;
