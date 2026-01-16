import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  CheckCircle2,
  AlertTriangle,
  Loader2,
  XCircle,
  FileText,
  Clock,
  UploadCloud,
  Server,
  HardDrive,
  Copy,
  Info,
  X,
  Trash2,
  RotateCcw,
  ArrowLeft
} from "lucide-react";
import { format, formatDistanceToNow, addMonths, isBefore, isEqual } from "date-fns";
import { getSubmission, submitSubmission, getValidationStatus, triggerValidation, deleteSubmissionFile, resetSubmissionToDraft, type ValidationStatusResponse, type SubmitFileData } from "@/lib/api";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useStateConfig } from "@/hooks/use-state-config";
import { TMSIS_FILE_TYPES } from "@/lib/mockData";
import { ValidationPipeline } from "@/components/ValidationPipeline";
import { MeasureDetailModal } from "@/components/MeasureDetailModal";
import { type ErrantRecord } from "@/lib/mockMeasures";

// Import extracted components
import {
  SubmissionHeader,
  SubmissionSummaryCards,
  ValidationResultsPanel,
  MeasuresTable,
  FileDetailsAccordion,
  InsightsPanel,
  type MeasureResult,
  type SubmissionFile
} from "@/components/submission";

/**
 * Read the first line (header record) from a file
 * Uses FileReader API to read just enough of the file to get the first line
 */
async function readFileHeaderContent(file: globalThis.File): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    // Read first 2KB - should be more than enough for header line
    const blob = file.slice(0, 2048);
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        // Get just the first line
        const firstLine = content.split(/\r?\n/)[0];
        resolve(firstLine || null);
      } else {
        resolve(null);
      }
    };
    reader.onerror = () => resolve(null);
    reader.readAsText(blob);
  });
}

interface Alert {
  id: string;
  alert_type: string;
  severity: string;
  title: string;
  message: string;
  status: string;
  created_at: string;
}

interface SubmissionDetail {
  id: string;
  ticket_number: string;
  state_code: string;
  reporting_period_from: string;
  reporting_period_to: string | null;
  period_display: string;
  environment: string;
  submission_type: string;
  sequence_number: number;
  status: string;
  expected_file_count: number;
  actual_file_count: number;
  total_records: number;
  quality_score: number | null;
  total_measures: number;
  passed_measures: number;
  flagged_measures: number;
  failed_measures: number;
  tmsis_version: string;
  submitted_at: string | null;
  submitted_by_name: string | null;
  notes: string | null;
  created_at: string;
  files: SubmissionFile[];
  alerts: Alert[];
  measureResults: MeasureResult[];
}

type UploadMethod = "direct" | "sas" | "sftp";

interface FileUploadState {
  code: string;
  name: string;
  fullName: string;
  file?: globalThis.File;
  status: "pending" | "selected" | "uploading" | "uploaded" | "error";
  progress: number;
  size?: string;
}

