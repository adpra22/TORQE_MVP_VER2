import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent
} from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import type { FileQualityData } from "./types";

interface FileTypeQualityGridProps {
  fileQualityData: FileQualityData[];
}

export function FileTypeQualityGrid({ fileQualityData }: FileTypeQualityGridProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quality by File Type</CardTitle>
        <CardDescription>Data quality distribution across all 8 T-MSIS file types.</CardDescription>
      </CardHeader>
      <CardContent>
        {fileQualityData.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 justify-items-center">
            {fileQualityData.map(file => {
              const quality = 100 - file.errorRate;
              return (
                <div
                  key={file.fileCode}
                  className="flex flex-col items-center p-4 rounded-lg border bg-card transition-all hover:shadow-md hover:border-primary/30"
                >
                  <ProgressRing
                    value={quality}
                    size={90}
                    strokeWidth={8}
                    label={file.fileCode}
                    showValue={true}
                  />
                  <div className="text-[10px] text-muted-foreground mt-2">
                    {file.errors.toLocaleString()} errors
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No file type data available
          </div>
        )}
      </CardContent>
    </Card>
  );
}
