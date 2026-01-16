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
import { Input } from "@/components/ui/input";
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

type IncidentSeverity = "Critical" | "High" | "Medium" | "Low";
type IncidentCategory = "data_quality" | "system_error" | "etl_issue" | "source_system" | "other";

interface IncidentFormData {
  title: string;
  description: string;
  category: IncidentCategory;
  severity: IncidentSeverity;
  priority: string;
  assigned_to?: string;
  due_date?: string;
  measure_id?: string;
  file_type?: string;
  oba_category?: string;
}

interface IncidentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: IncidentFormData) => Promise<void>;
  initialData?: Partial<IncidentFormData>;
  measureContext?: {
    measure_id: string;
    file_type: string;
    oba_category?: string;
    measure_value?: number;
    errant_record_count?: number;
  };
  users?: { id: string; name: string }[];
}

const CATEGORIES: { value: IncidentCategory; label: string }[] = [
  { value: "data_quality", label: "Data Quality Issue" },
  { value: "system_error", label: "System Error" },
  { value: "etl_issue", label: "ETL/Pipeline Issue" },
  { value: "source_system", label: "Source System Issue" },
  { value: "other", label: "Other" },
];

const SEVERITIES: IncidentSeverity[] = ["Critical", "High", "Medium", "Low"];
const PRIORITIES = ["urgent", "high", "normal", "low"];

export function IncidentForm({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  measureContext,
  users = [],
}: IncidentFormProps) {
  const [formData, setFormData] = useState<IncidentFormData>({
    title: initialData?.title || "",
    description: initialData?.description || "",
    category: initialData?.category || "data_quality",
    severity: initialData?.severity || "Medium",
    priority: initialData?.priority || "normal",
    assigned_to: initialData?.assigned_to,
    due_date: initialData?.due_date,
    measure_id: measureContext?.measure_id || initialData?.measure_id,
    file_type: measureContext?.file_type || initialData?.file_type,
    oba_category: measureContext?.oba_category || initialData?.oba_category,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setError("Title is required");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit(formData);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create incident");
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = <K extends keyof IncidentFormData>(
    field: K,
    value: IncidentFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Create Incident</DialogTitle>
          <DialogDescription>
            Create a new incident to track and resolve this issue.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
          {/* Measure Context */}
          {measureContext && (
            <div className="rounded-lg bg-muted/50 p-3 space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Measure:</span>
                <code className="font-mono">{measureContext.measure_id}</code>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">File Type:</span>
                <span>{measureContext.file_type}</span>
              </div>
              {measureContext.measure_value !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Value:</span>
                  <span>{(measureContext.measure_value * 100).toFixed(1)}%</span>
                </div>
              )}
              {measureContext.errant_record_count !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Errant Records:</span>
                  <span>{measureContext.errant_record_count.toLocaleString()}</span>
                </div>
              )}
            </div>
          )}

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">
              Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              placeholder="Brief description of the issue..."
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Detailed description of the issue, impact, and any relevant context..."
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={3}
            />
          </div>

          {/* Category & Severity */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={formData.category}
                onValueChange={(v) => updateField("category", v as IncidentCategory)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Severity</Label>
              <Select
                value={formData.severity}
                onValueChange={(v) => updateField("severity", v as IncidentSeverity)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEVERITIES.map((sev) => (
                    <SelectItem key={sev} value={sev}>
                      {sev}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Priority & Assignment */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(v) => updateField("priority", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((pri) => (
                    <SelectItem key={pri} value={pri}>
                      {pri.charAt(0).toUpperCase() + pri.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Assign To</Label>
              <Select
                value={formData.assigned_to || "unassigned"}
                onValueChange={(v) => updateField("assigned_to", v === "unassigned" ? undefined : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select user..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Due Date */}
          <div className="space-y-2">
            <Label htmlFor="due_date">Due Date</Label>
            <Input
              id="due_date"
              type="date"
              value={formData.due_date || ""}
              onChange={(e) => updateField("due_date", e.target.value || undefined)}
            />
          </div>

          {/* Error */}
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
            Create Incident
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default IncidentForm;