export default function SubmissionDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const { qualityTargetCritical, qualityTargetHigh, qualityTargetExpenditures } = useStateConfig();
  const [submission, setSubmission] = useState<SubmissionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Draft upload state
  const [uploadMethod, setUploadMethod] = useState<UploadMethod>("direct");
  const [draftFiles, setDraftFiles] = useState<FileUploadState[]>(
    TMSIS_FILE_TYPES.map(ft => ({
      code: ft.code,
      name: ft.name,
      fullName: ft.fullName,
      status: "pending" as const,
      progress: 0,
    }))
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation state
  const [validationStatus, setValidationStatus] = useState<ValidationStatusResponse | null>(null);
  const [isLoadingValidation, setIsLoadingValidation] = useState(false);
  const [isRunningValidation, setIsRunningValidation] = useState(false);

  // Multi-month selection state (for date range submissions)
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);

  // Errant records drill-down state
  const [drilldownMeasure, setDrilldownMeasure] = useState<MeasureResult | null>(null);

  // Collapsible sections state - all collapsed by default
  const [filenameValidationOpen, setFilenameValidationOpen] = useState(false);
  const [headerValidationOpen, setHeaderValidationOpen] = useState(false);
  const [dqMeasuresOpen, setDqMeasuresOpen] = useState(false);

  // Submission submitted state - to show success message
  const [submissionSubmitted, setSubmissionSubmitted] = useState<{
    ticketNumber: string;
    stateCode: string;
    environment: string;
    periodDisplay: string;
    fileCount: number;
  } | null>(null);

  // Helper: Get available months between reporting_period_from and reporting_period_to
  const getAvailableMonths = (): { value: string; label: string }[] => {
    if (!submission) return [];

    const fromDate = new Date(submission.reporting_period_from);
    const toDate = submission.reporting_period_to
      ? new Date(submission.reporting_period_to)
      : fromDate;

    const months: { value: string; label: string }[] = [];
    let current = new Date(fromDate.getFullYear(), fromDate.getMonth(), 1);
    const end = new Date(toDate.getFullYear(), toDate.getMonth(), 1);

    while (isBefore(current, end) || isEqual(current, end)) {
      const yearMonth = `${current.getFullYear()}${String(current.getMonth() + 1).padStart(2, '0')}`;
      const label = format(current, 'MMMM yyyy');
      months.push({ value: yearMonth, label });
      current = addMonths(current, 1);
    }

    return months;
  };

  // Check if submission is a date range (multiple months)
  const isDateRange = submission?.reporting_period_to &&
    submission.reporting_period_from !== submission.reporting_period_to;

  // Calculate expected file count based on selected months
  const expectedFileCount = isDateRange
    ? selectedMonths.length * 9
    : 9;

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileSelect = (fileCode: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setDraftFiles(prev =>
        prev.map(f =>
          f.code === fileCode
            ? {
                ...f,
                file: selectedFile,
                status: "selected",
                size: formatFileSize(selectedFile.size),
              }
            : f
        )
      );
    }
  };

  const handleRemoveFile = (fileCode: string) => {
    setDraftFiles(prev =>
      prev.map(f =>
        f.code === fileCode
          ? { ...f, file: undefined, status: "pending", progress: 0, size: undefined }
          : f
      )
    );
  };

  const handleSubmitForProcessing = async () => {
    if (!submission) return;

    // For date range submissions, ensure at least one month is selected
    if (isDateRange && selectedMonths.length === 0) {
      toast({
        title: "No Months Selected",
        description: "Please select at least one month for which you are submitting files.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Collect selected files to pass with the submit request
      const selectedFiles = draftFiles.filter(f => f.status === "selected" && f.file);
      const filesToSubmit: SubmitFileData[] = selectedFiles.map(f => ({
        file_type_code: f.code,
        original_filename: f.file!.name,
        file_size: f.file!.size,
      }));

      // Submit with file metadata and selected months - files are created in the same transaction
      await submitSubmission(
        submission.id,
        filesToSubmit.length > 0 ? filesToSubmit : undefined,
        isDateRange ? selectedMonths : undefined
      );

      // Calculate file count
      const totalFileCount = filesToSubmit.length > 0
        ? filesToSubmit.length
        : (submission.files || []).length;

      // Show the submission submitted success view
      setSubmissionSubmitted({
        ticketNumber: submission.ticket_number,
        stateCode: submission.state_code,
        environment: submission.environment,
        periodDisplay: submission.period_display,
        fileCount: totalFileCount,
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to submit for processing",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmUpload = async () => {
    // For SAS/SFTP, just mark as confirmed and submit for processing
    await handleSubmitForProcessing();
  };

  // Fetch validation status
  const fetchValidationStatus = async (submissionId: string) => {
    try {
      setIsLoadingValidation(true);
      const response = await getValidationStatus(submissionId);
      if (response.success && response.data) {
        setValidationStatus(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch validation status:', err);
    } finally {
      setIsLoadingValidation(false);
    }
  };

  // Run validation pipeline
  const handleRunValidation = async () => {
    if (!submission) return;

    setIsRunningValidation(true);
    try {
      const response = await triggerValidation(submission.id) as { success: boolean; data: ValidationStatusResponse; message: string };
      if (response.success) {
        setValidationStatus(response.data);
        toast({
          title: response.data.status === 'passed' ? "Validation Passed" :
                 response.data.status === 'warning' ? "Validation Completed with Warnings" :
                 "Validation Failed",
          description: response.data.status === 'passed'
            ? "All validation checks passed. Ready for DQ processing."
            : response.data.status === 'warning'
            ? "Some validation checks have warnings. Review before proceeding."
            : "Validation failed. Please fix the issues and try again.",
          variant: response.data.status === 'failed' ? "destructive" : "default",
        });
        // Refresh submission data
        const subResponse = await getSubmission(submission.id) as { success: boolean; data: SubmissionDetail };
        if (subResponse.success) {
          setSubmission(subResponse.data);
        }
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to run validation",
        variant: "destructive",
      });
    } finally {
      setIsRunningValidation(false);
    }
  };

  // Re-run validation with replacement files
  const handleRerunWithReplacements = async () => {
    if (!submission) return;

    setIsRunningValidation(true);
    try {
      // Check if there are replacement files to submit
      const replacementFiles = draftFiles.filter(f => f.status === "selected" && f.file);

      if (replacementFiles.length > 0) {
        // Delete old files that are being replaced, then add new ones
        for (const replacement of replacementFiles) {
          // Find the existing file with this type
          const existingFile = (submission.files || []).find(f => f.file_type_code === replacement.code);
          if (existingFile) {
            await deleteSubmissionFile(submission.id, existingFile.id);
          }
        }

        // Now submit the replacement files using a custom API call
        // Read header content from each file for validation
        const filesToSubmit: SubmitFileData[] = await Promise.all(
          replacementFiles.map(async (f) => {
            const headerContent = await readFileHeaderContent(f.file!);
            return {
              file_type_code: f.code,
              original_filename: f.file!.name,
              file_size: f.file!.size,
              header_content: headerContent || undefined,
            };
          })
        );

        // Add the replacement files
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/submissions/${submission.id}/files`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('torch_token')}`,
          },
          body: JSON.stringify({ files: filesToSubmit }),
        });

        if (!response.ok) {
          throw new Error('Failed to upload replacement files');
        }

        // Clear replacement file states
        setDraftFiles(prev => prev.map(f => ({
          ...f,
          file: undefined,
          status: "pending" as const,
          progress: 0,
          size: undefined,
        })));
      }

      // Now run validation
      const validationResponse = await triggerValidation(submission.id) as { success: boolean; data: ValidationStatusResponse; message: string };
      if (validationResponse.success) {
        setValidationStatus(validationResponse.data);
        toast({
          title: validationResponse.data.status === 'passed' ? "Validation Passed" :
                 validationResponse.data.status === 'warning' ? "Validation Completed with Warnings" :
                 "Validation Failed",
          description: validationResponse.data.status === 'passed'
            ? "All validation checks passed. Ready for DQ processing."
            : validationResponse.data.status === 'warning'
            ? "Some validation checks have warnings. Review before proceeding."
            : "Validation failed. Please fix the remaining issues.",
          variant: validationResponse.data.status === 'failed' ? "destructive" : "default",
        });
        // Refresh submission data
        const subResponse = await getSubmission(submission.id) as { success: boolean; data: SubmissionDetail };
        if (subResponse.success) {
          setSubmission(subResponse.data);
        }
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to re-run validation",
        variant: "destructive",
      });
    } finally {
      setIsRunningValidation(false);
    }
  };

  // Delete a file from the submission
  const handleDeleteFile = async (fileId: string, fileName: string) => {
    if (!submission) return;

    if (!confirm(`Are you sure you want to delete "${fileName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteSubmissionFile(submission.id, fileId);
      toast({
        title: "File Deleted",
        description: `"${fileName}" has been removed from the submission.`,
      });
      // Refresh submission data
      const response = await getSubmission(submission.id) as { success: boolean; data: SubmissionDetail };
      if (response.success) {
        setSubmission(response.data);
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to delete file",
        variant: "destructive",
      });
    }
  };

  // Reset submission back to draft to allow re-uploading files
  const handleResetToDraft = async () => {
    if (!submission) return;

    if (!confirm("This will reset the submission back to draft status. You'll be able to modify files and resubmit. Continue?")) {
      return;
    }

    try {
      const response = await resetSubmissionToDraft(submission.id) as { success: boolean; message: string };
      if (response.success) {
        toast({
          title: "Reset to Draft",
          description: response.message || "Submission has been reset to draft. You can now modify files.",
        });
        // Clear validation status
        setValidationStatus(null);
        // Refresh full submission data to get files, alerts, etc.
        const subResponse = await getSubmission(submission.id) as { success: boolean; data: SubmissionDetail };
        if (subResponse.success) {
          setSubmission(subResponse.data);
        }
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to reset submission",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    async function fetchSubmission() {
      if (!id) return;

      try {
        setIsLoading(true);
        const response = await getSubmission(id) as { success: boolean; data: SubmissionDetail };

        if (response.success) {
          setSubmission(response.data);
          // Fetch validation status for processing/submitted/validating submissions
          if (['submitted', 'processing', 'validating', 'validation_failed'].includes(response.data.status)) {
            fetchValidationStatus(response.data.id);
          }
        } else {
          setError('Submission not found');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load submission');
      } finally {
        setIsLoading(false);
      }
    }

    fetchSubmission();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <XCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold">Submission Not Found</h2>
        <p className="text-muted-foreground mt-2">{error || `The submission "${id}" could not be found.`}</p>
        <Link href="/submissions">
          <Button className="mt-4">Back to Submissions</Button>
        </Link>
      </div>
    );
  }

  // If submission was submitted, show success message
  if (submissionSubmitted) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <Card className="border-blue-200 bg-blue-50/30">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
              <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
            </div>
            <CardTitle className="text-2xl text-blue-800">Files Submitted</CardTitle>
            <CardDescription className="text-blue-700">
              Pre-validation is now in progress
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-white rounded-lg border border-blue-200 p-4">
              <div className="text-sm text-muted-foreground mb-1">Ticket Number</div>
              <div className="text-2xl font-bold font-mono text-blue-700">{submissionSubmitted.ticketNumber}</div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-white rounded-lg border p-3">
                <div className="text-muted-foreground mb-1">State</div>
                <div className="font-medium">{submissionSubmitted.stateCode}</div>
              </div>
              <div className="bg-white rounded-lg border p-3">
                <div className="text-muted-foreground mb-1">Environment</div>
                <div className="font-medium">{submissionSubmitted.environment}</div>
              </div>
              <div className="bg-white rounded-lg border p-3">
                <div className="text-muted-foreground mb-1">Reporting Period</div>
                <div className="font-medium">{submissionSubmitted.periodDisplay}</div>
              </div>
              <div className="bg-white rounded-lg border p-3">
                <div className="text-muted-foreground mb-1">Files Submitted</div>
                <div className="font-medium">{submissionSubmitted.fileCount} file(s)</div>
              </div>
            </div>

            {/* Validation Steps */}
            <div className="bg-white rounded-lg border p-4">
              <div className="text-sm font-medium mb-3">Validation Pipeline</div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center">
                    <Loader2 className="h-3 w-3 text-blue-600 animate-spin" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">File Completeness Check</div>
                    <div className="text-xs text-muted-foreground">Verifying all required files are present</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-gray-100 flex items-center justify-center">
                    <Clock className="h-3 w-3 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-muted-foreground">Filename Validation</div>
                    <div className="text-xs text-muted-foreground">Checking naming convention compliance</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-gray-100 flex items-center justify-center">
                    <Clock className="h-3 w-3 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-muted-foreground">Header Record Validation</div>
                    <div className="text-xs text-muted-foreground">Validating header content matches submission</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <Info className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <div className="font-medium">What happens next?</div>
                <div className="mt-1">
                  Your files are being validated. This typically takes 1-2 minutes.
                  Check the submissions list to monitor progress. If validation fails,
                  you'll be able to view the errors and resubmit corrected files.
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-center gap-4 border-t pt-6">
            <Link href="/submissions">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Submissions
              </Button>
            </Link>
            <Link href={`/submissions/${submissionSubmitted.ticketNumber}`}>
              <Button onClick={() => setSubmissionSubmitted(null)}>
                <FileText className="h-4 w-4 mr-2" />
                View Submission Status
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const isProcessing = submission.status === "processing" || submission.status === "submitted";
  const isInValidationPhase = submission.status === "validating" || submission.status === "validation_failed";

  return (
    <div className="space-y-6">
      {/* Header */}
      <SubmissionHeader
        ticketNumber={submission.ticket_number}
        tmsisVersion={submission.tmsis_version}
        status={submission.status}
        periodDisplay={submission.period_display}
        stateCode={submission.state_code}
        submittedAt={submission.submitted_at}
        createdAt={submission.created_at}
        qualityScore={submission.quality_score}
        qualityTargetCritical={qualityTargetCritical}
        qualityTargetHigh={qualityTargetHigh}
        qualityTargetExpenditures={qualityTargetExpenditures}
      />

      {/* Validation Pipeline - Show for submitted/processing/validating/validation_failed submissions */}
      {(isProcessing || submission.status === "validating" || submission.status === "validation_failed") && (
        <ValidationPipeline
          validationStatus={validationStatus}
          isLoading={isLoadingValidation}
          onRunValidation={handleRunValidation}
          isRunningValidation={isRunningValidation}
        />
      )}

      {/* Validation Failed Actions - Show files with status and allow replacement */}
      {submission.status === "validation_failed" && (
        <Card className="border-red-200 bg-red-50/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <XCircle className="h-5 w-5" />
              Validation Failed - Fix and Resubmit
            </CardTitle>
            <CardDescription>
              Some files have validation issues. Replace the files with errors and re-run validation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Files with validation status */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Files ({(submission.files || []).length})</Label>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    Passed
                  </span>
                  <span className="flex items-center gap-1">
                    <XCircle className="h-3 w-3 text-red-500" />
                    Failed
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {(submission.files || []).map((file) => {
                  // Check if this file has validation errors from validationStatus
                  const fileValidation = validationStatus?.file_validations?.find(
                    fv => fv.file_id === file.id || fv.file_type_code === file.file_type_code
                  );
                  const hasPrimaryErrors = fileValidation?.primary?.status === 'failed';
                  const hasSecondaryErrors = fileValidation?.secondary?.status === 'failed';
                  const hasErrors = hasPrimaryErrors || hasSecondaryErrors;
                  const hasWarnings = fileValidation?.primary?.status === 'warning' || fileValidation?.secondary?.status === 'warning';

                  // Get replacement file state
                  const replacementFile = draftFiles.find(df => df.code === file.file_type_code);
                  const hasReplacement = replacementFile?.status === "selected";

                  return (
                    <div
                      key={file.id}
                      className={`p-3 bg-white border rounded-lg ${
                        hasErrors ? "border-red-200" : hasWarnings ? "border-amber-200" : "border-emerald-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {hasErrors ? (
                            <XCircle className="h-5 w-5 text-red-500" />
                          ) : hasWarnings ? (
                            <AlertTriangle className="h-5 w-5 text-amber-500" />
                          ) : (
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          )}
                          <Badge variant="outline" className="font-mono font-bold">
                            {file.file_type_code}
                          </Badge>
                          <div>
                            <div className="text-sm font-medium">
                              {hasReplacement ? (
                                <span className="text-blue-600">
                                  {replacementFile?.file?.name} (replacement)
                                </span>
                              ) : (
                                file.original_filename || file.tmsis_filename
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {file.record_count?.toLocaleString() || 0} records
                              {hasErrors && fileValidation?.primary?.checks && (
                                <span className="ml-2 text-red-500">
                                  • {fileValidation.primary.checks.filter(c => c.status === 'failed').map(c => c.rule_name).join(', ')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {hasErrors && (
                            <>
                              {hasReplacement ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-muted-foreground hover:text-red-600"
                                  onClick={() => handleRemoveFile(file.file_type_code)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              ) : (
                                <Label htmlFor={`replace-${file.file_type_code}`} className="cursor-pointer">
                                  <Button variant="outline" size="sm" className="gap-1" asChild>
                                    <span>
                                      <UploadCloud className="h-3 w-3" />
                                      Replace
                                    </span>
                                  </Button>
                                  <Input
                                    id={`replace-${file.file_type_code}`}
                                    type="file"
                                    accept=".csv,.xml,.json,.txt"
                                    className="hidden"
                                    onChange={(e) => handleFileSelect(file.file_type_code, e)}
                                  />
                                </Label>
                              )}
                            </>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDeleteFile(file.id, file.original_filename || file.tmsis_filename)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Summary of replacements */}
            {draftFiles.some(f => f.status === "selected") && (
              <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <strong>{draftFiles.filter(f => f.status === "selected").length} file(s)</strong> ready to replace.
                  Click "Re-run Validation" to submit the replacements.
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="border-t pt-4 flex justify-between">
            <Button
              variant="outline"
              onClick={handleResetToDraft}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reset to Draft
            </Button>
            <Button
              onClick={handleRerunWithReplacements}
              disabled={isRunningValidation || (submission.files || []).length === 0}
              className="gap-2"
            >
              {isRunningValidation ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {isRunningValidation ? "Validating..." : "Re-run Validation"}
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Draft Upload Section */}
      {submission.status === "draft" && (
        <Card className="border-blue-200 bg-blue-50/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UploadCloud className="h-5 w-5 text-blue-600" />
              Upload Files to Complete Submission
            </CardTitle>
            <CardDescription>
              This submission is saved as a draft. Upload your T-MSIS files to proceed with processing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Upload Method Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Upload Method</Label>
              <RadioGroup
                value={uploadMethod}
                onValueChange={(v) => setUploadMethod(v as UploadMethod)}
                className="grid grid-cols-3 gap-3"
              >
                <div>
                  <RadioGroupItem value="direct" id="draft-direct" className="peer sr-only" />
                  <Label
                    htmlFor="draft-direct"
                    className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <UploadCloud className="h-5 w-5 mb-1 text-orange-600" />
                    <span className="text-sm font-medium">Direct Upload</span>
                    <span className="text-xs text-muted-foreground">&lt; 5GB</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="sas" id="draft-sas" className="peer sr-only" />
                  <Label
                    htmlFor="draft-sas"
                    className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <HardDrive className="h-5 w-5 mb-1 text-purple-600" />
                    <span className="text-sm font-medium">SAS URL</span>
                    <span className="text-xs text-muted-foreground">Large files</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="sftp" id="draft-sftp" className="peer sr-only" />
                  <Label
                    htmlFor="draft-sftp"
                    className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <Server className="h-5 w-5 mb-1 text-emerald-600" />
                    <span className="text-sm font-medium">SFTP</span>
                    <span className="text-xs text-muted-foreground">Automated</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Month Selection for Date Range Submissions */}
            {isDateRange && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">
                    Select Months to Submit
                    <span className="text-muted-foreground font-normal ml-2">
                      (9 files expected per month)
                    </span>
                  </Label>
                  <Badge variant="outline" className="font-mono">
                    {selectedMonths.length} month(s) x 9 = {expectedFileCount} files expected
                  </Badge>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {getAvailableMonths().map((month) => {
                    const isSelected = selectedMonths.includes(month.value);
                    return (
                      <div
                        key={month.value}
                        onClick={() => {
                          setSelectedMonths(prev =>
                            isSelected
                              ? prev.filter(m => m !== month.value)
                              : [...prev, month.value].sort()
                          );
                        }}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-muted-foreground/50"
                        }`}
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) => {
                            setSelectedMonths(prev =>
                              checked
                                ? [...prev, month.value].sort()
                                : prev.filter(m => m !== month.value)
                            );
                          }}
                        />
                        <div className="flex-1">
                          <div className="font-medium text-sm">{month.label}</div>
                          <div className="text-xs text-muted-foreground font-mono">{month.value}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {selectedMonths.length > 0 && (
                  <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-800">
                      <strong>Selected months:</strong> {selectedMonths.map(m => {
                        const month = getAvailableMonths().find(am => am.value === m);
                        return month?.label || m;
                      }).join(', ')}
                      <br />
                      <span className="text-blue-600">
                        File naming convention: Files should have period {selectedMonths.length === 1
                          ? selectedMonths[0]
                          : `matching one of: ${selectedMonths.join(', ')}`
                        } in the filename (e.g., P_NC_CE_{selectedMonths[0]}_01.txt)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Direct Upload */}
            {uploadMethod === "direct" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-2">
                  {draftFiles.map((file) => (
                    <div
                      key={file.code}
                      className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                        file.status === "selected" || file.status === "uploaded"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground/50"
                      }`}
                    >
                      <div className="h-8 w-8 rounded bg-secondary flex items-center justify-center shrink-0">
                        <span className="font-bold text-xs">{file.code}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">{file.fullName}</div>
                        {file.status === "selected" && file.file && (
                          <div className="text-xs text-muted-foreground">
                            {file.file.name} ({file.size})
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {file.status === "selected" ? (
                          <>
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">
                              <CheckCircle2 className="h-3 w-3 mr-1" /> Selected
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => handleRemoveFile(file.code)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </>
                        ) : (
                          <Label htmlFor={`draft-file-${file.code}`} className="cursor-pointer">
                            <Button variant="outline" size="sm" asChild>
                              <span className="text-xs">Select</span>
                            </Button>
                            <Input
                              id={`draft-file-${file.code}`}
                              type="file"
                              accept=".csv,.xml,.json,.txt"
                              className="hidden"
                              onChange={(e) => handleFileSelect(file.code, e)}
                            />
                          </Label>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-sm text-muted-foreground text-center">
                  {draftFiles.filter(f => f.status === "selected").length} of {draftFiles.length} files selected
                </div>
              </div>
            )}

            {/* SAS URL Upload */}
            {uploadMethod === "sas" && (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">SAS URL</Label>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 h-7"
                      onClick={() => {
                        navigator.clipboard.writeText(`https://tmsisstore.blob.core.windows.net/uploads/${submission.ticket_number}`);
                        toast({ title: "Copied!", description: "SAS URL copied to clipboard." });
                      }}
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </Button>
                  </div>
                  <code className="block p-2 bg-background rounded border text-xs break-all font-mono">
                    https://tmsisstore.blob.core.windows.net/uploads/{submission.ticket_number}?sp=racwdl&st=...
                  </code>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    URL expires in 24 hours
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    Upload your files using Azure Storage Explorer or AzCopy, then click "Confirm Upload Complete" below.
                  </div>
                </div>
              </div>
            )}

            {/* SFTP Upload */}
            {uploadMethod === "sftp" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-muted rounded-lg">
                    <Label className="text-xs text-muted-foreground">Host</Label>
                    <div className="font-mono text-sm mt-1">sftp.tmsis-dq.state.gov</div>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <Label className="text-xs text-muted-foreground">Directory</Label>
                    <div className="font-mono text-sm mt-1">/incoming/{submission.ticket_number}/</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <Info className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div className="text-sm text-emerald-800">
                    Upload files to the directory above, then click "Confirm Upload Complete" to begin processing.
                  </div>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="border-t pt-4">
            <div className="flex justify-end gap-3 w-full">
              {uploadMethod === "direct" ? (
                <Button
                  onClick={handleSubmitForProcessing}
                  disabled={isSubmitting || draftFiles.filter(f => f.status === "selected").length === 0}
                  className="gap-2"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                  {isSubmitting ? "Submitting..." : "Upload & Submit for Processing"}
                </Button>
              ) : (
                <Button
                  onClick={handleConfirmUpload}
                  disabled={isSubmitting}
                  className="gap-2"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  {isSubmitting ? "Submitting..." : "Confirm Upload Complete"}
                </Button>
              )}
            </div>
          </CardFooter>
        </Card>
      )}

      {/* Main Stats Row - Hide during validation phase */}
      {!isInValidationPhase && (
        <SubmissionSummaryCards
          qualityScore={submission.quality_score}
          totalRecords={submission.total_records}
          fileCount={submission.actual_file_count || (submission.files || []).length || submission.expected_file_count || 9}
          failedMeasures={submission.failed_measures}
          flaggedMeasures={submission.flagged_measures}
        />
      )}

      {/* Measure Detail Modal */}
      <MeasureDetailModal
        isOpen={!!drilldownMeasure}
        onClose={() => setDrilldownMeasure(null)}
        measure={drilldownMeasure}
      />

      {/* Main Content Tabs - Hide during validation phase */}
      {!isInValidationPhase && (
        <Card>
          <Tabs defaultValue="overview" className="w-full">
            <CardHeader className="pb-0">
              <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-auto p-0 space-x-6">
                <TabsTrigger
                  value="overview"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-3"
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger
                  value="files"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-3"
                >
                  Files ({(submission.files || []).length})
                </TabsTrigger>
                <TabsTrigger
                  value="measures"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-3"
                >
                  DQ Measures ({submission.measureResults?.length || 0})
                </TabsTrigger>
                <TabsTrigger
                  value="insights"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 py-3"
                >
                  Insights
                </TabsTrigger>
              </TabsList>
            </CardHeader>
            <CardContent className="pt-6">
              {/* OVERVIEW TAB */}
              <TabsContent value="overview" className="mt-0 space-y-6">
                <ValidationResultsPanel
                  stateCode={submission.state_code}
                  totalRecords={submission.total_records}
                  totalMeasures={submission.total_measures}
                  passedMeasures={submission.passed_measures}
                  flaggedMeasures={submission.flagged_measures}
                  failedMeasures={submission.failed_measures}
                  filenameValidationOpen={filenameValidationOpen}
                  setFilenameValidationOpen={setFilenameValidationOpen}
                  headerValidationOpen={headerValidationOpen}
                  setHeaderValidationOpen={setHeaderValidationOpen}
                  dqMeasuresOpen={dqMeasuresOpen}
                  setDqMeasuresOpen={setDqMeasuresOpen}
                />

                {/* Notes */}
                {submission.notes && (
                  <div className="space-y-4">
                    <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Notes</h3>
                    <div className="border rounded-lg p-4">
                      <p className="text-sm">{submission.notes}</p>
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* FILES TAB */}
              <TabsContent value="files" className="mt-0">
                <FileDetailsAccordion files={submission.files || []} />
              </TabsContent>

              {/* MEASURES TAB */}
              <TabsContent value="measures" className="mt-0">
                <MeasuresTable
                  measureResults={submission.measureResults || []}
                  onMeasureClick={(measure) => setDrilldownMeasure(measure)}
                />
              </TabsContent>

              {/* INSIGHTS TAB */}
              <TabsContent value="insights" className="mt-0">
                <InsightsPanel />
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      )}
    </div>
  );
}
