/**
 * API Service for TorQE - Using MSAL Authentication
 */

import { msalInstance, apiScopes } from "./msalInstance";
import { InteractionRequiredAuthError } from "@azure/msal-browser";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Flag to enable demo mode (uses mock data when API unavailable)
const DEMO_MODE = true;

// Get MSAL access token for API calls
async function getAccessToken(): Promise<string | null> {
  const accounts = msalInstance.getAllAccounts();
  if (accounts.length === 0) {
    return null;
  }

  try {
    const response = await msalInstance.acquireTokenSilent({
      scopes: apiScopes.scopes,
      account: accounts[0],
    });
    return response.accessToken;
  } catch (error) {
    if (error instanceof InteractionRequiredAuthError) {
      // Token expired or needs interaction - let auth context handle redirect
      console.warn("Token acquisition requires interaction");
      return null;
    }
    console.error("Failed to acquire token:", error);
    return null;
  }
}

// Generic fetch wrapper with MSAL auth
async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = await getAccessToken();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  return response;
}

// Generic API response handler
async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `HTTP error ${response.status}`);
  }

  return data;
}

// ============================================
// Mock Data for Demo Mode
// ============================================

// NC submissions with full 6-month history (June-November 2025)
// Submissions are typically submitted around the 15th-20th of the following month
// Including September with v1 (failed) and v2 (passed resubmission)
const ncSubmissions = [
  // November 2025 (Current) - submitted in December 2025
  {
    id: "sub-nc-202511-01",
    ticket_number: "P-NC-202511-01",
    state_code: "NC",
    period_display: "November 2025",
    environment: "P",
    status: "completed",
    quality_score: 92.4,
    created_at: "2025-12-15T10:00:00Z",
    submitted_at: "2025-12-15T10:00:00Z",
    submission_type: "Monthly",
    created_by_name: "Pradeep Peddineni",
    files_count: 8,
    actual_file_count: 8,
    expected_file_count: 8,
    measures_total: 1992,
    measures_passed: 1841,
    measures_flagged: 71,
    measures_failed: 80,
    total_records: 3136498,
    tmsis_version: "v4.1",
    notes: "NC Monthly Production Submission - November 2025. Quality score improved to 92.4%.",
    sequence_number: 1,
  },
  // October 2025 - submitted in November 2025
  {
    id: "sub-nc-202510-01",
    ticket_number: "P-NC-202510-01",
    state_code: "NC",
    period_display: "October 2025",
    environment: "P",
    status: "completed",
    quality_score: 91.2,
    created_at: "2025-11-18T10:00:00Z",
    submitted_at: "2025-11-18T10:00:00Z",
    submission_type: "Monthly",
    created_by_name: "Pradeep Peddineni",
    files_count: 8,
    actual_file_count: 8,
    expected_file_count: 8,
    measures_total: 1992,
    measures_passed: 1817,
    measures_flagged: 88,
    measures_failed: 87,
    total_records: 3098234,
    tmsis_version: "v4.1",
    notes: "NC Monthly Production Submission - October 2025.",
    sequence_number: 1,
  },
  // September 2025 v2 (Resubmission - Passed) - resubmitted late October 2025
  {
    id: "sub-nc-202509-02",
    ticket_number: "P-NC-202509-02",
    state_code: "NC",
    period_display: "September 2025",
    environment: "P",
    status: "completed",
    quality_score: 90.5,
    created_at: "2025-10-22T16:45:00Z",
    submitted_at: "2025-10-22T16:45:00Z",
    submission_type: "Monthly",
    created_by_name: "Pradeep Peddineni",
    files_count: 8,
    actual_file_count: 8,
    expected_file_count: 8,
    measures_total: 1992,
    measures_passed: 1803,
    measures_flagged: 92,
    measures_failed: 97,
    total_records: 3067891,
    tmsis_version: "v4.1",
    notes: "Resubmission after v1 failure. Data quality issues corrected: SSN validation, diagnosis code mapping, and provider NPI updates.",
    sequence_number: 2,
  },
  // September 2025 v1 (Failed) - submitted in October 2025
  {
    id: "sub-nc-202509-01",
    ticket_number: "P-NC-202509-01",
    state_code: "NC",
    period_display: "September 2025",
    environment: "P",
    status: "failed",
    quality_score: 85.5,
    created_at: "2025-10-15T10:00:00Z",
    submitted_at: "2025-10-15T10:00:00Z",
    submission_type: "Monthly",
    created_by_name: "Pradeep Peddineni",
    files_count: 8,
    actual_file_count: 8,
    expected_file_count: 8,
    measures_total: 1992,
    measures_passed: 1650,
    measures_flagged: 145,
    measures_failed: 197,
    total_records: 3067891,
    tmsis_version: "v4.1",
    notes: "Submission failed validation. Critical data quality issues detected in Eligibility and Inpatient Claims files. Quality score 85.5% below required 90% threshold.",
    sequence_number: 1,
  },
  // August 2025 - submitted in September 2025
  {
    id: "sub-nc-202508-01",
    ticket_number: "P-NC-202508-01",
    state_code: "NC",
    period_display: "August 2025",
    environment: "P",
    status: "completed",
    quality_score: 89.8,
    created_at: "2025-09-17T10:00:00Z",
    submitted_at: "2025-09-17T10:00:00Z",
    submission_type: "Monthly",
    created_by_name: "Pradeep Peddineni",
    files_count: 8,
    actual_file_count: 8,
    expected_file_count: 8,
    measures_total: 1992,
    measures_passed: 1789,
    measures_flagged: 101,
    measures_failed: 102,
    total_records: 3034567,
    tmsis_version: "v4.1",
    notes: "NC Monthly Production Submission - August 2025.",
    sequence_number: 1,
  },
  // July 2025 - submitted in August 2025
  {
    id: "sub-nc-202507-01",
    ticket_number: "P-NC-202507-01",
    state_code: "NC",
    period_display: "July 2025",
    environment: "P",
    status: "completed",
    quality_score: 89.1,
    created_at: "2025-08-18T10:00:00Z",
    submitted_at: "2025-08-18T10:00:00Z",
    submission_type: "Monthly",
    created_by_name: "Pradeep Peddineni",
    files_count: 8,
    actual_file_count: 8,
    expected_file_count: 8,
    measures_total: 1992,
    measures_passed: 1775,
    measures_flagged: 107,
    measures_failed: 110,
    total_records: 2998765,
    tmsis_version: "v4.1",
    notes: "NC Monthly Production Submission - July 2025.",
    sequence_number: 1,
  },
  // June 2025 - submitted in July 2025
  {
    id: "sub-nc-202506-01",
    ticket_number: "P-NC-202506-01",
    state_code: "NC",
    period_display: "June 2025",
    environment: "P",
    status: "completed",
    quality_score: 88.2,
    created_at: "2025-07-16T10:00:00Z",
    submitted_at: "2025-07-16T10:00:00Z",
    submission_type: "Monthly",
    created_by_name: "Pradeep Peddineni",
    files_count: 8,
    actual_file_count: 8,
    expected_file_count: 8,
    measures_total: 1992,
    measures_passed: 1756,
    measures_flagged: 116,
    measures_failed: 120,
    total_records: 2856432,
    tmsis_version: "v4.1",
    notes: "NC Monthly Production Submission - June 2025.",
    sequence_number: 1,
  },
];

// NC Test submission (copy of September v2 resubmission as test environment)
// Test was run in early October before the failed production submission
const ncTestSubmission = {
  id: "sub-nc-202509-test",
  ticket_number: "T-NC-202509-01",
  state_code: "NC",
  period_display: "September 2025",
  environment: "T",
  status: "completed",
  quality_score: 90.5,
  created_at: "2025-10-10T14:00:00Z",
  submitted_at: "2025-10-10T14:00:00Z",
  submission_type: "Monthly",
  created_by_name: "Pradeep Peddineni",
  files_count: 8,
  actual_file_count: 8,
  expected_file_count: 8,
  measures_total: 1992,
  measures_passed: 1803,
  measures_flagged: 92,
  measures_failed: 97,
  total_records: 3067891,
  tmsis_version: "v4.1",
  notes: "Test submission for September 2025. Used for validation testing before production submission.",
  sequence_number: 1,
};

// Combined mock submissions (NC production + NC test)
const mockSubmissions = [...ncSubmissions, ncTestSubmission];

// Dashboard stats reflecting NC mock submissions
// 7 production (6 completed + 1 failed Sep v1) + 1 test = 8 total
const mockDashboardStats = {
  statusCounts: {
    completed: 7,  // 6 production completed + 1 test completed
    processing: 0, // No active processing
    failed: 1,     // September 2025 v1 failed
    draft: 0,
    submitted: 0,
  },
  environmentCounts: {
    Production: 7,  // 7 NC production submissions
    Test: 1,        // 1 NC test submission
  },
  recentSubmissions: 8,
  averageQualityScore: 90.2, // Average of all completed submissions
  measureSummary: {
    // Based on November 2025 (latest) submission: 1841 passed, 71 flagged, 80 failed
    total: 1992,
    passed: 1841,
    flagged: 71,
    failed: 80,
  },
  submissionsTrend: [
    { month: "Jul", count: 1 },
    { month: "Aug", count: 1 },
    { month: "Sep", count: 2 },  // v1 failed + v2 passed
    { month: "Oct", count: 2 },  // Production + Test
    { month: "Nov", count: 1 },
    { month: "Dec", count: 1 },
  ],
  stateDistribution: [
    { stateCode: "NC", count: 8 },  // All submissions are NC
  ],
};

// Quality trends for NC - Jun 2025 to Nov 2025
// Now includes scores for each OBA category: critical, high, expenditures
const mockQualityTrends = [
  { month: "Jul 2025", avgScore: 88.2, criticalScore: 95.2, highScore: 92.4, expendituresScore: 88.2, submissionCount: 1 },
  { month: "Aug 2025", avgScore: 89.1, criticalScore: 96.1, highScore: 93.2, expendituresScore: 89.1, submissionCount: 1 },
  { month: "Sep 2025", avgScore: 89.8, criticalScore: 96.8, highScore: 94.1, expendituresScore: 89.8, submissionCount: 1 },
  { month: "Oct 2025", avgScore: 90.5, criticalScore: 97.5, highScore: 95.0, expendituresScore: 90.5, submissionCount: 2 },
  { month: "Nov 2025", avgScore: 91.2, criticalScore: 98.2, highScore: 96.1, expendituresScore: 91.2, submissionCount: 1 },
  { month: "Dec 2025", avgScore: 92.4, criticalScore: 99.1, highScore: 97.2, expendituresScore: 92.4, submissionCount: 1 },
];

// Environment breakdown for trends - includes OBA category scores
const mockQualityTrendsByEnv = [
  { month: "Jul 2025", environment: "P", avgScore: 88.2, criticalScore: 95.2, highScore: 92.4, expendituresScore: 88.2, submissionCount: 1 },
  { month: "Aug 2025", environment: "P", avgScore: 89.1, criticalScore: 96.1, highScore: 93.2, expendituresScore: 89.1, submissionCount: 1 },
  { month: "Sep 2025", environment: "P", avgScore: 89.8, criticalScore: 96.8, highScore: 94.1, expendituresScore: 89.8, submissionCount: 1 },
  { month: "Oct 2025", environment: "P", avgScore: 90.5, criticalScore: 97.5, highScore: 95.0, expendituresScore: 90.5, submissionCount: 1 },
  { month: "Oct 2025", environment: "T", avgScore: 90.5, criticalScore: 97.0, highScore: 94.5, expendituresScore: 90.0, submissionCount: 1 },
  { month: "Nov 2025", environment: "P", avgScore: 91.2, criticalScore: 98.2, highScore: 96.1, expendituresScore: 91.2, submissionCount: 1 },
  { month: "Dec 2025", environment: "P", avgScore: 92.4, criticalScore: 99.1, highScore: 97.2, expendituresScore: 92.4, submissionCount: 1 },
];

