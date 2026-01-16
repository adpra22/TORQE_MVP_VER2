import { useState } from "react";
import { Link } from "wouter";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  ChevronLeft,
  RefreshCw,
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  GitBranch,
  FileSpreadsheet,
  ArrowRight,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Mock data for demo - in production this would come from actual comparison
const MOCK_UPDATES = [
  { measureId: "ALL2.5", field: "Compliance Upper", oldValue: "0.95", newValue: "1.0", type: "modified" },
  { measureId: "FFS10.1", field: "Inferential Lower", oldValue: "0.15", newValue: "0.20", type: "modified" },
  { measureId: "ELG-101", field: "New Measure", oldValue: null, newValue: "Added", type: "added" },
  { measureId: "ALL35.2", field: "Active Ind", oldValue: "Y", newValue: "N", type: "modified" },
];

export default function AdminCMSSync() {
  const { toast } = useToast();
  const [isChecking, setIsChecking] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [updateAvailable, setUpdateAvailable] = useState<boolean | null>(null);
  const [changes, setChanges] = useState<typeof MOCK_UPDATES>([]);

  const checkForUpdates = async () => {
    setIsChecking(true);

    // Simulate checking GitHub for updates
    await new Promise(resolve => setTimeout(resolve, 2000));

    // For demo, randomly show updates available or not
    const hasUpdates = Math.random() > 0.3;
    setUpdateAvailable(hasUpdates);
    setLastChecked(new Date());
    setChanges(hasUpdates ? MOCK_UPDATES : []);
    setIsChecking(false);

    toast({
      title: hasUpdates ? "Updates Available" : "Up to Date",
      description: hasUpdates
        ? `Found ${MOCK_UPDATES.length} changes in CMS measures`
        : "Your measures are in sync with CMS",
    });
  };

  const syncUpdates = async () => {
    setIsSyncing(true);

    // Simulate syncing
    await new Promise(resolve => setTimeout(resolve, 3000));

    setIsSyncing(false);
    setUpdateAvailable(false);
    setChanges([]);

    toast({
      title: "Sync Complete",
      description: "CMS measures have been updated successfully",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header with Breadcrumb */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link href="/admin" className="hover:text-foreground">Admin</Link>
            <ChevronLeft className="h-4 w-4 rotate-180" />
            <span className="text-foreground">CMS Sync</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">CMS Measures Sync</h1>
          <p className="text-muted-foreground mt-1">
            Keep your DQ measures in sync with official CMS specifications.
          </p>
        </div>
      </div>

      {/* Source Info Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            Data Source
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Thresholds.xlsx</span>
              </div>
              <a
                href="https://github.com/CMSgov/T-MSIS-Data-Quality-Measures-Generation-Code"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:underline flex items-center gap-1"
              >
                CMSgov/T-MSIS-Data-Quality-Measures-Generation-Code
                <ExternalLink className="h-3 w-3" />
              </a>
              <div className="text-xs text-muted-foreground">
                Official CMS repository for T-MSIS Data Quality Measures
              </div>
            </div>
            <Badge variant="outline" className="text-xs">
              V4.1.0
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Sync Status Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Sync Status</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={checkForUpdates}
                disabled={isChecking}
                className="gap-2"
              >
                {isChecking ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Check for Updates
              </Button>
              {updateAvailable && (
                <Button
                  size="sm"
                  onClick={syncUpdates}
                  disabled={isSyncing}
                  className="gap-2"
                >
                  {isSyncing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Apply Updates
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Status Display */}
          <div className="flex items-center gap-4 p-4 rounded-lg border bg-muted/30">
            {updateAvailable === null ? (
              <>
                <Clock className="h-8 w-8 text-muted-foreground" />
                <div>
                  <div className="font-medium">Not Checked</div>
                  <div className="text-sm text-muted-foreground">
                    Click "Check for Updates" to compare with CMS repository
                  </div>
                </div>
              </>
            ) : updateAvailable ? (
              <>
                <AlertCircle className="h-8 w-8 text-amber-500" />
                <div>
                  <div className="font-medium text-amber-700">Updates Available</div>
                  <div className="text-sm text-muted-foreground">
                    {changes.length} changes found in CMS measures
                  </div>
                </div>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                <div>
                  <div className="font-medium text-emerald-700">Up to Date</div>
                  <div className="text-sm text-muted-foreground">
                    Your measures match the latest CMS specifications
                  </div>
                </div>
              </>
            )}

            {lastChecked && (
              <div className="ml-auto text-right">
                <div className="text-xs text-muted-foreground">Last checked</div>
                <div className="text-sm font-medium">
                  {lastChecked.toLocaleTimeString()}
                </div>
              </div>
            )}
          </div>

          {/* Changes Table */}
          {changes.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-semibold mb-3">Pending Changes</h4>
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[120px]">Measure ID</TableHead>
                      <TableHead>Field</TableHead>
                      <TableHead className="w-[150px]">Current</TableHead>
                      <TableHead className="w-[40px]"></TableHead>
                      <TableHead className="w-[150px]">New Value</TableHead>
                      <TableHead className="w-[100px]">Type</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {changes.map((change, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{change.measureId}</code>
                        </TableCell>
                        <TableCell className="text-sm">{change.field}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {change.oldValue || '—'}
                        </TableCell>
                        <TableCell>
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {change.newValue}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              change.type === 'added'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }
                          >
                            {change.type}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="shrink-0">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <FileSpreadsheet className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900">About CMS Measures</h4>
              <p className="text-sm text-blue-800 mt-1">
                CMS publishes Data Quality Measures specifications including thresholds, validation types,
                and compliance ranges. This sync feature allows you to stay up-to-date with official changes.
              </p>
              <p className="text-sm text-blue-700 mt-2">
                Individual measure thresholds can also be customized from the{" "}
                <Link href="/admin/measures" className="font-medium underline">
                  DQ Measures
                </Link>{" "}
                page by clicking on any measure to view and edit its details.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
