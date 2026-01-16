import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  TrendingUp,
  TrendingDown,
  Eye,
  EyeOff,
  Download,
  AlertTriangle,
  Info,
  TicketPlus,
  ExternalLink,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { type ErrantRecord } from "@/lib/mockMeasures";
import { IncidentForm, IncidentCard } from "@/components/incidents";
import { cn } from "@/lib/utils";

interface MeasureDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  measure: {
    id: string;
    rule_code: string;
    rule_name: string;
    description?: string;
    file_type?: string;
    priority?: "Critical" | "High" | "Medium" | "Low";
    oba_category?: string;
    claim_category?: string;
    tpi_indicator?: string;
    measure_value: number;
    threshold_min: number;
    threshold_max: number;
    status: string;
    status_detail?: string;
    errant_count: number;
    denominator: number;
    change_from_last_period?: number;
    history?: number[];
    history_labels?: string[];
    sample_errant_records?: ErrantRecord[];
    total_errant_records?: number;
  } | null;
}

interface RelatedIncident {
  id: string;
  incident_number: string;
  title: string;
  status: "open" | "in_progress" | "pending" | "resolved" | "closed" | "cancelled";
  severity: "Critical" | "High" | "Medium" | "Low";
  external_key: string | null;
  external_url: string | null;
  assigned_to_name: string | null;
  created_at: string;
}