// Comprehensive trend data for NC submissions (Jun-Nov 2025 data, submitted Jul-Dec 2025)
const mockComprehensiveTrends = [
  {
    month: "Jul 2025",
    period: "June 2025",
    qualityScore: 88.2,
    totalRecords: 2856432,
    totalErrors: 236,
    criticalErrors: 12,
    highErrors: 48,
    mediumErrors: 98,
    lowErrors: 78,
    processingTimeHours: 4.2,
    passedMeasures: 1756,
    flaggedMeasures: 116,
    failedMeasures: 120,
    environment: "P",
  },
  {
    month: "Aug 2025",
    period: "July 2025",
    qualityScore: 89.1,
    totalRecords: 2998765,
    totalErrors: 217,
    criticalErrors: 10,
    highErrors: 42,
    mediumErrors: 92,
    lowErrors: 73,
    processingTimeHours: 4.5,
    passedMeasures: 1775,
    flaggedMeasures: 107,
    failedMeasures: 110,
    environment: "P",
  },
  {
    month: "Sep 2025",
    period: "August 2025",
    qualityScore: 89.8,
    totalRecords: 3034567,
    totalErrors: 203,
    criticalErrors: 8,
    highErrors: 38,
    mediumErrors: 88,
    lowErrors: 69,
    processingTimeHours: 4.8,
    passedMeasures: 1789,
    flaggedMeasures: 101,
    failedMeasures: 102,
    environment: "P",
  },
  {
    month: "Oct 2025",
    period: "September 2025",
    qualityScore: 90.5,
    totalRecords: 3067891,
    totalErrors: 189,
    criticalErrors: 6,
    highErrors: 34,
    mediumErrors: 82,
    lowErrors: 67,
    processingTimeHours: 5.1,
    passedMeasures: 1803,
    flaggedMeasures: 92,
    failedMeasures: 97,
    environment: "P",
  },
  {
    month: "Oct 2025",
    period: "September 2025 (Test)",
    qualityScore: 90.5,
    totalRecords: 3067891,
    totalErrors: 189,
    criticalErrors: 6,
    highErrors: 34,
    mediumErrors: 82,
    lowErrors: 67,
    processingTimeHours: 3.2,
    passedMeasures: 1803,
    flaggedMeasures: 92,
    failedMeasures: 97,
    environment: "T",
  },
  {
    month: "Nov 2025",
    period: "October 2025",
    qualityScore: 91.2,
    totalRecords: 3098234,
    totalErrors: 175,
    criticalErrors: 5,
    highErrors: 30,
    mediumErrors: 78,
    lowErrors: 62,
    processingTimeHours: 5.3,
    passedMeasures: 1817,
    flaggedMeasures: 88,
    failedMeasures: 87,
    environment: "P",
  },
  {
    month: "Dec 2025",
    period: "November 2025",
    qualityScore: 92.4,
    totalRecords: 3136498,
    totalErrors: 151,
    criticalErrors: 4,
    highErrors: 26,
    mediumErrors: 68,
    lowErrors: 53,
    processingTimeHours: 5.6,
    passedMeasures: 1841,
    flaggedMeasures: 71,
    failedMeasures: 80,
    environment: "P",
  },
];

// Trend data by OBA Category
const mockTrendsByObaCategory = {
  "Beneficiary Demographics": [
    { month: "Jul 2025", errors: 45, passRate: 92.1 },
    { month: "Aug 2025", errors: 42, passRate: 92.8 },
    { month: "Sep 2025", errors: 38, passRate: 93.5 },
    { month: "Oct 2025", errors: 35, passRate: 94.0 },
    { month: "Nov 2025", errors: 32, passRate: 94.6 },
    { month: "Dec 2025", errors: 28, passRate: 95.2 },
  ],
  "Beneficiary Eligibility": [
    { month: "Jul 2025", errors: 52, passRate: 89.5 },
    { month: "Aug 2025", errors: 48, passRate: 90.2 },
    { month: "Sep 2025", errors: 44, passRate: 90.8 },
    { month: "Oct 2025", errors: 40, passRate: 91.5 },
    { month: "Nov 2025", errors: 36, passRate: 92.1 },
    { month: "Dec 2025", errors: 32, passRate: 92.8 },
  ],
  "Utilization": [
    { month: "Jul 2025", errors: 68, passRate: 85.2 },
    { month: "Aug 2025", errors: 62, passRate: 86.1 },
    { month: "Sep 2025", errors: 58, passRate: 87.0 },
    { month: "Oct 2025", errors: 52, passRate: 88.2 },
    { month: "Nov 2025", errors: 48, passRate: 89.0 },
    { month: "Dec 2025", errors: 42, passRate: 90.1 },
  ],
  "Provider Information": [
    { month: "Jul 2025", errors: 38, passRate: 91.0 },
    { month: "Aug 2025", errors: 35, passRate: 91.8 },
    { month: "Sep 2025", errors: 32, passRate: 92.5 },
    { month: "Oct 2025", errors: 30, passRate: 93.0 },
    { month: "Nov 2025", errors: 28, passRate: 93.5 },
    { month: "Dec 2025", errors: 25, passRate: 94.2 },
  ],
  "File Integrity": [
    { month: "Jul 2025", errors: 18, passRate: 96.5 },
    { month: "Aug 2025", errors: 16, passRate: 97.0 },
    { month: "Sep 2025", errors: 14, passRate: 97.4 },
    { month: "Oct 2025", errors: 12, passRate: 97.8 },
    { month: "Nov 2025", errors: 10, passRate: 98.1 },
    { month: "Dec 2025", errors: 8, passRate: 98.5 },
  ],
  "Expenditures": [
    { month: "Jul 2025", errors: 15, passRate: 94.2 },
    { month: "Aug 2025", errors: 14, passRate: 94.6 },
    { month: "Sep 2025", errors: 13, passRate: 95.0 },
    { month: "Oct 2025", errors: 12, passRate: 95.3 },
    { month: "Nov 2025", errors: 11, passRate: 95.7 },
    { month: "Dec 2025", errors: 10, passRate: 96.0 },
  ],
};

// Trend data by File Type
const mockTrendsByFileType = {
  "ELG": [
    { month: "Jul 2025", quality: 87.5, errors: 62 },
    { month: "Aug 2025", quality: 88.2, errors: 58 },
    { month: "Sep 2025", quality: 89.0, errors: 52 },
    { month: "Oct 2025", quality: 89.8, errors: 48 },
    { month: "Nov 2025", quality: 90.5, errors: 44 },
    { month: "Dec 2025", quality: 91.2, errors: 40 },
  ],
  "CIP": [
    { month: "Jul 2025", quality: 86.8, errors: 48 },
    { month: "Aug 2025", quality: 87.5, errors: 45 },
    { month: "Sep 2025", quality: 88.2, errors: 42 },
    { month: "Oct 2025", quality: 89.0, errors: 38 },
    { month: "Nov 2025", quality: 89.8, errors: 35 },
    { month: "Dec 2025", quality: 90.5, errors: 32 },
  ],
  "CLT": [
    { month: "Jul 2025", quality: 88.2, errors: 35 },
    { month: "Aug 2025", quality: 89.0, errors: 32 },
    { month: "Sep 2025", quality: 89.8, errors: 30 },
    { month: "Oct 2025", quality: 90.5, errors: 28 },
    { month: "Nov 2025", quality: 91.2, errors: 25 },
    { month: "Dec 2025", quality: 92.0, errors: 22 },
  ],
  "COT": [
    { month: "Jul 2025", quality: 89.5, errors: 28 },
    { month: "Aug 2025", quality: 90.2, errors: 26 },
    { month: "Sep 2025", quality: 90.8, errors: 24 },
    { month: "Oct 2025", quality: 91.5, errors: 22 },
    { month: "Nov 2025", quality: 92.0, errors: 20 },
    { month: "Dec 2025", quality: 92.8, errors: 18 },
  ],
  "CRX": [
    { month: "Jul 2025", quality: 90.2, errors: 22 },
    { month: "Aug 2025", quality: 90.8, errors: 20 },
    { month: "Sep 2025", quality: 91.5, errors: 18 },
    { month: "Oct 2025", quality: 92.0, errors: 16 },
    { month: "Nov 2025", quality: 92.8, errors: 14 },
    { month: "Dec 2025", quality: 93.5, errors: 12 },
  ],
  "MCR": [
    { month: "Jul 2025", quality: 91.0, errors: 18 },
    { month: "Aug 2025", quality: 91.5, errors: 16 },
    { month: "Sep 2025", quality: 92.2, errors: 15 },
    { month: "Oct 2025", quality: 92.8, errors: 14 },
    { month: "Nov 2025", quality: 93.5, errors: 12 },
    { month: "Dec 2025", quality: 94.2, errors: 10 },
  ],
  "PRV": [
    { month: "Jul 2025", quality: 88.5, errors: 15 },
    { month: "Aug 2025", quality: 89.2, errors: 14 },
    { month: "Sep 2025", quality: 90.0, errors: 12 },
    { month: "Oct 2025", quality: 90.8, errors: 11 },
    { month: "Nov 2025", quality: 91.5, errors: 10 },
    { month: "Dec 2025", quality: 92.2, errors: 9 },
  ],
  "TPL": [
    { month: "Jul 2025", quality: 92.5, errors: 8 },
    { month: "Aug 2025", quality: 93.0, errors: 6 },
    { month: "Sep 2025", quality: 93.5, errors: 6 },
    { month: "Oct 2025", quality: 94.0, errors: 5 },
    { month: "Nov 2025", quality: 94.5, errors: 5 },
    { month: "Dec 2025", quality: 95.0, errors: 4 },
  ],
};

// Top rules trend data
const mockTopRulesTrend = [
  {
    ruleId: "EL-1-001-1",
    ruleName: "SSN Validation",
    trend: [
      { month: "Jul 2025", failures: 45 },
      { month: "Aug 2025", failures: 42 },
      { month: "Sep 2025", failures: 38 },
      { month: "Oct 2025", failures: 35 },
      { month: "Nov 2025", failures: 30 },
      { month: "Dec 2025", failures: 28 },
    ],
  },
  {
    ruleId: "CIP-3-012-2",
    ruleName: "Diagnosis Code Validity",
    trend: [
      { month: "Jul 2025", failures: 38 },
      { month: "Aug 2025", failures: 35 },
      { month: "Sep 2025", failures: 32 },
      { month: "Oct 2025", failures: 28 },
      { month: "Nov 2025", failures: 25 },
      { month: "Dec 2025", failures: 22 },
    ],
  },
  {
    ruleId: "PRV-2-005-1",
    ruleName: "NPI Format Check",
    trend: [
      { month: "Jul 2025", failures: 32 },
      { month: "Aug 2025", failures: 28 },
      { month: "Sep 2025", failures: 25 },
      { month: "Oct 2025", failures: 22 },
      { month: "Nov 2025", failures: 18 },
      { month: "Dec 2025", failures: 15 },
    ],
  },
  {
    ruleId: "CLT-4-008-1",
    ruleName: "Service Date Range",
    trend: [
      { month: "Jul 2025", failures: 28 },
      { month: "Aug 2025", failures: 25 },
      { month: "Sep 2025", failures: 22 },
      { month: "Oct 2025", failures: 20 },
      { month: "Nov 2025", failures: 18 },
      { month: "Dec 2025", failures: 16 },
    ],
  },
  {
    ruleId: "EL-5-002-3",
    ruleName: "Enrollment Continuity",
    trend: [
      { month: "Jul 2025", failures: 25 },
      { month: "Aug 2025", failures: 22 },
      { month: "Sep 2025", failures: 20 },
      { month: "Oct 2025", failures: 18 },
      { month: "Nov 2025", failures: 15 },
      { month: "Dec 2025", failures: 12 },
    ],
  },
];

// ============================================
// Auth API (MSAL handles this now)
// ============================================

export interface LoginResponse {
  success: boolean;
  data: {
    token: string;
    user: {
      id: string;
      email: string;
      full_name: string;
      role_name: string;
      is_super_user: boolean;
    };
  };
}

