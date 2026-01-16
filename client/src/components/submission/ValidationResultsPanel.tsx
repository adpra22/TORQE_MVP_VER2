import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { CheckCircle2, AlertTriangle, ChevronDown, ChevronRight } from "lucide-react";

interface ValidationResultsPanelProps {
  stateCode: string;
  totalRecords: number;
  totalMeasures: number;
  passedMeasures: number;
  flaggedMeasures: number;
  failedMeasures: number;
  filenameValidationOpen: boolean;
  setFilenameValidationOpen: (open: boolean) => void;
  headerValidationOpen: boolean;
  setHeaderValidationOpen: (open: boolean) => void;
  dqMeasuresOpen: boolean;
  setDqMeasuresOpen: (open: boolean) => void;
}

export function ValidationResultsPanel({
  stateCode,
  totalRecords,
  totalMeasures,
  passedMeasures,
  flaggedMeasures,
  failedMeasures,
  filenameValidationOpen,
  setFilenameValidationOpen,
  headerValidationOpen,
  setHeaderValidationOpen,
  dqMeasuresOpen,
  setDqMeasuresOpen,
}: ValidationResultsPanelProps) {
  return (
    <div className="space-y-6">
      {/* PRE-VALIDATION RESULTS */}
      <div className="space-y-4">
        <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Pre-Validation Results</h3>

        {/* Filename Validation - Collapsible */}
        <Collapsible open={filenameValidationOpen} onOpenChange={setFilenameValidationOpen}>
          <div className="border rounded-lg">
            <CollapsibleTrigger className="w-full">
              <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  <div className="text-left">
                    <div className="font-medium">Filename Validation</div>
                    <div className="text-xs text-muted-foreground">Filename format & structure</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-emerald-600">8 passed</span>
                  {filenameValidationOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="border-t px-4 pb-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[300px]">Rule</TableHead>
                      <TableHead>Expected</TableHead>
                      <TableHead>Actual</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">Filename Format</div>
                            <div className="text-xs text-muted-foreground">Filename follows T-MSIS naming convention</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{`{Env}_{State}_{Action}{Entity}_{Period}_{Seq}.{ext}`}</TableCell>
                      <TableCell className="font-mono text-xs">P_NC_CE_202511_01.txt</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">Environment Code</div>
                            <div className="text-xs text-muted-foreground">Valid environment indicator (P/T)</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">P or T</TableCell>
                      <TableCell className="font-mono text-xs">P</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">State Code</div>
                            <div className="text-xs text-muted-foreground">Valid 2-letter state code</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">Valid US state</TableCell>
                      <TableCell className="font-mono text-xs">{stateCode}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">Action Code</div>
                            <div className="text-xs text-muted-foreground">Valid submission action (C/R/U)</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">C, R, or U</TableCell>
                      <TableCell className="font-mono text-xs">C (Create)</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">Entity Code</div>
                            <div className="text-xs text-muted-foreground">Valid file entity type</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">E, P, R, C, or F</TableCell>
                      <TableCell className="font-mono text-xs">E (Eligibility)</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">Period Format</div>
                            <div className="text-xs text-muted-foreground">Reporting period in YYYYMM format</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">YYYYMM</TableCell>
                      <TableCell className="font-mono text-xs">202511</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">Sequence Number</div>
                            <div className="text-xs text-muted-foreground">Valid sequence (01-99)</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">01-99</TableCell>
                      <TableCell className="font-mono text-xs">01</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">File Extension</div>
                            <div className="text-xs text-muted-foreground">Valid file extension</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">.txt, .dat, or .csv</TableCell>
                      <TableCell className="font-mono text-xs">.txt</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Header & Structure Validation - Collapsible */}
        <Collapsible open={headerValidationOpen} onOpenChange={setHeaderValidationOpen}>
          <div className="border rounded-lg">
            <CollapsibleTrigger className="w-full">
              <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  <div className="text-left">
                    <div className="font-medium">Header & Structure Validation</div>
                    <div className="text-xs text-muted-foreground">Header record & field validation</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-emerald-600">11 passed</span>
                  <span className="text-sm text-amber-600">1 warning</span>
                  {headerValidationOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="border-t px-4 pb-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[300px]">Rule</TableHead>
                      <TableHead>Expected</TableHead>
                      <TableHead>Actual</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">Header Record Present</div>
                            <div className="text-xs text-muted-foreground">File contains valid header record</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{"\u2014"}</TableCell>
                      <TableCell className="font-mono text-xs">ELG.001.001 found</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">Header Field Count</div>
                            <div className="text-xs text-muted-foreground">Header contains required number of fields</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">15 fields</TableCell>
                      <TableCell className="font-mono text-xs">15 fields</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">Mandatory Fields</div>
                            <div className="text-xs text-muted-foreground">All required header fields populated</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{"\u2014"}</TableCell>
                      <TableCell className="font-mono text-xs">All 15 mandatory fields present</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">File Type Match</div>
                            <div className="text-xs text-muted-foreground">Header FILE-NAME matches filename entity</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">ELG</TableCell>
                      <TableCell className="font-mono text-xs">ELG</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">State Code Match</div>
                            <div className="text-xs text-muted-foreground">Header state matches filename state</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{stateCode}</TableCell>
                      <TableCell className="font-mono text-xs">{stateCode}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">Period Match</div>
                            <div className="text-xs text-muted-foreground">Header dates match filename period</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">202511</TableCell>
                      <TableCell className="font-mono text-xs">START: 20251101, END: 20251130</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                          <div>
                            <div className="font-medium">Record Count</div>
                            <div className="text-xs text-muted-foreground">Header count matches actual records</div>
                            <div className="text-xs text-amber-600">Minor discrepancy: 2 records difference</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{(totalRecords || 0).toLocaleString()}</TableCell>
                      <TableCell className="font-mono text-xs">{((totalRecords || 0) + 2).toLocaleString()}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <div>
                            <div className="font-medium">File Encoding</div>
                            <div className="text-xs text-muted-foreground">File uses declared encoding</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">UTF-8</TableCell>
                      <TableCell className="font-mono text-xs">UTF-8</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>
      </div>

      {/* DATA QUALITY MEASURES */}
      <div className="space-y-4">
        <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Data Quality Measures</h3>

        <Collapsible open={dqMeasuresOpen} onOpenChange={setDqMeasuresOpen}>
          <div className="border rounded-lg">
            <CollapsibleTrigger className="w-full">
              <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  {(failedMeasures || 0) > 0 ? (
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  )}
                  <div className="text-left">
                    <div className="font-medium">DQ Measures</div>
                    <div className="text-xs text-muted-foreground">{(totalMeasures || 0).toLocaleString()} measures evaluated against thresholds</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-emerald-600">{(passedMeasures || 0).toLocaleString()} passed</span>
                  {(flaggedMeasures || 0) > 0 && <span className="text-sm text-amber-600">{flaggedMeasures} flagged</span>}
                  {(failedMeasures || 0) > 0 && <span className="text-sm text-red-600">{failedMeasures} failed</span>}
                  {dqMeasuresOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="border-t p-4 space-y-4">
                {/* Summary Stats */}
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-2xl font-bold">{(totalMeasures || 0).toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Total Ran</div>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-2xl font-bold text-emerald-600">{(passedMeasures || 0).toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Passed</div>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-2xl font-bold text-amber-600">{flaggedMeasures || 0}</div>
                    <div className="text-xs text-muted-foreground">Flagged</div>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{failedMeasures || 0}</div>
                    <div className="text-xs text-muted-foreground">Failed</div>
                  </div>
                </div>

                {/* Failed by Severity */}
                {(failedMeasures || 0) > 0 && (
                  <div>
                    <div className="text-sm font-medium mb-2">Failed by Severity</div>
                    <div className="grid grid-cols-4 gap-3">
                      <div className="flex items-center gap-2 p-2 border rounded">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                        <div>
                          <div className="font-bold">4</div>
                          <div className="text-[10px] text-muted-foreground">Critical</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-2 border rounded">
                        <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                        <div>
                          <div className="font-bold">13</div>
                          <div className="text-[10px] text-muted-foreground">High</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-2 border rounded">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        <div>
                          <div className="font-bold">27</div>
                          <div className="text-[10px] text-muted-foreground">Medium</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-2 border rounded">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                        <div>
                          <div className="font-bold">36</div>
                          <div className="text-[10px] text-muted-foreground">Low</div>
                        </div>
                      </div>
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-2 text-right">
                      Total: 4 + 13 + 27 + 36 = {failedMeasures} failed
                    </div>
                  </div>
                )}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>
      </div>
    </div>
  );
}
