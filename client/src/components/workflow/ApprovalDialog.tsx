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
import { AlertCircle, CheckCircle2, XCircle, Loader2 } from "lucide-react";

type ActionType = "approve" | "reject";

interface ApprovalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actionType: ActionType;
  requestSummary: string;
  onConfirm: (notes: string) => Promise<void>;
}

export function ApprovalDialog({
  open,
  onOpenChange,
  actionType,
  requestSummary,
  onConfirm,
}: ApprovalDialogProps) {
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isApprove = actionType === "approve";
  const Icon = isApprove ? CheckCircle2 : XCircle;
  const iconColor = isApprove ? "text-green-600" : "text-red-600";
  const title = isApprove ? "Approve Change Request" : "Reject Change Request";
  const buttonText = isApprove ? "Approve" : "Reject";
  const buttonVariant = isApprove ? "default" : "destructive";

  const handleConfirm = async () => {
    if (!isApprove && !notes.trim()) {
      setError("Please provide a reason for rejection");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onConfirm(notes);
      setNotes("");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process request");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon className={`h-5 w-5 ${iconColor}`} />
            {title}
          </DialogTitle>
          <DialogDescription>
            {isApprove
              ? "Approve this configuration change request. The change will be applied after approval."
              : "Reject this configuration change request. Please provide a reason."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Request Summary */}
          <div className="rounded-lg bg-muted/50 p-3">
            <Label className="text-xs text-muted-foreground">Change Request</Label>
            <p className="mt-1 text-sm font-medium">{requestSummary}</p>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">
              {isApprove ? "Notes (optional)" : "Rejection Reason"}
              {!isApprove && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Textarea
              id="notes"
              placeholder={
                isApprove
                  ? "Add any notes for the requester..."
                  : "Explain why this change is being rejected..."
              }
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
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
          <Button
            variant={buttonVariant as any}
            onClick={handleConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {buttonText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ApprovalDialog;