// No longer needed with MSAL - kept for compatibility
export function setAuthToken(_token: string | null) {
  // No-op: MSAL handles tokens
}

export function getAuthToken(): string | null {
  // Return null - MSAL handles tokens
  return null;
}

export async function login(_email: string, _password: string): Promise<LoginResponse> {
  // MSAL handles login - this should not be called
  throw new Error("Use MSAL login instead");
}

export async function logout(): Promise<void> {
  // MSAL handles logout via AuthContext
}

export async function getCurrentUser() {
  // User info comes from MSAL/MS Graph
  return { success: true, data: null };
}

export async function getNavigation() {
  // Return mock navigation for demo
  return {
    success: true,
    data: [
      { code: "dashboard", label: "Dashboard", path: "/" },
      { code: "submissions", label: "Submissions", path: "/submissions" },
      { code: "analytics", label: "Analytics", path: "/analytics" },
      { code: "admin", label: "Admin", path: "/admin" },
    ],
  };
}

export async function getPagePermissions(_pageCode: string) {
  return { success: true, data: { canView: true, canEdit: true, canDelete: true } };
}

// ============================================
// Submissions API
// ============================================

export interface SubmissionsListParams {
  page?: number;
  pageSize?: number;
  status?: string;
  environment?: string;
  state?: string;
  search?: string;
}

export async function getSubmissions(params: SubmissionsListParams = {}) {
  if (DEMO_MODE) {
    // Filter mock data based on params
    let filtered = [...mockSubmissions];

    if (params.environment && params.environment !== 'All') {
      // Handle both "P"/"T" codes and "Production"/"Test" strings
      const envCode = params.environment === 'Production' ? 'P' :
                      params.environment === 'Test' ? 'T' :
                      params.environment; // Already "P" or "T"
      filtered = filtered.filter(s => s.environment === envCode);
    }

    if (params.status) {
      filtered = filtered.filter(s => s.status === params.status);
    }

    if (params.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(s =>
        s.ticket_number.toLowerCase().includes(search) ||
        s.state_code.toLowerCase().includes(search) ||
        s.period_display.toLowerCase().includes(search)
      );
    }

    const pageSize = params.pageSize || 10;
    const page = params.page || 1;
    const startIdx = (page - 1) * pageSize;
    const paged = filtered.slice(startIdx, startIdx + pageSize);

    return {
      success: true,
      data: {
        data: paged,
        pagination: {
          total: filtered.length,
          page,
          pageSize,
          totalPages: Math.ceil(filtered.length / pageSize),
        },
      },
    };
  }

  try {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) searchParams.set(key, String(value));
    });

    const response = await fetchWithAuth(`/submissions?${searchParams}`);
    return handleResponse(response);
  } catch {
    // Fallback to mock data
    return getSubmissions(params);
  }
}

export async function getSubmission(id: string) {
  if (DEMO_MODE) {
    // Find by ticket number or id
    const sub = mockSubmissions.find(s => s.ticket_number === id || s.id === id);
    if (sub) {
      // Generate files with error counts based on the submission
      let files: Array<{
        id: string;
        file_type_code: string;
        file_type_name: string;
        file_type_full_name: string;
        original_filename: string;
        tmsis_filename: string;
        file_size: number;
        record_count: number;
        status: string;
        errors_critical: number;
        errors_high: number;
        errors_medium: number;
        errors_low: number;
        uploaded_at: string;
      }> = [];

      // NC submission files with realistic record counts
      // NC has ~3.1M Medicaid enrollees (2.45M traditional + 687K expansion)
      const isNCSubmission = sub.state_code === "NC" && (sub.ticket_number.startsWith("P-NC-") || sub.ticket_number.startsWith("T-NC-"));
      if (isNCSubmission) {
        // Extract period from ticket number (e.g., "P-NC-202511-01" -> "202511" or "T-NC-202509-01" -> "202509")
        const periodMatch = sub.ticket_number.match(/[PT]-NC-(\d{6})-/);
        const period = periodMatch ? periodMatch[1] : "202511";
        const seq = sub.sequence_number || 1;
        const envPrefix = sub.ticket_number.startsWith("T-") ? "T" : "P";

        // Generate files for any NC submission
        const baseRecords = sub.total_records || 3000000;
        const errorMultiplier = sub.status === "failed" ? 2.5 : 1;

        files = [
          { id: "f1", file_type_code: "ELG", file_type_name: "Eligibility", file_type_full_name: "Eligibility Demographics", original_filename: `${envPrefix}_NC_CE_${period}_0${seq}.txt`, tmsis_filename: `${envPrefix}_NC_CE_${period}_0${seq}.txt`, file_size: 2456789012, record_count: baseRecords, status: sub.status === "failed" ? "failed" : "completed", errors_critical: Math.round(2 * errorMultiplier), errors_high: Math.round(5 * errorMultiplier), errors_medium: Math.round(12 * errorMultiplier), errors_low: Math.round(18 * errorMultiplier), uploaded_at: sub.created_at },
          { id: "f2", file_type_code: "CLT", file_type_name: "Claims LT Care", file_type_full_name: "Claims Long-Term Care", original_filename: `${envPrefix}_NC_CL_${period}_0${seq}.txt`, tmsis_filename: `${envPrefix}_NC_CL_${period}_0${seq}.txt`, file_size: 1234567890, record_count: Math.round(baseRecords * 0.27), status: "completed", errors_critical: 0, errors_high: Math.round(3 * errorMultiplier), errors_medium: Math.round(8 * errorMultiplier), errors_low: 15, uploaded_at: sub.created_at },
          { id: "f3", file_type_code: "CIP", file_type_name: "Claims Inpatient", file_type_full_name: "Claims Inpatient Hospital", original_filename: `${envPrefix}_NC_CI_${period}_0${seq}.txt`, tmsis_filename: `${envPrefix}_NC_CI_${period}_0${seq}.txt`, file_size: 567890123, record_count: Math.round(baseRecords * 0.13), status: sub.status === "failed" ? "failed" : "completed", errors_critical: Math.round(1 * errorMultiplier), errors_high: Math.round(2 * errorMultiplier), errors_medium: Math.round(6 * errorMultiplier), errors_low: 9, uploaded_at: sub.created_at },
          { id: "f4", file_type_code: "COT", file_type_name: "Claims Outpatient", file_type_full_name: "Claims Outpatient/Other", original_filename: `${envPrefix}_NC_CO_${period}_0${seq}.txt`, tmsis_filename: `${envPrefix}_NC_CO_${period}_0${seq}.txt`, file_size: 4567890123, record_count: Math.round(baseRecords * 2.85), status: "completed", errors_critical: Math.round(1 * errorMultiplier), errors_high: Math.round(3 * errorMultiplier), errors_medium: 5, errors_low: 12, uploaded_at: sub.created_at },
          { id: "f5", file_type_code: "CRX", file_type_name: "Claims Pharmacy", file_type_full_name: "Claims Pharmacy/Drug", original_filename: `${envPrefix}_NC_CR_${period}_0${seq}.txt`, tmsis_filename: `${envPrefix}_NC_CR_${period}_0${seq}.txt`, file_size: 2345678901, record_count: Math.round(baseRecords * 1.36), status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 3, errors_low: 8, uploaded_at: sub.created_at },
          { id: "f6", file_type_code: "MCR", file_type_name: "Managed Care", file_type_full_name: "Managed Care Plan Info", original_filename: `${envPrefix}_NC_CM_${period}_0${seq}.txt`, tmsis_filename: `${envPrefix}_NC_CM_${period}_0${seq}.txt`, file_size: 456789012, record_count: Math.round(baseRecords * 0.92), status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 2, errors_low: 4, uploaded_at: sub.created_at },
          { id: "f7", file_type_code: "PRV", file_type_name: "Provider", file_type_full_name: "Provider Attributes", original_filename: `${envPrefix}_NC_CP_${period}_0${seq}.txt`, tmsis_filename: `${envPrefix}_NC_CP_${period}_0${seq}.txt`, file_size: 345678901, record_count: Math.round(baseRecords * 0.06), status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 4, errors_low: 6, uploaded_at: sub.created_at },
          { id: "f8", file_type_code: "TPL", file_type_name: "Third Party", file_type_full_name: "Third Party Liability", original_filename: `${envPrefix}_NC_CT_${period}_0${seq}.txt`, tmsis_filename: `${envPrefix}_NC_CT_${period}_0${seq}.txt`, file_size: 234567890, record_count: Math.round(baseRecords * 0.23), status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 1, errors_low: 3, uploaded_at: sub.created_at },
        ];
      } else if (sub.status !== "draft") {
        // Generic files for other submissions
        files = [
          { id: "f1", file_type_code: "ELG", file_type_name: "Eligibility", file_type_full_name: "Eligibility Demographics", original_filename: `P_${sub.state_code}_CE_202410_01.txt`, tmsis_filename: `P_${sub.state_code}_CE_202410_01.txt`, file_size: 456789012, record_count: sub.total_records || 100000, status: "completed", errors_critical: 0, errors_high: 1, errors_medium: 4, errors_low: 8, uploaded_at: sub.created_at },
          { id: "f2", file_type_code: "CLT", file_type_name: "Claims LT Care", file_type_full_name: "Claims Long-Term Care", original_filename: `P_${sub.state_code}_CL_202410_01.txt`, tmsis_filename: `P_${sub.state_code}_CL_202410_01.txt`, file_size: 234567890, record_count: 98765, status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 2, errors_low: 5, uploaded_at: sub.created_at },
          { id: "f3", file_type_code: "CIP", file_type_name: "Claims Inpatient", file_type_full_name: "Claims Inpatient Hospital", original_filename: `P_${sub.state_code}_CI_202410_01.txt`, tmsis_filename: `P_${sub.state_code}_CI_202410_01.txt`, file_size: 567890123, record_count: 145678, status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 1, errors_low: 3, uploaded_at: sub.created_at },
          { id: "f4", file_type_code: "COT", file_type_name: "Claims Outpatient", file_type_full_name: "Claims Outpatient/Other", original_filename: `P_${sub.state_code}_CO_202410_01.txt`, tmsis_filename: `P_${sub.state_code}_CO_202410_01.txt`, file_size: 789012345, record_count: 534567, status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 2, errors_low: 4, uploaded_at: sub.created_at },
          { id: "f5", file_type_code: "CRX", file_type_name: "Claims Pharmacy", file_type_full_name: "Claims Pharmacy/Drug", original_filename: `P_${sub.state_code}_CR_202410_01.txt`, tmsis_filename: `P_${sub.state_code}_CR_202410_01.txt`, file_size: 456789012, record_count: 267890, status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 1, errors_low: 2, uploaded_at: sub.created_at },
          { id: "f6", file_type_code: "MCR", file_type_name: "Managed Care", file_type_full_name: "Managed Care Plan Info", original_filename: `P_${sub.state_code}_CM_202410_01.txt`, tmsis_filename: `P_${sub.state_code}_CM_202410_01.txt`, file_size: 56789012, record_count: 8901, status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 0, errors_low: 1, uploaded_at: sub.created_at },
          { id: "f7", file_type_code: "PRV", file_type_name: "Provider", file_type_full_name: "Provider Attributes", original_filename: `P_${sub.state_code}_CP_202410_01.txt`, tmsis_filename: `P_${sub.state_code}_CP_202410_01.txt`, file_size: 123456789, record_count: 42456, status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 1, errors_low: 2, uploaded_at: sub.created_at },
          { id: "f8", file_type_code: "TPL", file_type_name: "Third Party", file_type_full_name: "Third Party Liability", original_filename: `P_${sub.state_code}_CT_202410_01.txt`, tmsis_filename: `P_${sub.state_code}_CT_202410_01.txt`, file_size: 34567890, record_count: 15678, status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 0, errors_low: 1, uploaded_at: sub.created_at },
          { id: "f9", file_type_code: "FTX", file_type_name: "Financial", file_type_full_name: "Financial Transactions", original_filename: `P_${sub.state_code}_CF_202410_01.txt`, tmsis_filename: `P_${sub.state_code}_CF_202410_01.txt`, file_size: 23456789, record_count: 13456, status: "completed", errors_critical: 0, errors_high: 0, errors_medium: 0, errors_low: 1, uploaded_at: sub.created_at },
        ];
      }

      // Import measures from mock data file
      // Total: 1992, Passed: 1841, Flagged: 71, Failed: 80 (4 Critical, 13 High, 27 Medium, 36 Low)
      const measureResults = sub.status === "completed"
        ? (await import('./mockMeasures')).generateAllMeasures(sub.total_records || 3136498)
        : [];

      // Map field names for detail view
      const detailData = {
        ...sub,
        total_measures: sub.measures_total,
        passed_measures: sub.measures_passed,
        flagged_measures: sub.measures_flagged,
        failed_measures: sub.measures_failed,
        tmsis_version: sub.tmsis_version || "v4.1",
        actual_file_count: sub.actual_file_count || sub.files_count || 9,
        expected_file_count: sub.expected_file_count || 9,
        files: files,
        measureResults: measureResults,
        alerts: [],
      };
      return { success: true, data: detailData };
    }
    return { success: false, error: "Submission not found" };
  }

  const response = await fetchWithAuth(`/submissions/${id}`);
  return handleResponse(response);
}

