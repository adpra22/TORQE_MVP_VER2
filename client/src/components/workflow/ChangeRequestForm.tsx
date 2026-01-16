import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Loader2 } from "lucide-react";

type ConfigSection = "measures" | "state_config" | "notifications" | "users";
type Priority = "low" | "normal" | "high" | "urgent";

interface ChangeRequestFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  configSection: ConfigSection;
  configKey?: string;
  currentValue?: any;
  proposedValue: any;
  defaultSummary?: string;
  onSubmit: (data: {
    change_summary: string;
    justification: string;
    priority: Priority;
  }) => Promise<void>;
}

const SECTION_LABELS: Record<ConfigSection, string> = {
  measures: "Measure Thresholds",
  state_config: "State Configuration",
  notifications: "Notification Settings",
  users: "User Roles",
};

const PRIORITY_OPTIONS: { value: Priority; label: string; description: string }[] = [
  { value: "low", label: "Low", description: "Non-urgent, can wait" },
  { value: "normal", label: "Normal", description: "Standard priority" },
  { value: "high", label: "High", description: "Needs attention soon" },
  { value: "urgent", label: "Urgent", description: "Immediate attention required" },
];

export function ChangeRequestForm({
  open,
  onOpenChange,
  configSection,
  configKey,
  currentValue,
  proposedValue,
  defaultSummary = "",
  onSubmit,
}: ChangeRequestFormProps) {
  const [changeSummary, setChangeSummary] = useState(defaultSummary);
  const [justification, setJustification] = useState("");
  const [priority, setPriority] = useState<Priority>("normal");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!changeSummary.trim()) {
      setError("Please provide a summary of the change");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        change_summary: changeSummary,
        justification,
        priority,
      });
      // Reset form
      setChangeSummary("");
      setJustification("");
      setPriority("normal");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatValue = (val: any) => {
    if (val === null || val === undefined) return "N/A";
    if (typeof val === "object") return JSON.stringify(val, null, 2);
    return String(val);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Propose Configuration Change</DialogTitle>
          <DialogDescription>
            Submit a change request for approval. The configuration owner will review your request.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Section & Key Info */}
          <div className="rounded-lg bg-muted/50 p-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Section:</span>
              <span className="font-medium">{SECTION_LABELS[configSection]}</span>
            </div>
            {configKey && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Config Key:</span>
                <span className="font-mono text-xs">{configKey}</span>
              </div>
            )}
          </div>

          {/* Value Comparison */}
          {(currentValue !== undefined || proposedValue !== undefined) && (
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border p-3">
                <Label className="text-xs text-muted-foreground">Current Value</Label>
                <pre className="mt-1 text-sm font-mono whitespace-pre-wrap break-all max-h-20 overflow-auto">
                  {formatValue(currentValue)}
                </pre>
              </div>
              <div className="rounded-lg border border-orange-200 bg-orange-50/50 p-3">
                <Label className="text-xs text-orange-600">Proposed Value</Label>
                <pre className="mt-1 text-sm font-mono whitespace-pre-wrap break-all max-h-20 overflow-auto">
                  {formatValue(proposedValue)}
                </pre>
              </div>
            </div>
          )}

          {/* Change Summary */}
          <div className="space-y-2">
            <Label htmlFor="summary">
              Change Summary <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="summary"
              placeholder="Brief description of what you're changing..."
              value={changeSummary}
              onChange={(e) => setChangeSummary(e.target.value)}
              rows={2}
            />
          </div>

          {/* Justification */}
          <div className="space-y-2">
            <Label htmlFor="justification">Justification</Label>
            <Textarea
              id="justification"
              placeholder="Why is this change needed? (optional)"
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              rows={2}
            />
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <div className="flex items-center gap-2">
                      <span>{opt.label}</span>
                      <span className="text-xs text-muted-foreground">
                        - {opt.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit for Approval
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ChangeRequestForm;
