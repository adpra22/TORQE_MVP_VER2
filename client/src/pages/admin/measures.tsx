import { useState, useMemo } from "react";
import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  ChevronLeft,
  Download,
  Upload,
  Plus,
  ChevronRight,
  Info,
  CheckCircle2,
  FileText,
  ChevronDown,
  Power,
  PowerOff,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X
} from "lucide-react";
import { type Severity } from "@/lib/mockData";
import cmsMeasures from "@/data/cmsMeasures.json";
import { useToast } from "@/hooks/use-toast";
import { ChangeRequestForm } from "@/components/workflow";

// Define DQRule type based on CMS measures data
interface DQRule {
  id: string;
  ruleId: string;
  displayId: string;
  name: string;
  description: string;
  measureType: string;
  validationType: string;
  claimCategory: string;
  fileType: string;
  fileType2: string | null;
  category: string;
  isActive: boolean;
  severity: Severity;
  thresholdMin: number | null;
  thresholdMax: number | null;
  inferentialLower: number | null;
  inferentialUpper: number | null;
  complianceLower: number | null;
  complianceUpper: number | null;
  longitudinalChange: number | null;
  forTAComprehensive: string;
  priority: string;
  tpiCategory: string;
  tpiCategoryName: string;
  calculationSource: string;
  versionCreated: string;
  versionLastModified: string;
  decimalPlaces?: number;
}

// Available versions
const VERSIONS = [
  "V4.1.0", "V4.0.3", "V4.0.2", "V4.0.1", "V4.0",
  "V3.13.1", "V3.13", "V3.12.1", "V3.12", "V3.11",
  "V3.10.1", "V3.10", "V3.9", "V3.8", "V3.7", "V3.6", "V3.5"
];

// All file types from the CMS data
const FILE_TYPES = [
  { code: "COT", name: "Other Claims" },
  { code: "CIP", name: "Inpatient Claims" },
  { code: "CLT", name: "Long-Term Care" },
  { code: "CRX", name: "Pharmacy Claims" },
  { code: "ELG", name: "Eligibility" },
  { code: "PRV", name: "Provider" },
  { code: "MCR", name: "Managed Care" },
  { code: "TPL", name: "Third Party Liability" },
  { code: "FTX", name: "Financial Transactions" },
  { code: "Multiple", name: "Multiple Files" },
];

// Unique categories from CMS data (OBA Category)
const CATEGORIES = [
  "Claim Header Data Element Completeness",
  "Claim Line Data Element Completeness",
  "Data Element Validity",
  "Enrollment Data Element Completeness",
  "File Submission",
  "Missing or Invalid Enrollment Records",
  "Missing or Invalid Provider Records",
  "Outlier Values",
  "Plan ID Completeness and Validity",
  "Provider Data Element Completeness",
  "Service Utilization",
  "TPL Data Element Completeness",
  "Other",
  "N/A"
];

// Helper to check if measure is TA-Comprehensive
const isTA = (value: string | undefined): boolean => {
  if (!value) return false;
  return value.toLowerCase().startsWith('ta-') || value.toLowerCase().startsWith('ta ');
};

// Format threshold for display
const formatThreshold = (min: number | null, max: number | null, measureType: string): string => {
  if (min === null && max === null) return '—';

  const isPercent = measureType?.toLowerCase().includes('percent');

  // Determine if values look like percentages (0-1 range)
  const looksLikePercent = (min !== null && min <= 1 && min >= 0) || (max !== null && max <= 1 && max >= 0);

  const fmt = (n: number | null): string => {
    if (n === null) return '';
    // Convert decimal to percentage if it's a percent measure type or values are in 0-1 range
    if ((isPercent || looksLikePercent) && n >= 0 && n <= 1) {
      return `${(n * 100).toFixed(0)}%`;
    }
    // For larger numbers, just display as-is
    return n.toLocaleString();
  };

  if (min !== null && max !== null) {
    return `${fmt(min)} – ${fmt(max)}`;
  }
  if (min !== null) return `≥ ${fmt(min)}`;
  if (max !== null) return `≤ ${fmt(max)}`;
  return '—';
};