export interface CreateSubmissionData {
  state_code: string;
  reporting_period_from: string;
  reporting_period_to?: string | null;
  period_display: string;
  environment?: string;
  submission_type?: string;
  notes?: string;
}

export async function createSubmission(data: CreateSubmissionData) {
  if (DEMO_MODE) {
    const newSub = {
      id: `sub-${Date.now()}`,
      ticket_number: `TQ-2024-${String(mockSubmissions.length + 1).padStart(3, '0')}`,
      state_code: data.state_code,
      period_display: data.period_display,
      environment: data.environment || "T",
      status: "draft",
      quality_score: null,
      created_at: new Date().toISOString(),
      submission_type: data.submission_type || "Monthly",
      created_by_name: "Current User",
      files_count: 0,
      measures_total: 0,
      measures_passed: 0,
      measures_flagged: 0,
      measures_failed: 0,
    };
    mockSubmissions.unshift(newSub);
    return { success: true, data: newSub };
  }

  const response = await fetchWithAuth('/submissions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export interface SubmitFileData {
  file_type_code: string;
  original_filename: string;
  file_size?: number;
  record_count?: number;
  header_content?: string;
}

export async function submitSubmission(id: string, files?: SubmitFileData[], selectedMonths?: string[]) {
  if (DEMO_MODE) {
    const sub = mockSubmissions.find(s => s.ticket_number === id || s.id === id);
    if (sub) {
      sub.status = "submitted";
      return { success: true, data: sub };
    }
    return { success: false, error: "Submission not found" };
  }

  const response = await fetchWithAuth(`/submissions/${id}/submit`, {
    method: 'PATCH',
    body: JSON.stringify({ files, selectedMonths }),
  });
  return handleResponse(response);
}

export async function getSubmissionFiles(id: string) {
  if (DEMO_MODE) {
    // Find submission by ticket number or id
    const sub = mockSubmissions.find(s => s.ticket_number === id || s.id === id);

    // Return NC files for NC submission (both Production and Test)
    if (sub && sub.state_code === "NC" && (sub.ticket_number.startsWith("P-NC-") || sub.ticket_number.startsWith("T-NC-"))) {
      const periodMatch = sub.ticket_number.match(/[PT]-NC-(\d{6})-/);
      const period = periodMatch ? periodMatch[1] : "202511";
      const seq = sub.sequence_number || 1;
      const baseRecords = sub.total_records || 3000000;
      const envPrefix = sub.ticket_number.startsWith("T-") ? "T" : "P";

      return {
        success: true,
        data: [
          { id: "f1", file_type_code: "ELG", file_type_name: "Eligibility", original_filename: `${envPrefix}_NC_CE_${period}_0${seq}.txt`, file_size: 2456789012, record_count: baseRecords, status: sub.status === "failed" ? "failed" : "validated" },
          { id: "f2", file_type_code: "CLT", file_type_name: "Claims Long-Term Care", original_filename: `${envPrefix}_NC_CL_${period}_0${seq}.txt`, file_size: 1234567890, record_count: Math.round(baseRecords * 0.27), status: "validated" },
          { id: "f3", file_type_code: "CIP", file_type_name: "Claims Inpatient", original_filename: `${envPrefix}_NC_CI_${period}_0${seq}.txt`, file_size: 567890123, record_count: Math.round(baseRecords * 0.13), status: sub.status === "failed" ? "failed" : "validated" },
          { id: "f4", file_type_code: "COT", file_type_name: "Claims Outpatient/Other", original_filename: `${envPrefix}_NC_CO_${period}_0${seq}.txt`, file_size: 4567890123, record_count: Math.round(baseRecords * 2.85), status: "validated" },
          { id: "f5", file_type_code: "CRX", file_type_name: "Claims Pharmacy", original_filename: `${envPrefix}_NC_CR_${period}_0${seq}.txt`, file_size: 2345678901, record_count: Math.round(baseRecords * 1.36), status: "validated" },
          { id: "f6", file_type_code: "MCR", file_type_name: "Managed Care", original_filename: `${envPrefix}_NC_CM_${period}_0${seq}.txt`, file_size: 456789012, record_count: Math.round(baseRecords * 0.92), status: "validated" },
          { id: "f7", file_type_code: "PRV", file_type_name: "Provider", original_filename: `${envPrefix}_NC_CP_${period}_0${seq}.txt`, file_size: 345678901, record_count: Math.round(baseRecords * 0.06), status: "validated" },
          { id: "f8", file_type_code: "TPL", file_type_name: "Third Party Liability", original_filename: `${envPrefix}_NC_CT_${period}_0${seq}.txt`, file_size: 234567890, record_count: Math.round(baseRecords * 0.23), status: "validated" },
        ],
      };
    }
    return {
      success: true,
      data: [
        { id: "f1", file_type_code: "ELG", file_type_name: "Eligibility", original_filename: "ELG_VA_202410.txt", file_size: 2456789, record_count: 45231, status: "validated" },
        { id: "f2", file_type_code: "PRV", file_type_name: "Provider", original_filename: "PRV_VA_202410.txt", file_size: 1234567, record_count: 12456, status: "validated" },
        { id: "f3", file_type_code: "CLT", file_type_name: "Claims Header", original_filename: "CLT_VA_202410.txt", file_size: 8765432, record_count: 98765, status: "validated" },
        { id: "f4", file_type_code: "CLL", file_type_name: "Claims Line", original_filename: "CLL_VA_202410.txt", file_size: 12345678, record_count: 234567, status: "validated" },
        { id: "f5", file_type_code: "MCR", file_type_name: "Managed Care", original_filename: "MCR_VA_202410.txt", file_size: 567890, record_count: 8901, status: "validated" },
        { id: "f6", file_type_code: "TPL", file_type_name: "Third Party Liability", original_filename: "TPL_VA_202410.txt", file_size: 345678, record_count: 5678, status: "validated" },
        { id: "f7", file_type_code: "RXH", file_type_name: "Pharmacy Header", original_filename: "RXH_VA_202410.txt", file_size: 4567890, record_count: 67890, status: "validated" },
        { id: "f8", file_type_code: "RXL", file_type_name: "Pharmacy Line", original_filename: "RXL_VA_202410.txt", file_size: 5678901, record_count: 89012, status: "validated" },
      ],
    };
  }

  const response = await fetchWithAuth(`/submissions/${id}/files`);
  return handleResponse(response);
}

export async function deleteSubmissionFile(submissionId: string, fileId: string) {
  if (DEMO_MODE) {
    return { success: true };
  }

  const response = await fetchWithAuth(`/submissions/${submissionId}/files/${fileId}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}

export async function resetSubmissionToDraft(id: string) {
  if (DEMO_MODE) {
    const sub = mockSubmissions.find(s => s.ticket_number === id || s.id === id);
    if (sub) {
      sub.status = "draft";
      return { success: true, data: sub };
    }
    return { success: false, error: "Submission not found" };
  }

  const response = await fetchWithAuth(`/submissions/${id}/reset-to-draft`, {
    method: 'PATCH',
  });
  return handleResponse(response);
}

export async function getSubmissionMeasures(id: string, params: { status?: string; severity?: string; fileType?: string } = {}) {
  if (DEMO_MODE) {
    const measures = [
      { id: "m1", rule_code: "ELG-001", rule_name: "SSN Format Validation", segment: "ELG", oba_category: "Completeness", severity: "Critical", status: "passed", error_count: 0, measure_value: 99.8 },
      { id: "m2", rule_code: "ELG-002", rule_name: "Date of Birth Range", segment: "ELG", oba_category: "Validity", severity: "Critical", status: "passed", error_count: 0, measure_value: 99.95 },
      { id: "m3", rule_code: "ELG-003", rule_name: "Gender Code Valid", segment: "ELG", oba_category: "Validity", severity: "Medium", status: "flagged", error_count: 23, measure_value: 97.5 },
      { id: "m4", rule_code: "PRV-001", rule_name: "NPI Format Validation", segment: "PRV", oba_category: "Completeness", severity: "Critical", status: "passed", error_count: 0, measure_value: 100 },
      { id: "m5", rule_code: "PRV-002", rule_name: "Provider Type Required", segment: "PRV", oba_category: "Completeness", severity: "High", status: "failed", error_count: 156, measure_value: 88.2 },
      { id: "m6", rule_code: "CLT-001", rule_name: "Claim ID Uniqueness", segment: "CLT", oba_category: "Uniqueness", severity: "Critical", status: "passed", error_count: 0, measure_value: 100 },
      { id: "m7", rule_code: "CLT-002", rule_name: "Service Date Valid", segment: "CLT", oba_category: "Timeliness", severity: "High", status: "flagged", error_count: 45, measure_value: 95.8 },
      { id: "m8", rule_code: "MCR-001", rule_name: "Plan ID Format", segment: "MCR", oba_category: "Validity", severity: "Medium", status: "passed", error_count: 0, measure_value: 99.2 },
    ];

    let filtered = measures;
    if (params.status) {
      filtered = filtered.filter(m => m.status === params.status);
    }
    if (params.severity) {
      filtered = filtered.filter(m => m.severity === params.severity);
    }
    if (params.fileType) {
      filtered = filtered.filter(m => m.segment === params.fileType);
    }

    return {
      success: true,
      data: {
        measures: filtered,
        summary: {
          total: measures.length,
          passed: measures.filter(m => m.status === 'passed').length,
          flagged: measures.filter(m => m.status === 'flagged').length,
          failed: measures.filter(m => m.status === 'failed').length,
        },
      },
    };
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) searchParams.set(key, value);
  });

  const response = await fetchWithAuth(`/submissions/${id}/measures?${searchParams}`);
  return handleResponse(response);
}

// ============================================
// Validation API
// ============================================

export interface ValidationCheck {
  rule_code: string;
  rule_name: string;
  status: 'passed' | 'failed' | 'warning';
  expected: string;
  actual: string;
  message: string;
}

export interface FileValidationResult {
  file_id: string;
  file_type_code: string;
  file_type_name: string;
  original_filename: string;
  record_count: number;
  file_status: string;
  primary: {
    status: string;
    checks_total: number;
    checks_passed: number;
    checks_failed: number;
    checks_warning: number;
    checks: ValidationCheck[];
  };
  secondary: {
    status: string;
    checks_total: number;
    checks_passed: number;
    checks_failed: number;
    checks_warning: number;
    checks: ValidationCheck[];
  };
}

export interface ValidationStatusResponse {
  ticket_id: string;
  ticket_number: string;
  status: 'pending' | 'running' | 'passed' | 'failed' | 'warning';
  current_stage: string;
  validation_started_at: string | null;
  validation_completed_at: string | null;
  completeness: {
    status: 'passed' | 'failed';
    expected_count: number;
    actual_count: number;
    missing_files: string[];
    message: string;
  };
  file_validations: FileValidationResult[];
  summary: {
    total_checks: number;
    passed: number;
    failed: number;
    warnings: number;
  };
}

export async function triggerValidation(id: string) {
  if (DEMO_MODE) {
    const sub = mockSubmissions.find(s => s.ticket_number === id || s.id === id);
    if (sub) {
      sub.status = "processing";
      // Simulate async validation completion
      setTimeout(() => {
        sub.status = "completed";
        sub.quality_score = 94.2;
      }, 3000);
      return { success: true, data: { status: "processing" } };
    }
    return { success: false, error: "Submission not found" };
  }

  const response = await fetchWithAuth(`/submissions/${id}/validate`, {
    method: 'POST',
  });
  return handleResponse(response);
}

export async function getValidationStatus(id: string) {
  if (DEMO_MODE) {
    return {
      success: true,
      data: {
        ticket_id: id,
        ticket_number: id,
        status: "passed",
        current_stage: "complete",
        validation_started_at: new Date(Date.now() - 300000).toISOString(),
        validation_completed_at: new Date().toISOString(),
        completeness: {
          status: "passed",
          expected_count: 8,
          actual_count: 8,
          missing_files: [],
          message: "All required files present",
        },
        file_validations: [],
        summary: {
          total_checks: 156,
          passed: 147,
          failed: 3,
          warnings: 6,
        },
      } as ValidationStatusResponse,
    };
  }

  const response = await fetchWithAuth(`/submissions/${id}/validation-status`);
  return handleResponse<{ success: boolean; data: ValidationStatusResponse }>(response);
}

export async function getValidationStages(id: string) {
  if (DEMO_MODE) {
    return {
      success: true,
      data: [
        { stage: "completeness", status: "passed", started_at: new Date().toISOString(), completed_at: new Date().toISOString() },
        { stage: "primary", status: "passed", started_at: new Date().toISOString(), completed_at: new Date().toISOString() },
        { stage: "secondary", status: "passed", started_at: new Date().toISOString(), completed_at: new Date().toISOString() },
        { stage: "measures", status: "passed", started_at: new Date().toISOString(), completed_at: new Date().toISOString() },
      ],
    };
  }

  const response = await fetchWithAuth(`/submissions/${id}/validation-stages`);
  return handleResponse(response);
}

// ============================================
// Rules API
// ============================================

export interface RulesListParams {
  page?: number;
  pageSize?: number;
  severity?: string;
  fileType?: string;
  category?: string;
  search?: string;
}

const mockRules = [
  { id: "r1", rule_code: "ELG-001", rule_name: "SSN Format Validation", description: "Validates Social Security Number format", file_type: "ELG", category: "Completeness", severity: "Critical", is_active: true, threshold_min: 99, threshold_max: 100 },
  { id: "r2", rule_code: "ELG-002", rule_name: "Date of Birth Range", description: "Validates DOB is within acceptable range", file_type: "ELG", category: "Validity", severity: "Critical", is_active: true, threshold_min: 99, threshold_max: 100 },
  { id: "r3", rule_code: "ELG-003", rule_name: "Gender Code Valid", description: "Validates gender code values", file_type: "ELG", category: "Validity", severity: "Medium", is_active: true, threshold_min: 95, threshold_max: 100 },
  { id: "r4", rule_code: "PRV-001", rule_name: "NPI Format Validation", description: "Validates National Provider Identifier format", file_type: "PRV", category: "Completeness", severity: "Critical", is_active: true, threshold_min: 99, threshold_max: 100 },
  { id: "r5", rule_code: "PRV-002", rule_name: "Provider Type Required", description: "Ensures provider type is present", file_type: "PRV", category: "Completeness", severity: "High", is_active: true, threshold_min: 95, threshold_max: 100 },
  { id: "r6", rule_code: "CLT-001", rule_name: "Claim ID Uniqueness", description: "Validates claim IDs are unique", file_type: "CLT", category: "Uniqueness", severity: "Critical", is_active: true, threshold_min: 100, threshold_max: 100 },
  { id: "r7", rule_code: "CLT-002", rule_name: "Service Date Valid", description: "Validates service dates are reasonable", file_type: "CLT", category: "Timeliness", severity: "High", is_active: true, threshold_min: 95, threshold_max: 100 },
  { id: "r8", rule_code: "MCR-001", rule_name: "Plan ID Format", description: "Validates managed care plan ID format", file_type: "MCR", category: "Validity", severity: "Medium", is_active: true, threshold_min: 95, threshold_max: 100 },
];

export async function getRules(params: RulesListParams = {}) {
  if (DEMO_MODE) {
    let filtered = [...mockRules];

    if (params.severity) {
      filtered = filtered.filter(r => r.severity === params.severity);
    }
    if (params.fileType) {
      filtered = filtered.filter(r => r.file_type === params.fileType);
    }
    if (params.category) {
      filtered = filtered.filter(r => r.category === params.category);
    }
    if (params.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(r =>
        r.rule_code.toLowerCase().includes(search) ||
        r.rule_name.toLowerCase().includes(search)
      );
    }

    return {
      success: true,
      data: {
        data: filtered,
        pagination: { total: filtered.length, page: 1, pageSize: 50, totalPages: 1 },
      },
    };
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) searchParams.set(key, String(value));
  });

  const response = await fetchWithAuth(`/rules?${searchParams}`);
  return handleResponse(response);
}

export async function getRule(id: string) {
  if (DEMO_MODE) {
    const rule = mockRules.find(r => r.id === id || r.rule_code === id);
    return { success: true, data: rule };
  }

  const response = await fetchWithAuth(`/rules/${id}`);
  return handleResponse(response);
}

export async function getFileTypes() {
  if (DEMO_MODE) {
    return {
      success: true,
      data: [
        { code: "ELG", name: "Eligibility" },
        { code: "PRV", name: "Provider" },
        { code: "CLT", name: "Claims Header" },
        { code: "CLL", name: "Claims Line" },
        { code: "MCR", name: "Managed Care" },
        { code: "TPL", name: "Third Party Liability" },
        { code: "RXH", name: "Pharmacy Header" },
        { code: "RXL", name: "Pharmacy Line" },
      ],
    };
  }

  const response = await fetchWithAuth('/rules/meta/file-types');
  return handleResponse(response);
}

export async function getCategories() {
  if (DEMO_MODE) {
    return {
      success: true,
      data: [
        { code: "Completeness", name: "Completeness" },
        { code: "Validity", name: "Validity" },
        { code: "Uniqueness", name: "Uniqueness" },
        { code: "Timeliness", name: "Timeliness" },
        { code: "Consistency", name: "Consistency" },
        { code: "Accuracy", name: "Accuracy" },
      ],
    };
  }

  const response = await fetchWithAuth('/rules/meta/categories');
  return handleResponse(response);
}

export async function updateRule(id: string, data: { threshold_min?: number; threshold_max?: number; is_active?: boolean }) {
  if (DEMO_MODE) {
    const rule = mockRules.find(r => r.id === id);
    if (rule) {
      Object.assign(rule, data);
      return { success: true, data: rule };
    }
    return { success: false, error: "Rule not found" };
  }

  const response = await fetchWithAuth(`/rules/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

// ============================================
// Users API
// ============================================

export interface UsersListParams {
  page?: number;
  pageSize?: number;
  role?: string;
  status?: string;
  search?: string;
}

// Users API always fetches from backend (real Entra ID synced data)
export async function getUsers(params: UsersListParams = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) searchParams.set(key, String(value));
  });

  const response = await fetchWithAuth(`/users?${searchParams}`);
  return handleResponse(response);
}

