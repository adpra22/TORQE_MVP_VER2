/**
 * NC T-MSIS Mock Submissions Index
 *
 * Exports all mock submission data for North Carolina T-MSIS submissions
 * covering June 2025 through November 2025.
 *
 * Note: September 2025 has two versions:
 * - v1: Failed submission (85.5% quality score, below 90% threshold)
 * - v2: Passed resubmission (90.5% quality score)
 */

// Export types
export * from "./types";

// Export generator utilities
export { generateSubmission, generateMeasures, generateFiles, KEY_MEASURES } from "./generator";

// Export individual submissions
export { submissionJun2025, jun2025Summary } from "./submission-jun-2025";
export { submissionJul2025, jul2025Summary } from "./submission-jul-2025";
export { submissionAug2025, aug2025Summary } from "./submission-aug-2025";
export { submissionSep2025V1, sep2025V1Summary } from "./submission-sep-2025-v1";
export { submissionSep2025V2, sep2025V2Summary } from "./submission-sep-2025-v2";
export { submissionOct2025, oct2025Summary } from "./submission-oct-2025";
export { submissionNov2025, nov2025Summary } from "./submission-nov-2025";

// Import for aggregated exports
import { submissionJun2025, jun2025Summary } from "./submission-jun-2025";
import { submissionJul2025, jul2025Summary } from "./submission-jul-2025";
import { submissionAug2025, aug2025Summary } from "./submission-aug-2025";
import { submissionSep2025V1, sep2025V1Summary } from "./submission-sep-2025-v1";
import { submissionSep2025V2, sep2025V2Summary } from "./submission-sep-2025-v2";
import { submissionOct2025, oct2025Summary } from "./submission-oct-2025";
import { submissionNov2025, nov2025Summary } from "./submission-nov-2025";
import { SubmissionData, NC_TREND_DATA } from "./types";

/**
 * All NC submissions in chronological order (oldest first)
 * Note: Only includes the passing version for September (v2)
 */
export const allSubmissions: SubmissionData[] = [
  submissionJun2025,
  submissionJul2025,
  submissionAug2025,
  submissionSep2025V2, // Using v2 (passed) as the official September submission
  submissionOct2025,
  submissionNov2025,
];

/**
 * All NC submissions including failed attempts
 * Useful for showing complete submission history with failures
 */
export const allSubmissionsWithFailures: SubmissionData[] = [
  submissionJun2025,
  submissionJul2025,
  submissionAug2025,
  submissionSep2025V1, // Failed
  submissionSep2025V2, // Passed (resubmission)
  submissionOct2025,
  submissionNov2025,
];

/**
 * Quick access to all submission summaries
 */
export const submissionSummaries = [
  jun2025Summary,
  jul2025Summary,
  aug2025Summary,
  sep2025V1Summary,
  sep2025V2Summary,
  oct2025Summary,
  nov2025Summary,
];

/**
 * Get submission by ticket number
 */
export function getSubmissionByTicket(ticketNumber: string): SubmissionData | undefined {
  return allSubmissionsWithFailures.find(s => s.ticket_number === ticketNumber);
}

/**
 * Get submission by period (returns latest version for that period)
 */
export function getSubmissionByPeriod(period: string): SubmissionData | undefined {
  const matches = allSubmissionsWithFailures
    .filter(s => s.reporting_period === period)
    .sort((a, b) => b.sequence_number - a.sequence_number);
  return matches[0];
}

/**
 * Get all versions for a given period (useful for September with v1 and v2)
 */
export function getSubmissionVersions(period: string): SubmissionData[] {
  return allSubmissionsWithFailures
    .filter(s => s.reporting_period === period)
    .sort((a, b) => a.sequence_number - b.sequence_number);
}

/**
 * Get trend data for charts
 */
export const trendData = NC_TREND_DATA;

/**
 * Current/latest submission (November 2025)
 */
export const currentSubmission = submissionNov2025;

/**
 * Submission history for dropdown/list views
 * Shows period display name, ticket number, and status
 */
export const submissionHistory = [
  { period: "202511", display: "November 2025", ticket: "P-NC-202511-01", status: "Completed", qualityScore: 92.4, isCurrent: true },
  { period: "202510", display: "October 2025", ticket: "P-NC-202510-01", status: "Completed", qualityScore: 91.2 },
  { period: "202509", display: "September 2025 (v2)", ticket: "P-NC-202509-02", status: "Completed", qualityScore: 90.5, isResubmission: true },
  { period: "202509", display: "September 2025 (v1)", ticket: "P-NC-202509-01", status: "Failed", qualityScore: 85.5 },
  { period: "202508", display: "August 2025", ticket: "P-NC-202508-01", status: "Completed", qualityScore: 89.8 },
  { period: "202507", display: "July 2025", ticket: "P-NC-202507-01", status: "Completed", qualityScore: 89.1 },
  { period: "202506", display: "June 2025", ticket: "P-NC-202506-01", status: "Completed", qualityScore: 88.2 },
];

export default currentSubmission;