// Sort configuration
type SortColumn = 'ruleId' | 'name' | 'fileType' | 'category' | 'severity' | 'isActive' | null;
type SortDirection = 'asc' | 'desc';

const SEVERITY_ORDER: Record<Severity, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

// Detail row component for the sheet
function DetailRow({ label, value, className = "" }: { label: string; value: string | number | null | undefined; className?: string }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className={`flex justify-between items-start py-1.5 border-b border-border/50 last:border-0 ${className}`}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right max-w-[55%] break-words">{value}</span>
    </div>
  );
}

// Format percentage for detail display
const formatDetailPercent = (val: number | null): string | null => {
  if (val === null || val === undefined) return null;
  if (val >= 0 && val <= 1) {
    return `${(val * 100).toFixed(0)}%`;
  }
  return val.toString();
};

export default function AdminMeasures() {
  const { toast } = useToast();
  const [rules, setRules] = useState<DQRule[]>(cmsMeasures as DQRule[]);
  const [selectedVersion, setSelectedVersion] = useState("V4.1.0");
  const [searchQuery, setSearchQuery] = useState("");
  const [fileFilter, setFileFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [validationFilter, setValidationFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState<Severity | "All">("High");
  const [activeFilter, setActiveFilter] = useState<"All" | "Active" | "Inactive">("Active");
  const [taFilter, setTaFilter] = useState<"All" | "TA" | "Non-TA">("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [sortColumn, setSortColumn] = useState<SortColumn>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [selectedMeasure, setSelectedMeasure] = useState<DQRule | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingMeasure, setEditingMeasure] = useState<DQRule | null>(null);
  const [editForm, setEditForm] = useState({
    inferentialLower: "",
    inferentialUpper: "",
    complianceLower: "",
    complianceUpper: "",
    longitudinalChange: "",
  });
  const [proposeOpen, setProposeOpen] = useState(false);
  const [proposedChanges, setProposedChanges] = useState<{
    measure: DQRule | null;
    currentValue: any;
    proposedValue: any;
  }>({ measure: null, currentValue: null, proposedValue: null });
  const pageSize = 50;

  // Filter rules
  const filteredRules = useMemo(() => {
    let result = rules.filter(rule => {
      const matchesSearch = searchQuery === "" ||
        rule.ruleId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rule.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rule.displayId?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFile = fileFilter === "All" || rule.fileType === fileFilter;
      const matchesCategory = categoryFilter === "All" || rule.category === categoryFilter;
      const matchesValidation = validationFilter === "All" ||
        rule.validationType?.toLowerCase().includes(validationFilter.toLowerCase());
      const matchesSeverity = severityFilter === "All" || rule.severity === severityFilter;
      const matchesActive = activeFilter === "All" ||
        (activeFilter === "Active" && rule.isActive) ||
        (activeFilter === "Inactive" && !rule.isActive);
      const matchesTA = taFilter === "All" ||
        (taFilter === "TA" && isTA(rule.forTAComprehensive)) ||
        (taFilter === "Non-TA" && !isTA(rule.forTAComprehensive));
      return matchesSearch && matchesFile && matchesCategory && matchesValidation && matchesSeverity && matchesActive && matchesTA;
    });

    // Apply sorting
    if (sortColumn) {
      result = [...result].sort((a, b) => {
        let comparison = 0;
        switch (sortColumn) {
          case 'ruleId':
            comparison = a.ruleId.localeCompare(b.ruleId);
            break;
          case 'name':
            comparison = a.name.localeCompare(b.name);
            break;
          case 'fileType':
            comparison = a.fileType.localeCompare(b.fileType);
            break;
          case 'category':
            comparison = (a.category || '').localeCompare(b.category || '');
            break;
          case 'severity':
            comparison = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
            break;
          case 'isActive':
            comparison = (a.isActive === b.isActive) ? 0 : a.isActive ? -1 : 1;
            break;
        }
        return sortDirection === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [rules, searchQuery, fileFilter, categoryFilter, validationFilter, severityFilter, activeFilter, taFilter, sortColumn, sortDirection]);

  // Toggle sort
  const toggleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortColumn(null);
        setSortDirection('asc');
      }
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  // Get sort icon for column
  const getSortIcon = (column: SortColumn) => {
    if (sortColumn !== column) return <ArrowUpDown className="h-3 w-3 ml-1 opacity-50" />;
    if (sortDirection === 'asc') return <ArrowUp className="h-3 w-3 ml-1" />;
    return <ArrowDown className="h-3 w-3 ml-1" />;
  };

  // Pagination
  const totalPages = Math.ceil(filteredRules.length / pageSize);
  const paginatedRules = filteredRules.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Stats
  const activeCount = rules.filter(r => r.isActive).length;
  const inactiveCount = rules.length - activeCount;
  const taCount = rules.filter(r => isTA(r.forTAComprehensive)).length;
  const criticalCount = rules.filter(r => r.severity === "Critical").length;
  const highCount = rules.filter(r => r.severity === "High").length;

  // Check if all visible rows are selected
  const allVisibleSelected = paginatedRules.length > 0 && paginatedRules.every(r => selectedRows.has(r.id));
  const someVisibleSelected = paginatedRules.some(r => selectedRows.has(r.id));

  const toggleRuleActive = (ruleId: string) => {
    setRules(prev =>
      prev.map(r =>
        r.id === ruleId ? { ...r, isActive: !r.isActive } : r
      )
    );
    toast({
      title: "Measure Updated",
      description: "Measure status has been changed.",
    });
  };

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      const newSelected = new Set(selectedRows);
      paginatedRules.forEach(r => newSelected.delete(r.id));
      setSelectedRows(newSelected);
    } else {
      const newSelected = new Set(selectedRows);
      paginatedRules.forEach(r => newSelected.add(r.id));
      setSelectedRows(newSelected);
    }
  };

  const toggleRowSelect = (id: string) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  const bulkSetActive = (active: boolean) => {
    if (selectedRows.size === 0) return;
    setRules(prev =>
      prev.map(r =>
        selectedRows.has(r.id) ? { ...r, isActive: active } : r
      )
    );
    toast({
      title: `${selectedRows.size} Measures ${active ? 'Enabled' : 'Disabled'}`,
      description: `Successfully ${active ? 'enabled' : 'disabled'} ${selectedRows.size} measures.`,
    });
    setSelectedRows(new Set());
  };

  const handleStatClick = (filter: { severity?: Severity | "All"; active?: "All" | "Active" | "Inactive"; ta?: "All" | "TA" | "Non-TA" }) => {
    if (filter.severity !== undefined) setSeverityFilter(filter.severity);
    if (filter.active !== undefined) setActiveFilter(filter.active);
    if (filter.ta !== undefined) setTaFilter(filter.ta);
    setCurrentPage(1);
  };

  const openMeasureDetail = (measure: DQRule) => {
    setSelectedMeasure(measure);
    setDetailOpen(true);
  };

  const openEditDialog = (measure: DQRule) => {
    setEditingMeasure(measure);
    setEditForm({
      inferentialLower: measure.inferentialLower !== null ? String(measure.inferentialLower) : "",
      inferentialUpper: measure.inferentialUpper !== null ? String(measure.inferentialUpper) : "",
      complianceLower: measure.complianceLower !== null ? String(measure.complianceLower) : "",
      complianceUpper: measure.complianceUpper !== null ? String(measure.complianceUpper) : "",
      longitudinalChange: measure.longitudinalChange !== null ? String(measure.longitudinalChange) : "",
    });
    setEditOpen(true);
  };

  const handleEditFormChange = (field: keyof typeof editForm, value: string) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  const saveThresholds = () => {
    if (!editingMeasure) return;

    const parseValue = (val: string): number | null => {
      if (val === "" || val === null) return null;
      const num = parseFloat(val);
      return isNaN(num) ? null : num;
    };

    // Build current and proposed values for change request
    const currentValue = {
      inferentialLower: editingMeasure.inferentialLower,
      inferentialUpper: editingMeasure.inferentialUpper,
      complianceLower: editingMeasure.complianceLower,
      complianceUpper: editingMeasure.complianceUpper,
      longitudinalChange: editingMeasure.longitudinalChange,
    };

    const proposedValue = {
      inferentialLower: parseValue(editForm.inferentialLower),
      inferentialUpper: parseValue(editForm.inferentialUpper),
      complianceLower: parseValue(editForm.complianceLower),
      complianceUpper: parseValue(editForm.complianceUpper),
      longitudinalChange: parseValue(editForm.longitudinalChange),
    };

    // Check if there are actual changes
    const hasChanges = JSON.stringify(currentValue) !== JSON.stringify(proposedValue);
    if (!hasChanges) {
      setEditOpen(false);
      setEditingMeasure(null);
      toast({
        title: "No Changes",
        description: "No threshold changes detected.",
      });
      return;
    }

    // Open the change request form
    setProposedChanges({
      measure: editingMeasure,
      currentValue,
      proposedValue,
    });
    setEditOpen(false);
    setProposeOpen(true);
  };

  const handleSubmitChangeRequest = async (data: {
    change_summary: string;
    justification: string;
    priority: "low" | "normal" | "high" | "urgent";
  }) => {
    if (!proposedChanges.measure) return;

    // In real implementation, call API
    // await fetch('/api/workflow/change-requests', {
    //   method: 'POST',
    //   body: JSON.stringify({
    //     config_section: 'measures',
    //     config_key: `measure.${proposedChanges.measure.ruleId}.threshold`,
    //     current_value: proposedChanges.currentValue,
    //     proposed_value: proposedChanges.proposedValue,
    //     ...data,
    //   }),
    // });

    toast({
      title: "Change Request Submitted",
      description: `Threshold changes for ${proposedChanges.measure.ruleId} submitted for approval.`,
    });

    setProposedChanges({ measure: null, currentValue: null, proposedValue: null });
    setEditingMeasure(null);
  };

  const getSeverityClass = (severity: Severity) => {
    switch (severity) {
      case "Critical": return "bg-red-100 text-red-700 border-red-200";
      case "High": return "bg-orange-100 text-orange-700 border-orange-200";
      case "Medium": return "bg-amber-100 text-amber-700 border-amber-200";
      case "Low": return "bg-blue-100 text-blue-700 border-blue-200";
    }
  };

  // Shorten OBA category for table display
  const shortenCategory = (cat: string): string => {
    if (!cat) return '—';
    const map: Record<string, string> = {
      "Claim Header Data Element Completeness": "Claim Header",
      "Claim Line Data Element Completeness": "Claim Line",
      "Data Element Validity": "Validity",
      "Enrollment Data Element Completeness": "Enrollment",
      "File Submission": "File Submission",
      "Missing or Invalid Enrollment Records": "Invalid Enrollment",
      "Missing or Invalid Provider Records": "Invalid Provider",
      "Outlier Values": "Outliers",
      "Plan ID Completeness and Validity": "Plan ID",
      "Provider Data Element Completeness": "Provider",
      "Service Utilization": "Utilization",
      "TPL Data Element Completeness": "TPL",
    };
    return map[cat] || cat;
  };

  return (
    <div className="space-y-6">
      {/* Measure Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto p-0">
          {selectedMeasure && (
            <div className="flex flex-col">
              {/* Header */}
              <div className="p-6 pb-4 border-b">
                <div className="flex items-start gap-3 pr-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <code className="text-xs bg-muted px-2 py-1 rounded font-mono font-semibold">{selectedMeasure.ruleId}</code>
                      <Badge variant="outline" className={getSeverityClass(selectedMeasure.severity)}>
                        {selectedMeasure.severity}
                      </Badge>
                    </div>
                    <DialogHeader className="space-y-0">
                      <DialogTitle className="text-base font-semibold leading-snug">{selectedMeasure.name}</DialogTitle>
                      <DialogDescription className="sr-only">Measure details</DialogDescription>
                    </DialogHeader>
                  </div>
                </div>
                {/* Status toggle */}
                <div className="flex items-center gap-3 mt-4 pt-4 border-t">
                  <Switch
                    checked={selectedMeasure.isActive}
                    onCheckedChange={() => {
                      toggleRuleActive(selectedMeasure.id);
                      setSelectedMeasure({ ...selectedMeasure, isActive: !selectedMeasure.isActive });
                    }}
                  />
                  <span className={`text-sm font-medium ${selectedMeasure.isActive ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                    {selectedMeasure.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Classification Section */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Classification</h4>
                  <div className="rounded-lg border p-4 space-y-0">
                    <DetailRow label="OBA Category" value={selectedMeasure.category} />
                    <DetailRow label="Claim Category" value={selectedMeasure.claimCategory} />
                    <DetailRow label="Measure Type" value={selectedMeasure.measureType} />
                    <DetailRow label="Validation Type" value={selectedMeasure.validationType} />
                    <DetailRow label="File Type" value={selectedMeasure.fileType} />
                    {selectedMeasure.fileType2 && <DetailRow label="File Type 2" value={selectedMeasure.fileType2} />}
                  </div>
                </div>

                {/* Thresholds Section */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Thresholds</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs gap-1.5"
                      onClick={() => openEditDialog(selectedMeasure)}
                    >
                      <Edit className="h-3 w-3" />
                      Edit
                    </Button>
                  </div>
                  <div className="rounded-lg border p-4 space-y-0">
                    <DetailRow label="Inferential Lower" value={formatDetailPercent(selectedMeasure.inferentialLower)} />
                    <DetailRow label="Inferential Upper" value={formatDetailPercent(selectedMeasure.inferentialUpper)} />
                    <DetailRow label="Compliance Lower" value={formatDetailPercent(selectedMeasure.complianceLower)} />
                    <DetailRow label="Compliance Upper" value={formatDetailPercent(selectedMeasure.complianceUpper)} />
                    <DetailRow label="Longitudinal Change" value={formatDetailPercent(selectedMeasure.longitudinalChange)} />
                    <DetailRow label="Decimal Places" value={selectedMeasure.decimalPlaces} />
                  </div>
                </div>

                {/* TPI Section */}
                {(selectedMeasure.tpiCategory || selectedMeasure.tpiCategoryName) && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">T-MSIS Priority Item</h4>
                    <div className="rounded-lg border p-4 space-y-0">
                      <DetailRow label="TPI Category" value={selectedMeasure.tpiCategory} />
                      <DetailRow label="TPI Category Name" value={selectedMeasure.tpiCategoryName} />
                    </div>
                  </div>
                )}

                {/* TA & Metadata in grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">TA & Priority</h4>
                    <div className="rounded-lg border p-4 space-y-0">
                      <DetailRow label="TA Report" value={selectedMeasure.forTAComprehensive || '—'} />
                      <DetailRow label="Priority" value={selectedMeasure.priority || '—'} />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Metadata</h4>
                    <div className="rounded-lg border p-4 space-y-0">
                      <DetailRow label="Calc Source" value={selectedMeasure.calculationSource} />
                      <DetailRow label="Created" value={selectedMeasure.versionCreated} />
                      <DetailRow label="Modified" value={selectedMeasure.versionLastModified} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Thresholds Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md !bg-white dark:!bg-slate-950 border shadow-lg">
          <DialogHeader>
            <DialogTitle>Edit Thresholds</DialogTitle>
            <DialogDescription>
              {editingMeasure && (
                <span className="flex items-center gap-2 mt-1">
                  <code className="text-xs bg-muted px-2 py-0.5 rounded font-mono">{editingMeasure.ruleId}</code>
                  <span className="text-xs truncate max-w-[280px]">{editingMeasure.name}</span>
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Inferential Range */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Inferential Range</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="inf-lower" className="text-xs">Lower Bound</Label>
                  <Input
                    id="inf-lower"
                    type="number"
                    step="0.01"
                    placeholder="e.g., 0.8"
                    value={editForm.inferentialLower}
                    onChange={(e) => handleEditFormChange("inferentialLower", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inf-upper" className="text-xs">Upper Bound</Label>
                  <Input
                    id="inf-upper"
                    type="number"
                    step="0.01"
                    placeholder="e.g., 1.0"
                    value={editForm.inferentialUpper}
                    onChange={(e) => handleEditFormChange("inferentialUpper", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Compliance Range */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Compliance Range</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="comp-lower" className="text-xs">Lower Bound</Label>
                  <Input
                    id="comp-lower"
                    type="number"
                    step="0.01"
                    placeholder="e.g., 0.8"
                    value={editForm.complianceLower}
                    onChange={(e) => handleEditFormChange("complianceLower", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="comp-upper" className="text-xs">Upper Bound</Label>
                  <Input
                    id="comp-upper"
                    type="number"
                    step="0.01"
                    placeholder="e.g., 1.0"
                    value={editForm.complianceUpper}
                    onChange={(e) => handleEditFormChange("complianceUpper", e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Longitudinal Change */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground">Longitudinal</h4>
              <div className="space-y-2">
                <Label htmlFor="long-change" className="text-xs">Acceptable Change</Label>
                <Input
                  id="long-change"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 0.05"
                  value={editForm.longitudinalChange}
                  onChange={(e) => handleEditFormChange("longitudinalChange", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">For percentage measures, enter as decimal (e.g., 0.05 = 5%)</p>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t mt-2">
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveThresholds}>
              Propose Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Request Form Dialog */}
      <ChangeRequestForm
        open={proposeOpen}
        onOpenChange={setProposeOpen}
        configSection="measures"
        configKey={proposedChanges.measure ? `measure.${proposedChanges.measure.ruleId}.threshold` : undefined}
        currentValue={proposedChanges.currentValue}
        proposedValue={proposedChanges.proposedValue}
        defaultSummary={proposedChanges.measure ? `Update thresholds for ${proposedChanges.measure.ruleId}` : ""}
        onSubmit={handleSubmitChangeRequest}
      />

      {/* Header with Breadcrumb */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link href="/admin" className="hover:text-foreground">Admin</Link>
            <ChevronLeft className="h-4 w-4 rotate-180" />
            <span className="text-foreground">DQ Measures</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">DQ Measures</h1>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-7 px-2 text-xs font-mono gap-1">
                  {selectedVersion}
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="max-h-64 overflow-y-auto">
                {VERSIONS.map(v => (
                  <DropdownMenuItem
                    key={v}
                    onClick={() => setSelectedVersion(v)}
                    className={v === selectedVersion ? "bg-muted font-medium" : ""}
                  >
                    {v}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex gap-2">
          {selectedRows.size > 0 && (
            <>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => bulkSetActive(true)}>
                <Power className="h-4 w-4" /> Enable ({selectedRows.size})
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => bulkSetActive(false)}>
                <PowerOff className="h-4 w-4" /> Disable ({selectedRows.size})
              </Button>
              <div className="w-px bg-border" />
            </>
          )}
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" /> Export
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Upload className="h-4 w-4" /> Import
          </Button>
          <Button size="sm" className="gap-2">
            <Plus className="h-4 w-4" /> Add Measure
          </Button>
        </div>
      </div>

      {/* Stats - Clickable */}
      <div className="grid grid-cols-5 gap-4">
        <Card
          className={`cursor-pointer transition-all hover:shadow-md ${severityFilter === "All" && activeFilter === "All" ? "ring-2 ring-primary" : ""}`}
          onClick={() => handleStatClick({ severity: "All", active: "All" })}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold">{rules.length.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Total Measures</div>
              </div>
              <FileText className="h-8 w-8 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-all hover:shadow-md ${activeFilter === "Active" && severityFilter === "All" ? "ring-2 ring-emerald-500" : ""}`}
          onClick={() => handleStatClick({ severity: "All", active: "Active" })}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-emerald-600">{activeCount.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Active</div>
              </div>
              <CheckCircle2 className="h-8 w-8 text-emerald-500/30" />
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-all hover:shadow-md ${activeFilter === "Inactive" ? "ring-2 ring-slate-400" : ""}`}
          onClick={() => handleStatClick({ severity: "All", active: "Inactive" })}
        >
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-slate-400">{inactiveCount.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Inactive</div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-all hover:shadow-md ${taFilter === "TA" ? "ring-2 ring-blue-500" : ""}`}
          onClick={() => handleStatClick({ ta: taFilter === "TA" ? "All" : "TA" })}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div>
                <div className="text-2xl font-bold text-blue-600">{taCount.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  TA-Comprehensive
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-3 w-3" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p className="font-medium mb-1">Technical Assistance</p>
                      <p className="text-xs">Measures included in state DQ reports when outside acceptable ranges.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-all hover:shadow-md ${severityFilter === "Critical" ? "ring-2 ring-red-500" : severityFilter === "High" ? "ring-2 ring-orange-500" : ""}`}
          onClick={() => handleStatClick({ severity: severityFilter === "High" ? "Critical" : "High", active: "Active" })}
        >
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">{highCount.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">High Severity</div>
            <div className="text-xs text-red-600 mt-1">{criticalCount} Critical</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-3 items-center flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search measures..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              />
            </div>
            <Select value={fileFilter} onValueChange={(v) => { setFileFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[110px]">
                <SelectValue placeholder="File" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Files</SelectItem>
                {FILE_TYPES.map(f => (
                  <SelectItem key={f.code} value={f.code}>{f.code}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={validationFilter} onValueChange={(v) => { setValidationFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Validation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Validation</SelectItem>
                <SelectItem value="Inferential">Inferential</SelectItem>
                <SelectItem value="Longitudinal">Longitudinal</SelectItem>
                <SelectItem value="Data Profile">Data Profile</SelectItem>
                <SelectItem value="Frequency">Frequency</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="OBA Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Categories</SelectItem>
                {CATEGORIES.map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={severityFilter} onValueChange={(v) => { setSeverityFilter(v as Severity | "All"); setCurrentPage(1); }}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Severity</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select value={activeFilter} onValueChange={(v) => { setActiveFilter(v as "All" | "Active" | "Inactive"); setCurrentPage(1); }}>
              <SelectTrigger className="w-[110px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Select value={taFilter} onValueChange={(v) => { setTaFilter(v as "All" | "TA" | "Non-TA"); setCurrentPage(1); }}>
              <SelectTrigger className="w-[100px]">
                <SelectValue placeholder="TA" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="TA">TA Only</SelectItem>
                <SelectItem value="Non-TA">Non-TA</SelectItem>
              </SelectContent>
            </Select>
            {(severityFilter !== "All" || activeFilter !== "All" || taFilter !== "All" || fileFilter !== "All" || categoryFilter !== "All" || validationFilter !== "All" || searchQuery) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSeverityFilter("All");
                  setActiveFilter("All");
                  setTaFilter("All");
                  setFileFilter("All");
                  setCategoryFilter("All");
                  setValidationFilter("All");
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Rules Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-[40px]">
                  <Checkbox
                    checked={allVisibleSelected}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all"
                    className={someVisibleSelected && !allVisibleSelected ? "opacity-50" : ""}
                  />
                </TableHead>
                <TableHead className="w-[60px]">
                  <button
                    className="flex items-center hover:text-foreground transition-colors"
                    onClick={() => toggleSort('isActive')}
                  >
                    Active {getSortIcon('isActive')}
                  </button>
                </TableHead>
                <TableHead className="w-[120px]">
                  <button
                    className="flex items-center hover:text-foreground transition-colors"
                    onClick={() => toggleSort('ruleId')}
                  >
                    Measure ID {getSortIcon('ruleId')}
                  </button>
                </TableHead>
                <TableHead className="min-w-[280px]">
                  <button
                    className="flex items-center hover:text-foreground transition-colors"
                    onClick={() => toggleSort('name')}
                  >
                    Name {getSortIcon('name')}
                  </button>
                </TableHead>
                <TableHead className="w-[70px]">
                  <button
                    className="flex items-center hover:text-foreground transition-colors"
                    onClick={() => toggleSort('fileType')}
                  >
                    File {getSortIcon('fileType')}
                  </button>
                </TableHead>
                <TableHead className="w-[130px]">
                  <button
                    className="flex items-center hover:text-foreground transition-colors"
                    onClick={() => toggleSort('category')}
                  >
                    OBA Category {getSortIcon('category')}
                  </button>
                </TableHead>
                <TableHead className="w-[90px]">
                  <button
                    className="flex items-center hover:text-foreground transition-colors"
                    onClick={() => toggleSort('severity')}
                  >
                    Severity {getSortIcon('severity')}
                  </button>
                </TableHead>
                <TableHead className="w-[100px] text-right">Threshold</TableHead>
                <TableHead className="w-[60px] text-center">
                  <Tooltip>
                    <TooltipTrigger className="flex items-center gap-1">
                      TA <Info className="h-3 w-3" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Technical Assistance - included in state DQ reports</p>
                    </TooltipContent>
                  </Tooltip>
                </TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRules.map(rule => (
                <TableRow
                  key={rule.id}
                  className={`cursor-pointer ${!rule.isActive ? "opacity-50 bg-muted/20" : "hover:bg-muted/30"} ${selectedRows.has(rule.id) ? "bg-primary/5" : ""}`}
                  onClick={(e) => {
                    // Don't open detail if clicking on checkbox, switch, or dropdown
                    const target = e.target as HTMLElement;
                    if (target.closest('button') || target.closest('[role="checkbox"]') || target.closest('[role="switch"]')) return;
                    openMeasureDetail(rule);
                  }}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selectedRows.has(rule.id)}
                      onCheckedChange={() => toggleRowSelect(rule.id)}
                      aria-label={`Select ${rule.ruleId}`}
                    />
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Switch
                      checked={rule.isActive}
                      onCheckedChange={() => toggleRuleActive(rule.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <code className="text-xs font-medium bg-muted px-1.5 py-0.5 rounded whitespace-nowrap">{rule.ruleId}</code>
                  </TableCell>
                  <TableCell>
                    <div className="min-w-[260px]">
                      <div className="font-medium text-sm leading-tight">{rule.name}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs font-mono">{rule.fileType}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">
                      {shortenCategory(rule.category)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${getSeverityClass(rule.severity)}`}>
                      {rule.severity}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-xs font-mono text-muted-foreground">
                      {formatThreshold(rule.thresholdMin, rule.thresholdMax, rule.measureType)}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    {isTA(rule.forTAComprehensive) ? (
                      <Tooltip>
                        <TooltipTrigger>
                          <Badge className="text-xs bg-blue-100 text-blue-700 hover:bg-blue-100">TA</Badge>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs">{rule.forTAComprehensive}</p>
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openMeasureDetail(rule)}>
                          <Eye className="mr-2 h-4 w-4" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditDialog(rule)}>
                          <Edit className="mr-2 h-4 w-4" /> Edit Thresholds
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <CardFooter className="border-t p-4 flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {selectedRows.size > 0 ? (
              <span className="text-primary font-medium">{selectedRows.size} selected</span>
            ) : (
              <>
                Showing {((currentPage - 1) * pageSize) + 1}–{Math.min(currentPage * pageSize, filteredRules.length)} of {filteredRules.length.toLocaleString()} measures
                {filteredRules.length !== rules.length && ` (filtered from ${rules.length.toLocaleString()} total)`}
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <div className="text-sm text-muted-foreground px-3">
              Page {currentPage} of {totalPages}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