export async function getUser(id: string) {
  const response = await fetchWithAuth(`/users/${id}`);
  return handleResponse(response);
}

export async function getRoles() {
  if (DEMO_MODE) {
    return {
      success: true,
      data: [
        { id: "role1", name: "Admin", description: "Full system access" },
        { id: "role2", name: "Analyst", description: "View and analyze submissions" },
        { id: "role3", name: "Submitter", description: "Submit and manage submissions" },
      ],
    };
  }

  const response = await fetchWithAuth('/users/meta/roles');
  return handleResponse(response);
}

export async function updateUser(id: string, data: { role_id?: string; is_active?: boolean }) {
  const response = await fetchWithAuth(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function deleteUser(id: string) {
  const response = await fetchWithAuth(`/users/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}

// ============================================
// Analytics API
// ============================================

export async function getDashboardStats(params: { environment?: string; search?: string } = {}) {
  if (DEMO_MODE) {
    // Filter submissions based on environment
    const envCode = params.environment === 'Production' ? 'P' :
                    params.environment === 'Test' ? 'T' : null;

    const filteredSubmissions = envCode
      ? mockSubmissions.filter(s => s.environment === envCode)
      : mockSubmissions;

    // Calculate actual status counts from filtered submissions
    const statusCounts = {
      completed: filteredSubmissions.filter(s => s.status === 'completed').length,
      processing: filteredSubmissions.filter(s => s.status === 'processing').length,
      failed: filteredSubmissions.filter(s => s.status === 'failed').length,
      draft: filteredSubmissions.filter(s => s.status === 'draft').length,
      submitted: filteredSubmissions.filter(s => s.status === 'submitted').length,
    };

    // Use latest completed submission for measure summary
    const latestCompleted = filteredSubmissions
      .filter(s => s.status === 'completed')
      .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())[0];

    const measureSummary = latestCompleted ? {
      total: latestCompleted.measures_total,
      passed: latestCompleted.measures_passed,
      flagged: latestCompleted.measures_flagged,
      failed: latestCompleted.measures_failed,
    } : mockDashboardStats.measureSummary;

    // Calculate average quality score from completed submissions
    const completedSubs = filteredSubmissions.filter(s => s.status === 'completed' && s.quality_score);
    const avgScore = completedSubs.length > 0
      ? completedSubs.reduce((sum, s) => sum + (s.quality_score || 0), 0) / completedSubs.length
      : 0;

    const stats = {
      statusCounts,
      environmentCounts: {
        Production: mockSubmissions.filter(s => s.environment === 'P').length,
        Test: mockSubmissions.filter(s => s.environment === 'T').length,
      },
      recentSubmissions: filteredSubmissions.length,
      averageQualityScore: avgScore,
      measureSummary,
      submissionsTrend: mockDashboardStats.submissionsTrend,
      stateDistribution: mockDashboardStats.stateDistribution,
    };

    return { success: true, data: stats };
  }

  try {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') searchParams.set(key, String(value));
    });

    const queryString = searchParams.toString();
    const response = await fetchWithAuth(`/analytics/dashboard${queryString ? `?${queryString}` : ''}`);
    return handleResponse(response);
  } catch {
    return { success: true, data: mockDashboardStats };
  }
}

export async function getQualityTrends(params: { stateCode?: string; months?: number; environment?: string; search?: string; category?: string } = {}) {
  if (DEMO_MODE) {
    const months = params.months || 6;
    const category = params.category || 'critical'; // Default to critical priority

    // Helper to get score based on category
    const getScoreForCategory = (trend: typeof mockQualityTrends[0], cat: string): number => {
      switch (cat) {
        case 'critical':
          return trend.criticalScore;
        case 'high':
          return trend.highScore;
        case 'expenditures':
          return trend.expendituresScore;
        default:
          return trend.avgScore;
      }
    };

    // Get the last N months of trends
    const trends = mockQualityTrends.slice(-months);

    // Get unique months from trends and filter trendsByEnv to match
    const trendMonths = trends.map(t => t.month);
    const trendsByEnv = mockQualityTrendsByEnv.filter(t => trendMonths.includes(t.month));

    // Filter by environment if specified
    // params.environment can be 'P', 'T', 'Production', 'Test', or undefined
    if (params.environment && params.environment !== 'All') {
      // Normalize environment code: accept both 'P'/'T' and 'Production'/'Test'
      const envCode = (params.environment === 'Production' || params.environment === 'P') ? 'P' : 'T';
      const filteredByEnv = mockQualityTrendsByEnv.filter(t => t.environment === envCode);
      // Get the last N months for the filtered environment
      const filteredTrends = filteredByEnv.slice(-months);
      return {
        success: true,
        data: filteredTrends.map(t => ({
          month: t.month,
          avgScore: getScoreForCategory(t, category),
          submissionCount: t.submissionCount
        })),
        dataByEnvironment: [],
      };
    }

    return {
      success: true,
      data: trends.map(t => ({
        month: t.month,
        avgScore: getScoreForCategory(t, category),
        submissionCount: t.submissionCount
      })),
      dataByEnvironment: trendsByEnv.map(t => ({
        month: t.month,
        environment: t.environment,
        avgScore: getScoreForCategory(t, category),
        submissionCount: t.submissionCount
      })),
    };
  }

  try {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') searchParams.set(key, String(value));
    });

    const response = await fetchWithAuth(`/analytics/quality-trends?${searchParams}`);
    return handleResponse(response);
  } catch {
    return { success: true, data: mockQualityTrends, dataByEnvironment: mockQualityTrendsByEnv };
  }
}

// Get comprehensive trend data for the Trends tab
export async function getComprehensiveTrends(params: {
  months?: number;
  environment?: string;
  obaCategory?: string;
  fileType?: string;
  ruleId?: string;
} = {}) {
  if (DEMO_MODE) {
    const months = params.months || 6;

    // Filter comprehensive trends by environment
    let filteredTrends = mockComprehensiveTrends;
    if (params.environment && params.environment !== 'All') {
      const envCode = (params.environment === 'Production' || params.environment === 'P') ? 'P' : 'T';
      filteredTrends = mockComprehensiveTrends.filter(t => t.environment === envCode);
    }

    // Get unique months (dedupe Oct 2025 which has both P and T)
    const uniqueMonths = [...new Set(filteredTrends.map(t => t.month))];
    const trendData = uniqueMonths.slice(-months).map(month => {
      const monthData = filteredTrends.filter(t => t.month === month);
      // Aggregate if multiple entries for same month (e.g., P and T)
      if (monthData.length > 1) {
        return {
          month,
          period: monthData[0].period,
          qualityScore: monthData.reduce((sum, d) => sum + d.qualityScore, 0) / monthData.length,
          totalRecords: monthData.reduce((sum, d) => sum + d.totalRecords, 0),
          totalErrors: monthData.reduce((sum, d) => sum + d.totalErrors, 0),
          criticalErrors: monthData.reduce((sum, d) => sum + d.criticalErrors, 0),
          highErrors: monthData.reduce((sum, d) => sum + d.highErrors, 0),
          mediumErrors: monthData.reduce((sum, d) => sum + d.mediumErrors, 0),
          lowErrors: monthData.reduce((sum, d) => sum + d.lowErrors, 0),
          processingTimeHours: monthData.reduce((sum, d) => sum + d.processingTimeHours, 0) / monthData.length,
          passedMeasures: monthData.reduce((sum, d) => sum + d.passedMeasures, 0),
          flaggedMeasures: monthData.reduce((sum, d) => sum + d.flaggedMeasures, 0),
          failedMeasures: monthData.reduce((sum, d) => sum + d.failedMeasures, 0),
        };
      }
      return monthData[0];
    });

    // Get OBA category trends
    const obaCategoryData = params.obaCategory && params.obaCategory !== 'all'
      ? { [params.obaCategory]: mockTrendsByObaCategory[params.obaCategory as keyof typeof mockTrendsByObaCategory] || [] }
      : mockTrendsByObaCategory;

    // Get file type trends
    const fileTypeData = params.fileType && params.fileType !== 'all'
      ? { [params.fileType]: mockTrendsByFileType[params.fileType as keyof typeof mockTrendsByFileType] || [] }
      : mockTrendsByFileType;

    // Get rule trends
    const ruleTrends = params.ruleId
      ? mockTopRulesTrend.filter(r => r.ruleId === params.ruleId)
      : mockTopRulesTrend;

    // Production vs Test comparison
    const prodTrends = mockComprehensiveTrends.filter(t => t.environment === 'P').slice(-months);
    const testTrends = mockComprehensiveTrends.filter(t => t.environment === 'T').slice(-months);

    return {
      success: true,
      data: {
        trends: trendData,
        obaCategoryTrends: obaCategoryData,
        fileTypeTrends: fileTypeData,
        ruleTrends,
        prodVsTest: {
          production: prodTrends,
          test: testTrends,
        },
        availableRules: mockTopRulesTrend.map(r => ({ id: r.ruleId, name: r.ruleName })),
      },
    };
  }

  // Real API call would go here
  return { success: true, data: { trends: [], obaCategoryTrends: {}, fileTypeTrends: {}, ruleTrends: [], prodVsTest: { production: [], test: [] }, availableRules: [] } };
}

export async function getRulePerformance(params: { fileType?: string; severity?: string } = {}) {
  if (DEMO_MODE) {
    // NC November 2025 top failing rules from mockMeasures
    const ncFailingRules = [
      { rule_id: "FFS-7-020-1", rule_name: "Missing Billing Provider NPI", severity: "Critical", file_type: "COT", total_evaluations: "8934521", passed_count: "5545066", flagged_count: "0", failed_count: "3389456", avg_measure_value: "37.95" },
      { rule_id: "EL-1-001-1", rule_name: "Missing Social Security Number", severity: "Critical", file_type: "ELG", total_evaluations: "3136498", passed_count: "2909666", flagged_count: "0", failed_count: "226832", avg_measure_value: "7.23" },
      { rule_id: "EL-1-014-2", rule_name: "Overlapping Enrollment Segments", severity: "Critical", file_type: "ELG", total_evaluations: "3136498", passed_count: "3127402", flagged_count: "0", failed_count: "9096", avg_measure_value: "0.29" },
      { rule_id: "ALL-1-015-1", rule_name: "Service Date After Paid Date", severity: "Critical", file_type: "COT", total_evaluations: "8934521", passed_count: "8918439", flagged_count: "0", failed_count: "16082", avg_measure_value: "0.18" },
      { rule_id: "ALL-1-001-1", rule_name: "Missing TYPE-OF-CLAIM", severity: "High", file_type: "CLT", total_evaluations: "847231", passed_count: "820455", flagged_count: "0", failed_count: "26776", avg_measure_value: "3.16" },
      { rule_id: "ALL-5-001-1", rule_name: "Provider Without Active Enrollment", severity: "High", file_type: "PRV", total_evaluations: "187234", passed_count: "178659", flagged_count: "0", failed_count: "8575", avg_measure_value: "4.58" },
      { rule_id: "EL-6-022-1", rule_name: "Missing Eligibility Group Code", severity: "High", file_type: "ELG", total_evaluations: "3136498", passed_count: "3080355", flagged_count: "0", failed_count: "56143", avg_measure_value: "1.79" },
      { rule_id: "CIP-2-003-1", rule_name: "Invalid Admission Date", severity: "High", file_type: "CIP", total_evaluations: "412567", passed_count: "402913", flagged_count: "0", failed_count: "9654", avg_measure_value: "2.34" },
      { rule_id: "CRX-3-001-1", rule_name: "Missing NDC Code", severity: "High", file_type: "CRX", total_evaluations: "4267834", passed_count: "4190159", flagged_count: "0", failed_count: "77675", avg_measure_value: "1.82" },
      { rule_id: "COT-4-012-1", rule_name: "Invalid Procedure Code", severity: "High", file_type: "COT", total_evaluations: "8934521", passed_count: "8696010", flagged_count: "0", failed_count: "238511", avg_measure_value: "2.67" },
      { rule_id: "EXP-22-005-1", rule_name: "Payment Amount Outliers", severity: "High", file_type: "FTX", total_evaluations: "1245678", passed_count: "1206564", flagged_count: "0", failed_count: "39114", avg_measure_value: "3.14" },
      { rule_id: "MCR-2-005-1", rule_name: "Missing Plan Effective Date", severity: "High", file_type: "MCR", total_evaluations: "2891456", passed_count: "2855602", flagged_count: "0", failed_count: "35854", avg_measure_value: "1.24" },
      { rule_id: "TPL-4-002-1", rule_name: "Invalid Insurance Type Code", severity: "High", file_type: "TPL", total_evaluations: "723456", passed_count: "709927", flagged_count: "0", failed_count: "13529", avg_measure_value: "1.87" },
      { rule_id: "EL-3-008-1", rule_name: "Invalid Race Code", severity: "High", file_type: "ELG", total_evaluations: "3136498", passed_count: "3059654", flagged_count: "0", failed_count: "76844", avg_measure_value: "2.45" },
      { rule_id: "CLT-5-001-1", rule_name: "Missing Discharge Date", severity: "High", file_type: "CLT", total_evaluations: "847231", passed_count: "817070", flagged_count: "0", failed_count: "30161", avg_measure_value: "3.56" },
    ];

    let filtered = ncFailingRules;
    if (params.fileType && params.fileType !== 'all') {
      filtered = filtered.filter(r => r.file_type === params.fileType);
    }
    if (params.severity && params.severity !== 'all') {
      filtered = filtered.filter(r => r.severity === params.severity);
    }

    return { success: true, data: filtered };
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) searchParams.set(key, value);
  });

  const response = await fetchWithAuth(`/analytics/rule-performance?${searchParams}`);
  return handleResponse(response);
}

export async function getStateComparison() {
  if (DEMO_MODE) {
    // NC submissions only - showing trend over 6 months
    return {
      success: true,
      data: [
        { state_code: "NC", avg_quality_score: 90.2, submission_count: 8, trend: "up" },
      ],
    };
  }

  const response = await fetchWithAuth('/analytics/state-comparison');
  return handleResponse(response);
}

export async function getFileTypeStats() {
  if (DEMO_MODE) {
    // NC November 2025 file type statistics
    // Quality calculated based on error counts from mockMeasures
    return {
      success: true,
      data: [
        { file_type_code: "ELG", file_type_name: "Eligibility", total_files: "1", total_records: "3136498", total_size_bytes: "2456789012", total_critical_errors: "235928", total_high_errors: "189130", total_medium_errors: "352539", total_low_errors: "1875447" },
        { file_type_code: "CLT", file_type_name: "Claims Long-Term Care", total_files: "1", total_records: "847231", total_size_bytes: "1234567890", total_critical_errors: "0", total_high_errors: "56937", total_medium_errors: "37783", total_low_errors: "0" },
        { file_type_code: "CIP", file_type_name: "Claims Inpatient", total_files: "1", total_records: "412567", total_size_bytes: "567890123", total_critical_errors: "0", total_high_errors: "13326", total_medium_errors: "25248", total_low_errors: "64666" },
        { file_type_code: "COT", file_type_name: "Claims Outpatient", total_files: "1", total_records: "8934521", total_size_bytes: "4567890123", total_critical_errors: "3405538", total_high_errors: "238511", total_medium_errors: "676381", total_low_errors: "1102120" },
        { file_type_code: "CRX", file_type_name: "Claims Pharmacy", total_files: "1", total_records: "4267834", total_size_bytes: "2345678901", total_critical_errors: "0", total_high_errors: "77675", total_medium_errors: "43106", total_low_errors: "9816" },
        { file_type_code: "MCR", file_type_name: "Managed Care", total_files: "1", total_records: "2891456", total_size_bytes: "456789012", total_critical_errors: "0", total_high_errors: "35854", total_medium_errors: "58406", total_low_errors: "67660" },
        { file_type_code: "PRV", file_type_name: "Provider", total_files: "1", total_records: "187234", total_size_bytes: "345678901", total_critical_errors: "0", total_high_errors: "18330", total_medium_errors: "5430", total_low_errors: "2303" },
        { file_type_code: "TPL", file_type_name: "Third Party Liability", total_files: "1", total_records: "723456", total_size_bytes: "234567890", total_critical_errors: "0", total_high_errors: "13529", total_medium_errors: "13602", total_low_errors: "59540" },
      ],
    };
  }

  const response = await fetchWithAuth('/analytics/file-type-stats');
  return handleResponse(response);
}

export async function getRecentActivity(limit?: number) {
  if (DEMO_MODE) {
    const activities = [
      { id: "a1", type: "submission", action: "created", description: "New submission TQ-2024-005 created", user: "Alice Brown", timestamp: new Date(Date.now() - 3600000).toISOString() },
      { id: "a2", type: "validation", action: "completed", description: "Validation completed for TQ-2024-001", user: "System", timestamp: new Date(Date.now() - 7200000).toISOString() },
      { id: "a3", type: "submission", action: "submitted", description: "TQ-2024-002 submitted for processing", user: "Jane Doe", timestamp: new Date(Date.now() - 14400000).toISOString() },
      { id: "a4", type: "rule", action: "updated", description: "Threshold updated for ELG-003", user: "John Smith", timestamp: new Date(Date.now() - 28800000).toISOString() },
      { id: "a5", type: "user", action: "login", description: "User logged in", user: "Bob Wilson", timestamp: new Date(Date.now() - 43200000).toISOString() },
    ];

    return { success: true, data: activities.slice(0, limit || 5) };
  }

  const searchParams = limit ? `?limit=${limit}` : '';
  const response = await fetchWithAuth(`/analytics/recent-activity${searchParams}`);
  return handleResponse(response);
}

export interface CompareMeasuresParams {
  submission1: string;
  submission2: string;
  segment?: string;
  obaCategory?: string;
  severity?: string;
}

export interface MeasureComparison {
  ruleId: string;
  ruleName: string;
  segment: string;
  obaCategory: string;
  severity: string;
  sub1Status: string | null;
  sub1ErrorCount: number;
  sub1MeasureValue: number;
  sub2Status: string | null;
  sub2ErrorCount: number;
  sub2MeasureValue: number;
  trend: 'improved' | 'worsened' | 'unchanged' | 'new' | 'resolved';
  impactScore?: number; // How much this rule contributed to quality change
}

export interface ObaCategoryComparison {
  category: string;
  sub1Quality: number;
  sub2Quality: number;
  sub1Passed: number;
  sub1Flagged: number;
  sub1Failed: number;
  sub2Passed: number;
  sub2Flagged: number;
  sub2Failed: number;
  qualityChange: number;
  trend: 'improved' | 'worsened' | 'unchanged';
}

export interface FileTypeComparison {
  fileType: string;
  fileName: string;
  sub1Quality: number;
  sub2Quality: number;
  sub1Records: number;
  sub2Records: number;
  sub1Errors: number;
  sub2Errors: number;
  qualityChange: number;
  recordChange: number;
  trend: 'improved' | 'worsened' | 'unchanged';
}

export interface TopMover {
  ruleId: string;
  ruleName: string;
  segment: string;
  obaCategory: string;
  severity: string;
  changeType: 'improvement' | 'regression';
  previousStatus: string;
  currentStatus: string;
  errorReduction: number;
  qualityImpact: number;
}

export interface CompareMeasuresResponse {
  measures: MeasureComparison[];
  summary: {
    total: number;
    improved: number;
    worsened: number;
    unchanged: number;
    new: number;
    resolved: number;
  };
  obaCategoryBreakdown: ObaCategoryComparison[];
  fileTypeBreakdown: FileTypeComparison[];
  topMovers: {
    improvements: TopMover[];
    regressions: TopMover[];
  };
  impactAnalysis: {
    qualityScoreChange: number;
    recordsChange: number;
    errorCountChange: number;
    primaryDrivers: Array<{ category: string; impact: number; description: string }>;
  };
}

export async function compareMeasures(params: CompareMeasuresParams) {
  if (DEMO_MODE) {
    // Comprehensive mock measures with realistic T-MSIS validation rules
    const measures: MeasureComparison[] = [
      // ELG - Eligibility file rules
      { ruleId: "ELG-001", ruleName: "SSN Format Validation", segment: "ELG", obaCategory: "Beneficiary Demographics", severity: "Critical", sub1Status: "Passed", sub1ErrorCount: 0, sub1MeasureValue: 99.8, sub2Status: "Passed", sub2ErrorCount: 12, sub2MeasureValue: 99.5, trend: "improved", impactScore: 0.3 },
      { ruleId: "ELG-002", ruleName: "Date of Birth Valid", segment: "ELG", obaCategory: "Beneficiary Demographics", severity: "Critical", sub1Status: "Passed", sub1ErrorCount: 5, sub1MeasureValue: 99.9, sub2Status: "Flagged", sub2ErrorCount: 23, sub2MeasureValue: 99.2, trend: "improved", impactScore: 0.4 },
      { ruleId: "ELG-003", ruleName: "Gender Code Valid", segment: "ELG", obaCategory: "Beneficiary Demographics", severity: "Medium", sub1Status: "Flagged", sub1ErrorCount: 23, sub1MeasureValue: 97.5, sub2Status: "Failed", sub2ErrorCount: 45, sub2MeasureValue: 95.2, trend: "improved", impactScore: 0.5 },
      { ruleId: "ELG-004", ruleName: "Eligibility Begin Date", segment: "ELG", obaCategory: "Beneficiary Eligibility", severity: "High", sub1Status: "Passed", sub1ErrorCount: 8, sub1MeasureValue: 98.2, sub2Status: "Passed", sub2ErrorCount: 15, sub2MeasureValue: 97.8, trend: "improved", impactScore: 0.2 },
      { ruleId: "ELG-005", ruleName: "Aid Category Code", segment: "ELG", obaCategory: "Beneficiary Eligibility", severity: "High", sub1Status: "Flagged", sub1ErrorCount: 34, sub1MeasureValue: 96.5, sub2Status: "Flagged", sub2ErrorCount: 38, sub2MeasureValue: 96.1, trend: "unchanged", impactScore: 0.1 },
      // CIP - Claims Inpatient
      { ruleId: "CIP-001", ruleName: "Admission Date Valid", segment: "CIP", obaCategory: "Utilization", severity: "Critical", sub1Status: "Passed", sub1ErrorCount: 2, sub1MeasureValue: 99.7, sub2Status: "Passed", sub2ErrorCount: 8, sub2MeasureValue: 99.4, trend: "improved", impactScore: 0.3 },
      { ruleId: "CIP-002", ruleName: "DRG Code Valid", segment: "CIP", obaCategory: "Utilization", severity: "High", sub1Status: "Flagged", sub1ErrorCount: 67, sub1MeasureValue: 94.2, sub2Status: "Failed", sub2ErrorCount: 145, sub2MeasureValue: 89.5, trend: "improved", impactScore: 0.8 },
      { ruleId: "CIP-003", ruleName: "Revenue Code Match", segment: "CIP", obaCategory: "Expenditures", severity: "Medium", sub1Status: "Passed", sub1ErrorCount: 12, sub1MeasureValue: 98.5, sub2Status: "Passed", sub2ErrorCount: 18, sub2MeasureValue: 98.1, trend: "improved", impactScore: 0.2 },
      // CLT - Claims Long Term Care
      { ruleId: "CLT-001", ruleName: "Service Date Range", segment: "CLT", obaCategory: "Utilization", severity: "High", sub1Status: "Passed", sub1ErrorCount: 15, sub1MeasureValue: 97.8, sub2Status: "Flagged", sub2ErrorCount: 42, sub2MeasureValue: 96.1, trend: "improved", impactScore: 0.4 },
      { ruleId: "CLT-002", ruleName: "Facility Type Code", segment: "CLT", obaCategory: "Utilization", severity: "Medium", sub1Status: "Flagged", sub1ErrorCount: 45, sub1MeasureValue: 95.8, sub2Status: "Flagged", sub2ErrorCount: 42, sub2MeasureValue: 96.1, trend: "unchanged", impactScore: 0.1 },
      // COT - Claims Other
      { ruleId: "COT-001", ruleName: "Procedure Code Valid", segment: "COT", obaCategory: "Utilization", severity: "High", sub1Status: "Passed", sub1ErrorCount: 23, sub1MeasureValue: 97.2, sub2Status: "Flagged", sub2ErrorCount: 56, sub2MeasureValue: 95.3, trend: "improved", impactScore: 0.5 },
      { ruleId: "COT-002", ruleName: "Modifier Code Valid", segment: "COT", obaCategory: "Expenditures", severity: "Medium", sub1Status: "Flagged", sub1ErrorCount: 89, sub1MeasureValue: 92.4, sub2Status: "Flagged", sub2ErrorCount: 95, sub2MeasureValue: 91.8, trend: "unchanged", impactScore: 0.1 },
      // CRX - Claims Pharmacy
      { ruleId: "CRX-001", ruleName: "NDC Code Valid", segment: "CRX", obaCategory: "Utilization", severity: "Critical", sub1Status: "Passed", sub1ErrorCount: 5, sub1MeasureValue: 99.6, sub2Status: "Passed", sub2ErrorCount: 12, sub2MeasureValue: 99.2, trend: "improved", impactScore: 0.3 },
      { ruleId: "CRX-002", ruleName: "Days Supply Valid", segment: "CRX", obaCategory: "Utilization", severity: "Medium", sub1Status: "Flagged", sub1ErrorCount: 78, sub1MeasureValue: 93.5, sub2Status: "Failed", sub2ErrorCount: 156, sub2MeasureValue: 87.2, trend: "improved", impactScore: 0.9 },
      // PRV - Provider
      { ruleId: "PRV-001", ruleName: "NPI Format Valid", segment: "PRV", obaCategory: "Provider Information", severity: "Critical", sub1Status: "Passed", sub1ErrorCount: 3, sub1MeasureValue: 99.9, sub2Status: "Passed", sub2ErrorCount: 8, sub2MeasureValue: 99.7, trend: "improved", impactScore: 0.2 },
      { ruleId: "PRV-002", ruleName: "Provider Type Required", segment: "PRV", obaCategory: "Provider Information", severity: "High", sub1Status: "Failed", sub1ErrorCount: 156, sub1MeasureValue: 88.2, sub2Status: "Flagged", sub2ErrorCount: 89, sub2MeasureValue: 91.5, trend: "worsened", impactScore: -0.6 },
      { ruleId: "PRV-003", ruleName: "Taxonomy Code Valid", segment: "PRV", obaCategory: "Provider Enrollment", severity: "High", sub1Status: "Flagged", sub1ErrorCount: 67, sub1MeasureValue: 94.5, sub2Status: "Passed", sub2ErrorCount: 23, sub2MeasureValue: 97.8, trend: "worsened", impactScore: -0.4 },
      // MCR - Managed Care
      { ruleId: "MCR-001", ruleName: "Plan ID Valid", segment: "MCR", obaCategory: "Managed Care File", severity: "Critical", sub1Status: "Passed", sub1ErrorCount: 0, sub1MeasureValue: 100.0, sub2Status: "Passed", sub2ErrorCount: 2, sub2MeasureValue: 99.9, trend: "improved", impactScore: 0.1 },
      { ruleId: "MCR-002", ruleName: "Enrollment Date Valid", segment: "MCR", obaCategory: "Managed Care File", severity: "High", sub1Status: "Passed", sub1ErrorCount: 12, sub1MeasureValue: 98.5, sub2Status: "Flagged", sub2ErrorCount: 34, sub2MeasureValue: 96.2, trend: "improved", impactScore: 0.4 },
      // TPL - Third Party Liability
      { ruleId: "TPL-001", ruleName: "Insurance Type Code", segment: "TPL", obaCategory: "File Integrity", severity: "High", sub1Status: "Passed", sub1ErrorCount: 8, sub1MeasureValue: 98.8, sub2Status: "Passed", sub2ErrorCount: 15, sub2MeasureValue: 98.2, trend: "improved", impactScore: 0.2 },
      { ruleId: "TPL-002", ruleName: "Coverage Dates Valid", segment: "TPL", obaCategory: "File Integrity", severity: "Medium", sub1Status: "Flagged", sub1ErrorCount: 56, sub1MeasureValue: 94.2, sub2Status: "Failed", sub2ErrorCount: 123, sub2MeasureValue: 89.5, trend: "improved", impactScore: 0.6 },
    ];

    // Apply filters
    let filteredMeasures = [...measures];
    if (params.segment && params.segment !== 'all') {
      filteredMeasures = filteredMeasures.filter(m => m.segment === params.segment);
    }
    if (params.obaCategory && params.obaCategory !== 'all') {
      filteredMeasures = filteredMeasures.filter(m => m.obaCategory === params.obaCategory);
    }
    if (params.severity && params.severity !== 'all') {
      filteredMeasures = filteredMeasures.filter(m => m.severity === params.severity);
    }

    // OBA Category breakdown
    const obaCategoryBreakdown: ObaCategoryComparison[] = [
      { category: "Beneficiary Demographics", sub1Quality: 98.2, sub2Quality: 96.8, sub1Passed: 45, sub1Flagged: 8, sub1Failed: 2, sub2Passed: 38, sub2Flagged: 12, sub2Failed: 5, qualityChange: 1.4, trend: "improved" },
      { category: "Beneficiary Eligibility", sub1Quality: 97.5, sub2Quality: 96.9, sub1Passed: 32, sub1Flagged: 6, sub1Failed: 1, sub2Passed: 28, sub2Flagged: 8, sub2Failed: 3, qualityChange: 0.6, trend: "improved" },
      { category: "Utilization", sub1Quality: 96.8, sub2Quality: 94.2, sub1Passed: 28, sub1Flagged: 12, sub1Failed: 4, sub2Passed: 22, sub2Flagged: 15, sub2Failed: 7, qualityChange: 2.6, trend: "improved" },
      { category: "Provider Information", sub1Quality: 94.1, sub2Quality: 95.6, sub1Passed: 18, sub1Flagged: 8, sub1Failed: 6, sub2Passed: 22, sub2Flagged: 6, sub2Failed: 4, qualityChange: -1.5, trend: "worsened" },
      { category: "Provider Enrollment", sub1Quality: 94.5, sub2Quality: 97.8, sub1Passed: 12, sub1Flagged: 5, sub1Failed: 2, sub2Passed: 15, sub2Flagged: 3, sub2Failed: 1, qualityChange: -3.3, trend: "worsened" },
      { category: "Expenditures", sub1Quality: 95.5, sub2Quality: 94.9, sub1Passed: 22, sub1Flagged: 7, sub1Failed: 2, sub2Passed: 20, sub2Flagged: 8, sub2Failed: 3, qualityChange: 0.6, trend: "improved" },
      { category: "File Integrity", sub1Quality: 96.5, sub2Quality: 93.8, sub1Passed: 14, sub1Flagged: 4, sub1Failed: 1, sub2Passed: 11, sub2Flagged: 5, sub2Failed: 3, qualityChange: 2.7, trend: "improved" },
      { category: "Managed Care File", sub1Quality: 99.2, sub2Quality: 98.0, sub1Passed: 18, sub1Flagged: 2, sub1Failed: 0, sub2Passed: 16, sub2Flagged: 3, sub2Failed: 1, qualityChange: 1.2, trend: "improved" },
    ];

    // File Type breakdown
    const fileTypeBreakdown: FileTypeComparison[] = [
      { fileType: "ELG", fileName: "Eligibility", sub1Quality: 97.8, sub2Quality: 96.5, sub1Records: 856432, sub2Records: 842156, sub1Errors: 89, sub2Errors: 156, qualityChange: 1.3, recordChange: 14276, trend: "improved" },
      { fileType: "CIP", fileName: "Claims Inpatient", sub1Quality: 96.2, sub2Quality: 94.8, sub1Records: 234567, sub2Records: 228934, sub1Errors: 145, sub2Errors: 234, qualityChange: 1.4, recordChange: 5633, trend: "improved" },
      { fileType: "CLT", fileName: "Claims Long Term", sub1Quality: 96.8, sub2Quality: 96.1, sub1Records: 145678, sub2Records: 142345, sub1Errors: 78, sub2Errors: 98, qualityChange: 0.7, recordChange: 3333, trend: "improved" },
      { fileType: "COT", fileName: "Claims Other", sub1Quality: 94.8, sub2Quality: 93.5, sub1Records: 567890, sub2Records: 554321, sub1Errors: 312, sub2Errors: 456, qualityChange: 1.3, recordChange: 13569, trend: "improved" },
      { fileType: "CRX", fileName: "Claims Pharmacy", sub1Quality: 96.5, sub2Quality: 93.2, sub1Records: 432156, sub2Records: 425678, sub1Errors: 189, sub2Errors: 367, qualityChange: 3.3, recordChange: 6478, trend: "improved" },
      { fileType: "PRV", fileName: "Provider", sub1Quality: 94.2, sub2Quality: 96.3, sub1Records: 123456, sub2Records: 121234, sub1Errors: 223, sub2Errors: 156, qualityChange: -2.1, recordChange: 2222, trend: "worsened" },
      { fileType: "MCR", fileName: "Managed Care", sub1Quality: 99.2, sub2Quality: 98.0, sub1Records: 45678, sub2Records: 44567, sub1Errors: 12, sub2Errors: 34, qualityChange: 1.2, recordChange: 1111, trend: "improved" },
      { fileType: "TPL", fileName: "Third Party Liability", sub1Quality: 96.5, sub2Quality: 93.8, sub1Records: 34567, sub2Records: 33456, sub1Errors: 64, sub2Errors: 138, qualityChange: 2.7, recordChange: 1111, trend: "improved" },
    ];

    // Top Movers
    const topMovers = {
      improvements: [
        { ruleId: "CRX-002", ruleName: "Days Supply Valid", segment: "CRX", obaCategory: "Utilization", severity: "Medium", changeType: "improvement" as const, previousStatus: "Failed", currentStatus: "Flagged", errorReduction: 78, qualityImpact: 6.3 },
        { ruleId: "CIP-002", ruleName: "DRG Code Valid", segment: "CIP", obaCategory: "Utilization", severity: "High", changeType: "improvement" as const, previousStatus: "Failed", currentStatus: "Flagged", errorReduction: 78, qualityImpact: 4.7 },
        { ruleId: "TPL-002", ruleName: "Coverage Dates Valid", segment: "TPL", obaCategory: "File Integrity", severity: "Medium", changeType: "improvement" as const, previousStatus: "Failed", currentStatus: "Flagged", errorReduction: 67, qualityImpact: 4.7 },
        { ruleId: "ELG-003", ruleName: "Gender Code Valid", segment: "ELG", obaCategory: "Beneficiary Demographics", severity: "Medium", changeType: "improvement" as const, previousStatus: "Failed", currentStatus: "Flagged", errorReduction: 22, qualityImpact: 2.3 },
        { ruleId: "COT-001", ruleName: "Procedure Code Valid", segment: "COT", obaCategory: "Utilization", severity: "High", changeType: "improvement" as const, previousStatus: "Flagged", currentStatus: "Passed", errorReduction: 33, qualityImpact: 1.9 },
      ],
      regressions: [
        { ruleId: "PRV-003", ruleName: "Taxonomy Code Valid", segment: "PRV", obaCategory: "Provider Enrollment", severity: "High", changeType: "regression" as const, previousStatus: "Passed", currentStatus: "Flagged", errorReduction: -44, qualityImpact: -3.3 },
        { ruleId: "PRV-002", ruleName: "Provider Type Required", segment: "PRV", obaCategory: "Provider Information", severity: "High", changeType: "regression" as const, previousStatus: "Flagged", currentStatus: "Failed", errorReduction: -67, qualityImpact: -3.3 },
      ],
    };

    // Impact Analysis
    const impactAnalysis = {
      qualityScoreChange: 1.2,
      recordsChange: 47733,
      errorCountChange: -423,
      primaryDrivers: [
        { category: "Pharmacy Claims", impact: 3.3, description: "Significant improvement in NDC and Days Supply validation" },
        { category: "Utilization", impact: 2.6, description: "Better claim date and procedure code accuracy" },
        { category: "File Integrity", impact: 2.7, description: "Improved TPL coverage date validation" },
        { category: "Provider Data", impact: -2.1, description: "Regression in provider type and taxonomy validation" },
      ],
    };

    return {
      success: true,
      data: {
        measures: filteredMeasures,
        summary: {
          total: filteredMeasures.length,
          improved: filteredMeasures.filter(m => m.trend === 'improved').length,
          worsened: filteredMeasures.filter(m => m.trend === 'worsened').length,
          unchanged: filteredMeasures.filter(m => m.trend === 'unchanged').length,
          new: 1,
          resolved: 2,
        },
        obaCategoryBreakdown,
        fileTypeBreakdown,
        topMovers,
        impactAnalysis,
      } as CompareMeasuresResponse,
    };
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') searchParams.set(key, String(value));
  });

  const response = await fetchWithAuth(`/analytics/compare-measures?${searchParams}`);
  return handleResponse(response);
}

// ============================================
// Health Check
// ============================================

export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.json();
  } catch {
    return { status: "demo", message: "Running in demo mode" };
  }
}

// ============================================
// Errant Records API (Drill-down)
// ============================================

export interface ErrantRecord {
  id: string;
  line_number: number;
  segment_type: string;
  msis_id: string | null;
  claim_id: string | null;
  provider_id: string | null;
  service_date: string | null;
  error_code: string;
  failed_field: string;
  failed_value: string;
  expected_value: string | null;
  severity: string;
  context_fields: Record<string, unknown> | null;
  created_at: string;
}

export interface ErrantRecordsParams {
  page?: number;
  pageSize?: number;
  severity?: string;
  errorCode?: string;
  failedField?: string;
  search?: string;
}

export interface ErrantRecordsResponse {
  measure: {
    id: string;
    rule_name: string;
    errant_count: number;
  };
  records: ErrantRecord[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  filterOptions: {
    errorCodes: string[];
    failedFields: string[];
    severities: string[];
  };
}

export async function getErrantRecords(
  submissionId: string,
  measureId: string,
  params: ErrantRecordsParams = {}
) {
  if (DEMO_MODE) {
    const mockRecords: ErrantRecord[] = Array.from({ length: 25 }, (_, i) => ({
      id: `err-${i + 1}`,
      line_number: 1000 + i * 47,
      segment_type: "ELG00",
      msis_id: `MSIS${String(100000 + i).padStart(8, '0')}`,
      claim_id: null,
      provider_id: null,
      service_date: null,
      error_code: "ERR-001",
      failed_field: "SSN",
      failed_value: "000-00-0000",
      expected_value: "Valid 9-digit SSN",
      severity: i % 3 === 0 ? "Critical" : i % 3 === 1 ? "High" : "Medium",
      context_fields: { state_code: "VA", reporting_month: "202410" },
      created_at: new Date().toISOString(),
    }));

    const pageSize = params.pageSize || 10;
    const page = params.page || 1;
    const startIdx = (page - 1) * pageSize;
    const paged = mockRecords.slice(startIdx, startIdx + pageSize);

    return {
      success: true,
      data: {
        measure: { id: measureId, rule_name: "SSN Format Validation", errant_count: mockRecords.length },
        records: paged,
        pagination: { total: mockRecords.length, page, pageSize, totalPages: Math.ceil(mockRecords.length / pageSize) },
        filterOptions: { errorCodes: ["ERR-001"], failedFields: ["SSN"], severities: ["Critical", "High", "Medium"] },
      } as ErrantRecordsResponse,
    };
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') searchParams.set(key, String(value));
  });

  const queryString = searchParams.toString();
  const response = await fetchWithAuth(
    `/submissions/${submissionId}/measures/${measureId}/errant-records${queryString ? `?${queryString}` : ''}`
  );
  return handleResponse<{ success: boolean; data: ErrantRecordsResponse }>(response);
}