export function MeasureDetailModal({ isOpen, onClose, measure }: MeasureDetailModalProps) {
  const [showPii, setShowPii] = useState<Set<number>>(new Set());
  const [relatedIncidents, setRelatedIncidents] = useState<RelatedIncident[]>([]);
  const [isLoadingIncidents, setIsLoadingIncidents] = useState(false);
  const [incidentFormOpen, setIncidentFormOpen] = useState(false);

  // Fetch related incidents when measure changes
  useEffect(() => {
    async function fetchRelatedIncidents() {
      if (!measure || !isOpen) return;

      setIsLoadingIncidents(true);
      try {
        const token = localStorage.getItem("auth_token");
        const response = await fetch(`/api/incidents?measure_id=${measure.rule_code}&pageSize=5`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (data.success) {
          setRelatedIncidents(data.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch related incidents:", err);
      } finally {
        setIsLoadingIncidents(false);
      }
    }

    fetchRelatedIncidents();
  }, [measure?.rule_code, isOpen]);

  const handleCreateIncident = async (formData: any) => {
    const token = localStorage.getItem("auth_token");
    const response = await fetch("/api/incidents", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...formData,
        measure_id: measure?.rule_code,
        file_type: measure?.file_type,
        oba_category: measure?.oba_category,
        measure_value: measure?.measure_value,
        errant_record_count: measure?.errant_count,
      }),
    });
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || "Failed to create incident");
    }

    setRelatedIncidents(prev => [data.data, ...prev]);
    toast.success("Incident created", { description: data.data.incident_number });
  };

  if (!measure) return null;

  const togglePiiVisibility = (index: number) => {
    const newSet = new Set(showPii);
    if (newSet.has(index)) {
      newSet.delete(index);
    } else {
      newSet.add(index);
    }
    setShowPii(newSet);
  };

  const handleExportToSftp = () => {
    alert(`Export request submitted for ${measure.total_errant_records?.toLocaleString() || measure.errant_count.toLocaleString()} records to SFTP`);
  };

  // Status badge styling
  const getStatusBadgeClass = (status: string) => {
    if (status === "Failed" || status === "Out of Range") {
      return "bg-red-100 text-red-700 border-red-200";
    }
    if (status === "Flagged" || status === "Near Threshold") {
      return "bg-amber-100 text-amber-700 border-amber-200";
    }
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  };

  // Card border color based on status
  const getCardBorderClass = (status: string) => {
    if (status === "Failed") return "border-red-200 bg-red-50/50";
    if (status === "Flagged") return "border-amber-200 bg-amber-50/50";
    return "border-emerald-200 bg-emerald-50/50";
  };

  // Priority text color
  const getPriorityClass = (priority: string) => {
    switch (priority) {
      case "Critical": return "text-red-600";
      case "High": return "text-orange-600";
      case "Medium": return "text-amber-600";
      default: return "text-blue-600";
    }
  };

  // Value text color
  const getValueClass = (status: string) => {
    if (status === "Failed") return "text-red-600";
    if (status === "Flagged") return "text-amber-600";
    return "text-emerald-600";
  };

  // Prepare chart data
  const historyData = (measure.history || []).map((value, idx) => ({
    period: measure.history_labels?.[idx] || `P${idx + 1}`,
    value: value,
    status: value > measure.threshold_max ? "failed" : "passed"
  }));

  const chartColor = measure.status === "Failed" ? "#ef4444" :
                     measure.status === "Flagged" ? "#f59e0b" : "#22c55e";

  const maxChartValue = Math.max(
    measure.threshold_max * 1.5,
    ...historyData.map(h => h.value),
    measure.measure_value * 1.2
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="flex items-center gap-3">
                <span className="font-mono">{measure.rule_code}</span>
                <Badge
                  variant="outline"
                  className={getStatusBadgeClass(measure.status_detail || measure.status)}
                >
                  {measure.status_detail || measure.status}
                </Badge>
              </DialogTitle>
              <DialogDescription className="text-base mt-1">{measure.rule_name}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Value and History Section - Grid layout like TORCH */}
          <div className="grid grid-cols-3 gap-4">
            {/* Current Value Card */}
            <Card className={`col-span-1 ${getCardBorderClass(measure.status)}`}>
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Current Value</div>
                <div className={`text-4xl font-bold font-mono ${getValueClass(measure.status)}`}>
                  {measure.measure_value.toFixed(2)}%
                </div>

                {/* Trend indicator */}
                <div className="flex items-center gap-1 mt-2 text-sm">
                  {measure.change_from_last_period !== undefined && measure.change_from_last_period > 0 ? (
                    <>
                      <TrendingUp className="h-4 w-4 text-red-500" />
                      <span className="text-red-600">+{measure.change_from_last_period.toFixed(2)}% from last period</span>
                    </>
                  ) : measure.change_from_last_period !== undefined && measure.change_from_last_period < 0 ? (
                    <>
                      <TrendingDown className="h-4 w-4 text-emerald-500" />
                      <span className="text-emerald-600">{measure.change_from_last_period.toFixed(2)}% from last period</span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">No change</span>
                  )}
                </div>

                {/* Stats */}
                <div className="mt-3 pt-3 border-t text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Target Range:</span>
                    <span className="font-mono">{measure.threshold_min}% - {measure.threshold_max}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Numerator:</span>
                    <span className="font-mono">{measure.errant_count.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Denominator:</span>
                    <span className="font-mono">{measure.denominator.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* History Chart - Using Recharts like TORCH */}
            <Card className="col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Measure History (6 Months)</CardTitle>
              </CardHeader>
              <CardContent>
                {historyData.length > 0 ? (
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={historyData}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="period"
                          axisLine={false}
                          tickLine={false}
                          fontSize={10}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          fontSize={10}
                          domain={[0, maxChartValue]}
                          tickFormatter={(v) => `${v.toFixed(1)}%`}
                        />
                        <Tooltip
                          contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                          formatter={(value: number) => [`${value.toFixed(2)}%`, 'Value']}
                          labelStyle={{ fontWeight: 'bold' }}
                        />
                        <ReferenceLine
                          y={measure.threshold_max}
                          stroke="#ef4444"
                          strokeDasharray="3 3"
                          label={{
                            value: `Threshold: ${measure.threshold_max}%`,
                            position: 'right',
                            fontSize: 10,
                            fill: '#ef4444'
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke={chartColor}
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorValue)"
                          dot={{ fill: chartColor, strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6, strokeWidth: 2 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[180px] flex items-center justify-center text-muted-foreground">
                    No history data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Metadata Section */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Info className="h-4 w-4" />
                Measure Metadata
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-muted-foreground text-xs">File Type</div>
                  <div className="font-medium">{measure.file_type || "—"}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs">Claim Category</div>
                  <div className="font-medium">{measure.claim_category || "N/A"}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs">OBA Category</div>
                  <div className="font-medium">{measure.oba_category || "—"}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs">Priority</div>
                  <div className={`font-medium ${getPriorityClass(measure.priority || "Low")}`}>
                    {measure.priority || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs">TPI Indicator</div>
                  <div className="font-mono text-xs">{measure.tpi_indicator || "—"}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs">Errant Records</div>
                  <div className="font-medium">{measure.errant_count.toLocaleString()}</div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <div className="text-muted-foreground text-xs mb-1">Description</div>
                <p className="text-sm">{measure.description || "—"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Sample Errant Records */}
          {measure.sample_errant_records && measure.sample_errant_records.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Sample Errant Records ({measure.sample_errant_records.length} shown)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border rounded overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="text-xs">Record Key</TableHead>
                        <TableHead className="text-xs">Failed Field</TableHead>
                        <TableHead className="text-xs">Value</TableHead>
                        <TableHead className="text-xs">Reason</TableHead>
                        <TableHead className="text-xs w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {measure.sample_errant_records.map((record, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-mono text-xs">{record.record_key}</TableCell>
                          <TableCell className="font-medium text-sm">{record.failed_field}</TableCell>
                          <TableCell>
                            {record.is_pii ? (
                              <code className={`text-xs px-1.5 py-0.5 rounded ${
                                showPii.has(idx)
                                  ? "bg-red-100 text-red-700"
                                  : "bg-gray-100 text-gray-600"
                              }`}>
                                {showPii.has(idx) ? record.value : record.display_value}
                              </code>
                            ) : (
                              <code className={`text-xs px-1.5 py-0.5 rounded ${
                                record.value === "NULL" || record.value === ""
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-red-100 text-red-700"
                              }`}>
                                {record.value === "" ? "(blank)" : record.value}
                              </code>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{record.reason}</TableCell>
                          <TableCell>
                            {record.is_pii && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => togglePiiVisibility(idx)}
                                title={showPii.has(idx) ? "Hide PII" : "Show PII"}
                              >
                                {showPii.has(idx) ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
                                )}
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Export Button */}
                {(measure.total_errant_records || measure.errant_count) > (measure.sample_errant_records?.length || 0) && (
                  <div className="text-center mt-3">
                    <Button variant="outline" size="sm" onClick={handleExportToSftp}>
                      <Download className="h-4 w-4 mr-2" />
                      Export All {(measure.total_errant_records || measure.errant_count).toLocaleString()} Records to SFTP
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* No errant records message for passed measures */}
          {(!measure.sample_errant_records || measure.sample_errant_records.length === 0) && measure.status === "Passed" && (
            <Card className="border-emerald-200 bg-emerald-50/50">
              <CardContent className="p-6 text-center">
                <div className="text-emerald-600 font-medium">No errant records</div>
                <div className="text-sm text-muted-foreground mt-1">This measure is within the acceptable range</div>
              </CardContent>
            </Card>
          )}

          {/* Related Incidents Section */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TicketPlus className="h-4 w-4" />
                  Related Incidents
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIncidentFormOpen(true)}
                >
                  <TicketPlus className="h-4 w-4 mr-2" />
                  Create Incident
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingIncidents ? (
                <div className="text-center py-4 text-muted-foreground">Loading incidents...</div>
              ) : relatedIncidents.length > 0 ? (
                <div className="space-y-2">
                  {relatedIncidents.map((incident) => (
                    <div
                      key={incident.id}
                      className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className={cn(
                            "shrink-0",
                            incident.status === "open" && "bg-red-50 text-red-700 border-red-200",
                            incident.status === "in_progress" && "bg-blue-50 text-blue-700 border-blue-200",
                            incident.status === "pending" && "bg-amber-50 text-amber-700 border-amber-200",
                            incident.status === "resolved" && "bg-green-50 text-green-700 border-green-200",
                            incident.status === "closed" && "bg-muted text-muted-foreground"
                          )}
                        >
                          {incident.status === "open" && <AlertTriangle className="h-3 w-3 mr-1" />}
                          {incident.status === "in_progress" && <Clock className="h-3 w-3 mr-1" />}
                          {incident.status === "resolved" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                          {incident.status.replace("_", " ")}
                        </Badge>
                        <div>
                          <div className="flex items-center gap-2">
                            <code className="text-xs font-mono text-primary">{incident.incident_number}</code>
                            <Badge variant="outline" className={cn(
                              "text-xs",
                              incident.severity === "Critical" && "bg-red-100 text-red-700 border-red-200",
                              incident.severity === "High" && "bg-orange-100 text-orange-700 border-orange-200",
                              incident.severity === "Medium" && "bg-amber-100 text-amber-700 border-amber-200",
                              incident.severity === "Low" && "bg-blue-100 text-blue-700 border-blue-200"
                            )}>
                              {incident.severity}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium mt-0.5">{incident.title}</p>
                          {incident.assigned_to_name && (
                            <p className="text-xs text-muted-foreground">Assigned to: {incident.assigned_to_name}</p>
                          )}
                        </div>
                      </div>
                      {incident.external_key && incident.external_url && (
                        <a
                          href={incident.external_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-primary hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExternalLink className="h-3 w-3" />
                          {incident.external_key}
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <TicketPlus className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No incidents linked to this measure</p>
                  <p className="text-xs mt-1">Create an incident to track issues</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Incident Form Dialog */}
        <IncidentForm
          open={incidentFormOpen}
          onOpenChange={setIncidentFormOpen}
          onSubmit={handleCreateIncident}
          measureContext={{
            measure_id: measure.rule_code,
            file_type: measure.file_type || "",
            oba_category: measure.oba_category,
            measure_value: measure.measure_value / 100,
            errant_record_count: measure.errant_count,
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
