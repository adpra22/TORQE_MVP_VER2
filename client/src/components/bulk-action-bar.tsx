import { Button } from "@/components/ui/button";
import { Download, GitCompare, Archive, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface BulkActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  onExport?: () => void;
  onCompare?: () => void;
  onArchive?: () => void;
  className?: string;
}

export function BulkActionBar({
  selectedCount,
  onClearSelection,
  onExport,
  onCompare,
  onArchive,
  className,
}: BulkActionBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 transform transition-all duration-300 ease-out",
        selectedCount > 0 ? "translate-y-0" : "translate-y-full",
        className
      )}
    >
      <div className="bg-primary text-primary-foreground shadow-lg border-t">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Selection count */}
            <div className="flex items-center gap-3">
              <span className="font-medium">
                {selectedCount} {selectedCount === 1 ? "item" : "items"} selected
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearSelection}
                className="text-primary-foreground hover:text-primary-foreground/80 hover:bg-primary-foreground/10 gap-1.5"
              >
                <X className="h-4 w-4" />
                Clear
              </Button>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={onExport}
                className="gap-1.5"
              >
                <Download className="h-4 w-4" />
                Export Selected
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={onCompare}
                disabled={selectedCount < 2}
                className="gap-1.5"
              >
                <GitCompare className="h-4 w-4" />
                Compare
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={onArchive}
                disabled
                className="gap-1.5 opacity-50 cursor-not-allowed"
              >
                <Archive className="h-4 w-4" />
                Archive
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
