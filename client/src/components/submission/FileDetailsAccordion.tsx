import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  CheckCircle2,
  Loader2,
  XCircle,
  FileText,
  Clock
} from "lucide-react";

export interface SubmissionFile {
  id: string;
  file_type_code: string;
  file_type_name: string;
  file_type_full_name: string;
  original_filename: string;
  tmsis_filename: string;
  file_size: number;
  status: string;
  record_count: number;
  errors_critical: number;
  errors_high: number;
  errors_medium: number;
  errors_low: number;
  uploaded_at: string;
}

interface FileDetailsAccordionProps {
  files: SubmissionFile[];
}

export function FileDetailsAccordion({ files }: FileDetailsAccordionProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case "processing":
      case "submitted": return <Loader2 className="h-4 w-4 text-orange-500 animate-spin" />;
      case "validating": return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case "validation_failed":
      case "failed": return <XCircle className="h-4 w-4 text-red-500" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  if (!files || files.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No files uploaded yet</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted/50">
          <TableHead className="w-[60px]">Type</TableHead>
          <TableHead className="min-w-[200px]">Filename</TableHead>
          <TableHead>Description</TableHead>
          <TableHead className="text-right">Records</TableHead>
          <TableHead className="text-right">Size</TableHead>
          <TableHead className="text-right">Issues</TableHead>
          <TableHead className="w-[100px]">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {files.map(file => {
          const fileIssues = (file.errors_critical || 0) + (file.errors_high || 0) +
                             (file.errors_medium || 0) + (file.errors_low || 0);
          return (
            <TableRow key={file.id}>
              <TableCell>
                <Badge variant="outline" className="font-mono text-xs font-bold">
                  {file.file_type_code}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="font-mono text-sm">{file.original_filename || file.tmsis_filename}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">
                  {file.file_type_name}
                </div>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">{file.file_type_full_name}</TableCell>
              <TableCell className="text-right font-mono text-sm">{(file.record_count || 0).toLocaleString()}</TableCell>
              <TableCell className="text-right text-sm text-muted-foreground">
                {file.file_size ? `${(file.file_size / 1024 / 1024).toFixed(2)} MB` : '\u2014'}
              </TableCell>
              <TableCell className="text-right">
                {fileIssues > 0 ? (
                  <div>
                    <span className="text-red-600 font-medium">{fileIssues}</span>
                    {(file.errors_critical || 0) > 0 && (
                      <div className="text-[10px] text-red-500">{file.errors_critical} critical</div>
                    )}
                  </div>
                ) : (
                  <span className="text-muted-foreground">0</span>
                )}
              </TableCell>
              <TableCell>
                <span className={`flex items-center gap-1 text-sm capitalize ${
                  file.status === "completed" ? "text-emerald-600" :
                  file.status === "processing" ? "text-orange-600" :
                  file.status === "failed" ? "text-red-600" :
                  "text-muted-foreground"
                }`}>
                  {getStatusIcon(file.status)}
                  {file.status}
                </span>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
