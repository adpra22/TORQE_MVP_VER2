import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useBrandingValues } from "@/context/BrandingContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BookOpen,
  Server,
  FileText,
  BarChart3,
  Search,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Database,
  Shield,
  ExternalLink,
  Terminal,
  FolderTree,
  Tag,
  HelpCircle,
  Users,
  Activity,
  ChevronLeft,
  ChevronRight,
  BookMarked,
  Layers,
  Target,
  ListChecks
} from "lucide-react";

// Import actual data
import cmsMeasures from "@/data/cmsMeasures.json";
import dataElements from "@/data/dataElements.json";

// Types
interface CMSMeasure {
  id: string;
  ruleId: string;
  name: string;
  category: string;
  fileType: string;
  measureType: string;
  isActive: boolean;
  thresholdMin: number | null;
  thresholdMax: number | null;
}

interface DataElement {
  deNumber: string;
  systemDeNumber: string;
  dataElement: string;
  name: string;
  necessity: string;
  definition: string;
  validValues: string;
  segmentNumber: string;
  segmentName: string;
  size: string;
  startPosition: number | null;
  stopPosition: number | null;
  keyField: string;
  fileType: string;
}

// File type metadata with actual element counts
const fileTypeMetadata: Record<string, { entity: string; name: string; description: string }> = {
  CIP: { entity: "I", name: "Claims IP", description: "Inpatient hospital claims" },
  CLT: { entity: "L", name: "Claims LT", description: "Long-term care institutional claims" },
  COT: { entity: "O", name: "Claims OT", description: "Other services (outpatient/professional) claims" },
  CRX: { entity: "R", name: "Claims RX", description: "Pharmacy/prescription drug claims" },
  ELG: { entity: "E", name: "Eligibility", description: "Beneficiary eligibility and enrollment information" },
  FTX: { entity: "F", name: "Financial TX", description: "Financial transaction records" },
  MCR: { entity: "M", name: "Managed Care", description: "Managed care plan and enrollment data" },
  PRV: { entity: "P", name: "Provider", description: "Provider attributes and enrollment" },
  TPL: { entity: "T", name: "TPL", description: "Third party liability/insurance data" },
};

// OBA Categories
const obaCategories = [
  { name: "Claim Header Data Element Completeness", short: "Header Completeness", description: "Measures completeness of required data elements in claim headers" },
  { name: "Claim Line Data Element Completeness", short: "Line Completeness", description: "Measures completeness of required data elements in claim lines" },
  { name: "Data Element Validity", short: "Validity", description: "Validates that data element values conform to expected formats and code sets" },
  { name: "Enrollment Data Element Completeness", short: "Enrollment", description: "Measures completeness of beneficiary enrollment data" },
  { name: "File Submission & Structure", short: "File Structure", description: "Validates file format, structure, and submission compliance" },
  { name: "Provider Data Element Completeness", short: "Provider", description: "Measures completeness of provider identification and attributes" },
  { name: "Timely Claims Processing", short: "Timeliness", description: "Measures claims processing timeliness and adjudication dates" },
  { name: "Utilization", short: "Utilization", description: "Calculates service utilization rates and patterns" },
];

// Glossary terms
const glossaryTerms = [
  { term: "T-MSIS", definition: "Transformed Medicaid Statistical Information System - CMS's national data system for collecting Medicaid and CHIP data from states" },
  { term: "DQ Measure", definition: "Data Quality Measure - A calculated metric that assesses the quality, completeness, or validity of submitted data" },
  { term: "OBA", definition: "Outcome-Based Assessment - Categorization system for data quality measures based on their assessment type" },
  { term: "TPI", definition: "T-MSIS Priority Item - High-priority data elements identified by CMS for focused state improvement efforts" },
  { term: "TA Report", definition: "Technical Assistance Report - CMS feedback reports provided to states to help improve data quality" },
  { term: "MSIS ID", definition: "Medicaid State Information System Identifier - Unique beneficiary identifier assigned by the state" },
  { term: "ICN", definition: "Internal Control Number - Unique claim identifier assigned by the state" },
  { term: "FFS", definition: "Fee-for-Service - Payment model where providers are paid for each service rendered" },
  { term: "MCO", definition: "Managed Care Organization - Entity that provides managed care services to Medicaid beneficiaries" },
  { term: "Dual Eligible", definition: "Individuals enrolled in both Medicare and Medicaid programs" },
  { term: "FMAP", definition: "Federal Medical Assistance Percentage - Federal share of Medicaid costs" },
  { term: "CHIP", definition: "Children's Health Insurance Program - Health coverage for uninsured children" },
  { term: "SPA", definition: "State Plan Amendment - Formal request to modify state Medicaid plan" },
  { term: "Inferential Threshold", definition: "Statistical threshold range derived from historical data analysis across states" },
  { term: "Compliance Threshold", definition: "CMS-defined threshold that states must meet for regulatory compliance" },
];

export default function Help() {
  const branding = useBrandingValues();

  // Measures state
  const [measureSearch, setMeasureSearch] = useState("");
  const [measureFileFilter, setMeasureFileFilter] = useState("All");
  const [measurePage, setMeasurePage] = useState(1);

  // Data Elements state
  const [elementSearch, setElementSearch] = useState("");
  const [elementFileFilter, setElementFileFilter] = useState("All");
  const [elementSegmentFilter, setElementSegmentFilter] = useState("All");
  const [elementPage, setElementPage] = useState(1);

  // Glossary state
  const [glossarySearch, setGlossarySearch] = useState("");

  const pageSize = 25;

  // Cast data
  const measures = cmsMeasures as CMSMeasure[];
  const elements = dataElements as DataElement[];
  const activeMeasures = measures.filter(m => m.isActive);

  // Compute file type stats for elements
  const elementFileStats = useMemo(() => {
    const stats: Record<string, number> = {};
    elements.forEach(el => {
      if (el.fileType) {
        stats[el.fileType] = (stats[el.fileType] || 0) + 1;
      }
    });
    return stats;
  }, [elements]);

  // Compute segment stats
  const segmentStats = useMemo(() => {
    const stats: Record<string, number> = {};
    elements.forEach(el => {
      if (el.segmentName) {
        stats[el.segmentName] = (stats[el.segmentName] || 0) + 1;
      }
    });
    return stats;
  }, [elements]);

  // Get unique segments for filter
  const uniqueSegments = useMemo(() => {
    const filtered = elementFileFilter === "All"
      ? elements
      : elements.filter(el => el.fileType === elementFileFilter);
    const segments = new Set(filtered.map(el => el.segmentName).filter(Boolean));
    return ["All", ...Array.from(segments).sort()];
  }, [elements, elementFileFilter]);

  // Filter measures
  const filteredMeasures = useMemo(() => {
    return activeMeasures.filter(m => {
      const matchesSearch = measureSearch === "" ||
        m.ruleId.toLowerCase().includes(measureSearch.toLowerCase()) ||
        m.name.toLowerCase().includes(measureSearch.toLowerCase());
      const matchesFile = measureFileFilter === "All" || m.fileType === measureFileFilter;
      return matchesSearch && matchesFile;
    });
  }, [activeMeasures, measureSearch, measureFileFilter]);

  // Filter elements
  const filteredElements = useMemo(() => {
    return elements.filter(el => {
      const matchesSearch = elementSearch === "" ||
        el.deNumber.toLowerCase().includes(elementSearch.toLowerCase()) ||
        el.dataElement.toLowerCase().includes(elementSearch.toLowerCase()) ||
        el.name.toLowerCase().includes(elementSearch.toLowerCase());
      const matchesFile = elementFileFilter === "All" || el.fileType === elementFileFilter;
      const matchesSegment = elementSegmentFilter === "All" || el.segmentName === elementSegmentFilter;
      return matchesSearch && matchesFile && matchesSegment;
    });
  }, [elements, elementSearch, elementFileFilter, elementSegmentFilter]);

  // Pagination
  const measureTotalPages = Math.ceil(filteredMeasures.length / pageSize);
  const paginatedMeasures = filteredMeasures.slice((measurePage - 1) * pageSize, measurePage * pageSize);

  const elementTotalPages = Math.ceil(filteredElements.length / pageSize);
  const paginatedElements = filteredElements.slice((elementPage - 1) * pageSize, elementPage * pageSize);

  // Filtered glossary
  const filteredGlossary = glossaryTerms.filter(g =>
    glossarySearch === "" ||
    g.term.toLowerCase().includes(glossarySearch.toLowerCase()) ||
    g.definition.toLowerCase().includes(glossarySearch.toLowerCase())
  );

  // File types with computed counts
  const fileTypesWithCounts = useMemo(() => {
    return Object.entries(fileTypeMetadata).map(([code, meta]) => ({
      code,
      ...meta,
      elements: elementFileStats[code] || 0,
      segments: new Set(elements.filter(el => el.fileType === code).map(el => el.segmentName)).size
    })).sort((a, b) => b.elements - a.elements);
  }, [elementFileStats, elements]);

  // Format threshold
  const formatThreshold = (min: number | null, max: number | null): string => {
    if (min === null && max === null) return "—";
    const fmt = (n: number | null) => {
      if (n === null) return "";
      if (n >= 0 && n <= 1) return `${(n * 100).toFixed(0)}%`;
      return n.toString();
    };
    if (min !== null && max !== null) return `${fmt(min)} – ${fmt(max)}`;
    if (min !== null) return `≥ ${fmt(min)}`;
    if (max !== null) return `≤ ${fmt(max)}`;
    return "—";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <BookOpen className="h-8 w-8" style={{ color: branding.primaryColor }} />
          {branding.helpTitle}
        </h1>
        <p className="text-muted-foreground mt-1">
          {branding.helpIntro}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeMeasures.length.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">DQ Measures</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Database className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{elements.length.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Data Elements</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <FileText className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">9</p>
              <p className="text-xs text-muted-foreground">File Types</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Layers className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{Object.keys(segmentStats).length}</p>
              <p className="text-xs text-muted-foreground">Segments</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-flex">
          <TabsTrigger value="overview" className="gap-2">
            <Activity className="h-4 w-4" />
            <span className="hidden sm:inline">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="measures" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Measures</span>
          </TabsTrigger>
          <TabsTrigger value="elements" className="gap-2">
            <Database className="h-4 w-4" />
            <span className="hidden sm:inline">Elements</span>
          </TabsTrigger>
          <TabsTrigger value="files" className="gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Files</span>
          </TabsTrigger>
          <TabsTrigger value="sftp" className="gap-2">
            <Server className="h-4 w-4" />
            <span className="hidden sm:inline">SFTP</span>
          </TabsTrigger>
          <TabsTrigger value="naming" className="gap-2">
            <Tag className="h-4 w-4" />
            <span className="hidden sm:inline">Naming</span>
          </TabsTrigger>
          <TabsTrigger value="glossary" className="gap-2">
            <BookMarked className="h-4 w-4" />
            <span className="hidden sm:inline">Glossary</span>
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" style={{ color: branding.primaryColor }} />
                Welcome to {branding.appName}
              </CardTitle>
              <CardDescription>
                {branding.appTagline} — Your centralized platform for managing Medicaid data quality
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Activity className="h-4 w-4" style={{ color: branding.primaryColor }} />
                    What is {branding.appName}?
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {branding.appDescription}
                  </p>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Users className="h-4 w-4" style={{ color: branding.primaryColor }} />
                    Who Should Use {branding.appName}?
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {branding.stateName} Medicaid DQ Administrators, Data Analysts, MMIS Teams, and anyone responsible for
                    T-MSIS data quality and compliance. {branding.appName} supports both Production (P) and Test (T)
                    submission environments.
                  </p>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Quick Start Workflow</h3>
                <div className="grid md:grid-cols-4 gap-4">
                  {[
                    { step: 1, title: "Configure SFTP", desc: "Set up secure file transfer" },
                    { step: 2, title: "Upload Files", desc: "Submit T-MSIS data files" },
                    { step: 3, title: "Review Quality", desc: "Analyze DQ measures" },
                    { step: 4, title: "Remediate", desc: "Fix issues & resubmit" },
                  ].map(item => (
                    <div key={item.step} className="flex flex-col items-center text-center p-4 rounded-lg bg-muted/50">
                      <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center mb-2">
                        <span className="text-orange-600 font-bold">{item.step}</span>
                      </div>
                      <p className="font-medium text-sm">{item.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Key Features</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { title: "Real-time Processing Status", desc: "Monitor file processing as it happens" },
                    { title: `${activeMeasures.length.toLocaleString()} Active DQ Measures`, desc: "Complete V4 measure library with thresholds" },
                    { title: `${elements.length.toLocaleString()} Data Elements`, desc: "Full V4.0.24 data dictionary" },
                    { title: "CMS Sync", desc: "Stay updated with official CMS specifications" },
                  ].map(item => (
                    <div key={item.title} className="flex gap-3">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* FAQ */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5" />
                Frequently Asked Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                  <AccordionTrigger>What is T-MSIS?</AccordionTrigger>
                  <AccordionContent>
                    T-MSIS (Transformed Medicaid Statistical Information System) is CMS's national Medicaid
                    data system that collects enrollment, claims, provider, and managed care data from all
                    state Medicaid agencies. It replaced the legacy MSIS system with more granular,
                    person-level data.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                  <AccordionTrigger>What is the current data dictionary version?</AccordionTrigger>
                  <AccordionContent>
                    The current version is <strong>V4.0.24</strong> with {elements.length.toLocaleString()} data elements
                    across 9 file types. States must transition to V4.0 format by September 2025.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                  <AccordionTrigger>What is a DQ Measure vs a Validation Rule?</AccordionTrigger>
                  <AccordionContent>
                    <strong>Validation Rules</strong> are pass/fail checks that flag specific data errors.
                    <strong> DQ Measures</strong> are quality statistics (percentages, counts, rates) that
                    assess overall data quality against threshold ranges. Both are used to evaluate submissions.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-4">
                  <AccordionTrigger>What is the TA Report?</AccordionTrigger>
                  <AccordionContent>
                    The Technical Assistance (TA) Report is feedback provided by CMS to states identifying
                    data quality issues. Measures marked as "TA-Comprehensive" or "TA-Inferential" are
                    included when results fall outside acceptable ranges.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>

          {/* OBA Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5" />
                OBA Categories
              </CardTitle>
              <CardDescription>
                Outcome-Based Assessment categories used to classify DQ measures
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-3">
                {obaCategories.map(cat => (
                  <div key={cat.name} className="p-3 rounded-lg border bg-muted/30">
                    <p className="font-medium text-sm">{cat.short}</p>
                    <p className="text-xs text-muted-foreground mt-1">{cat.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* DQ Measures Tab */}
        <TabsContent value="measures" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-emerald-500" />
                    CMS Data Quality Measures
                  </CardTitle>
                  <CardDescription>
                    {activeMeasures.length.toLocaleString()} active measures from T-MSIS V4.1.0 specifications
                  </CardDescription>
                </div>
                <Link href="/admin/measures">
                  <Button variant="outline" size="sm" className="gap-2">
                    <ListChecks className="h-4 w-4" />
                    Manage Measures
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by Measure ID or name..."
                    value={measureSearch}
                    onChange={(e) => { setMeasureSearch(e.target.value); setMeasurePage(1); }}
                    className="pl-9"
                  />
                </div>
                <Select value={measureFileFilter} onValueChange={(v) => { setMeasureFileFilter(v); setMeasurePage(1); }}>
                  <SelectTrigger className="w-full sm:w-[140px]">
                    <SelectValue placeholder="File Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Files</SelectItem>
                    {Object.keys(fileTypeMetadata).sort().map(ft => (
                      <SelectItem key={ft} value={ft}>{ft}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[130px]">Measure ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead className="w-[80px]">File</TableHead>
                      <TableHead className="w-[100px] text-right">Threshold</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedMeasures.map((measure) => (
                      <TableRow key={measure.id}>
                        <TableCell>
                          <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{measure.ruleId}</code>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm line-clamp-1">{measure.name}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs font-mono">{measure.fileType}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="text-xs font-mono text-muted-foreground">
                            {formatThreshold(measure.thresholdMin, measure.thresholdMax)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between pt-2">
                <p className="text-sm text-muted-foreground">
                  Showing {((measurePage - 1) * pageSize) + 1}–{Math.min(measurePage * pageSize, filteredMeasures.length)} of {filteredMeasures.length.toLocaleString()}
                </p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setMeasurePage(p => Math.max(1, p - 1))} disabled={measurePage === 1}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground px-2">Page {measurePage} of {measureTotalPages}</span>
                  <Button variant="outline" size="sm" onClick={() => setMeasurePage(p => Math.min(measureTotalPages, p + 1))} disabled={measurePage === measureTotalPages}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Elements Tab */}
        <TabsContent value="elements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-blue-500" />
                T-MSIS Data Elements
              </CardTitle>
              <CardDescription>
                {elements.length.toLocaleString()} data elements from T-MSIS Data Dictionary V4.0.24
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by DE Number, element name..."
                    value={elementSearch}
                    onChange={(e) => { setElementSearch(e.target.value); setElementPage(1); }}
                    className="pl-9"
                  />
                </div>
                <Select value={elementFileFilter} onValueChange={(v) => { setElementFileFilter(v); setElementSegmentFilter("All"); setElementPage(1); }}>
                  <SelectTrigger className="w-full sm:w-[140px]">
                    <SelectValue placeholder="File Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Files</SelectItem>
                    {Object.keys(elementFileStats).sort().map(ft => (
                      <SelectItem key={ft} value={ft}>{ft} ({elementFileStats[ft]})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={elementSegmentFilter} onValueChange={(v) => { setElementSegmentFilter(v); setElementPage(1); }}>
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Segment" />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueSegments.map(seg => (
                      <SelectItem key={seg} value={seg}>{seg === "All" ? "All Segments" : seg}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* File type quick filters */}
              <div className="flex flex-wrap gap-2">
                {Object.entries(elementFileStats).sort((a, b) => b[1] - a[1]).map(([ft, count]) => (
                  <button
                    key={ft}
                    onClick={() => { setElementFileFilter(ft); setElementSegmentFilter("All"); setElementPage(1); }}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                      elementFileFilter === ft
                        ? "bg-blue-100 text-blue-700 ring-2 ring-blue-500"
                        : "bg-muted hover:bg-muted/80"
                    }`}
                  >
                    {ft}: {count}
                  </button>
                ))}
              </div>

              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[100px]">DE Number</TableHead>
                      <TableHead>Element Name</TableHead>
                      <TableHead className="hidden md:table-cell w-[180px]">Segment</TableHead>
                      <TableHead className="w-[80px]">Size</TableHead>
                      <TableHead className="w-[90px]">Required</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedElements.map((el) => (
                      <TableRow key={el.deNumber}>
                        <TableCell>
                          <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{el.deNumber}</code>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm font-medium">{el.dataElement}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">{el.name}</p>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <span className="text-xs text-muted-foreground">{el.segmentName}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs font-mono">{el.size}</span>
                        </TableCell>
                        <TableCell>
                          {el.necessity === "Mandatory" ? (
                            <Badge className="text-xs bg-red-100 text-red-700">Required</Badge>
                          ) : el.necessity === "Conditional" ? (
                            <Badge variant="outline" className="text-xs">Conditional</Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">Optional</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between pt-2">
                <p className="text-sm text-muted-foreground">
                  Showing {((elementPage - 1) * pageSize) + 1}–{Math.min(elementPage * pageSize, filteredElements.length)} of {filteredElements.length.toLocaleString()}
                </p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setElementPage(p => Math.max(1, p - 1))} disabled={elementPage === 1}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground px-2">Page {elementPage} of {elementTotalPages}</span>
                  <Button variant="outline" size="sm" onClick={() => setElementPage(p => Math.min(elementTotalPages, p + 1))} disabled={elementPage === elementTotalPages}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* File Types Tab */}
        <TabsContent value="files" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-purple-500" />
                T-MSIS File Types
              </CardTitle>
              <CardDescription>
                9 file types containing {elements.length.toLocaleString()} data elements across {Object.keys(segmentStats).length} segments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="w-[80px]">Code</TableHead>
                      <TableHead className="w-[60px]">Entity</TableHead>
                      <TableHead>File Name</TableHead>
                      <TableHead className="hidden md:table-cell">Description</TableHead>
                      <TableHead className="text-center">Segments</TableHead>
                      <TableHead className="text-center">Elements</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fileTypesWithCounts.map((file) => (
                      <TableRow key={file.code} className="cursor-pointer hover:bg-muted/50" onClick={() => { setElementFileFilter(file.code); }}>
                        <TableCell>
                          <code className="font-mono font-bold text-orange-600">{file.code}</code>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{file.entity}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">{file.name}</TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground text-sm">{file.description}</TableCell>
                        <TableCell className="text-center">{file.segments}</TableCell>
                        <TableCell className="text-center font-medium">{file.elements}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <p className="text-sm text-muted-foreground mt-4 text-center">
                Click a row to filter data elements by file type
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SFTP Tab */}
        <TabsContent value="sftp" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5 text-blue-500" />
                SFTP Configuration Guide
              </CardTitle>
              <CardDescription>
                Secure File Transfer Protocol setup for T-MSIS data submission
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                  <div>
                    <p className="font-medium text-amber-800">Security Note</p>
                    <p className="text-sm text-amber-700 mt-1">
                      All T-MSIS data transfers must use SFTP with SSH key authentication.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Connection Details</h3>
                  <div className="bg-muted rounded-lg p-4 font-mono text-sm space-y-2">
                    <div className="flex justify-between"><span className="text-muted-foreground">Host:</span><span>sftp.cms.hhs.gov</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Port:</span><span>22</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Protocol:</span><span>SFTP (SSH)</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Auth:</span><span>SSH Key + Password</span></div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Directory Structure</h3>
                  <div className="bg-muted rounded-lg p-4 font-mono text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground"><FolderTree className="h-4 w-4" /><span>/tmsis/</span></div>
                    <div className="ml-6 space-y-1 mt-2">
                      <div><span className="text-orange-500">/inbound/</span> <span className="text-xs text-muted-foreground">Upload files here</span></div>
                      <div><span className="text-emerald-500">/processed/</span> <span className="text-xs text-muted-foreground">Completed</span></div>
                      <div><span className="text-red-500">/rejected/</span> <span className="text-xs text-muted-foreground">Failed</span></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Setup Instructions</h3>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                      <span className="text-orange-600 font-bold text-sm">1</span>
                    </div>
                    <div>
                      <p className="font-medium">Generate SSH Key Pair</p>
                      <div className="bg-slate-900 text-slate-100 rounded-lg p-3 mt-2 font-mono text-sm">
                        <div className="flex items-center gap-2">
                          <Terminal className="h-4 w-4 text-slate-400" />
                          <span>ssh-keygen -t rsa -b 4096 -f ~/.ssh/tmsis_key</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                      <span className="text-orange-600 font-bold text-sm">2</span>
                    </div>
                    <div>
                      <p className="font-medium">Submit Public Key to CMS</p>
                      <p className="text-sm text-muted-foreground mt-1">Send your public key (tmsis_key.pub) to your CMS State Officer.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                      <span className="text-orange-600 font-bold text-sm">3</span>
                    </div>
                    <div>
                      <p className="font-medium">Test Connection</p>
                      <div className="bg-slate-900 text-slate-100 rounded-lg p-3 mt-2 font-mono text-sm">
                        <div>sftp -i ~/.ssh/tmsis_key user@sftp.cms.hhs.gov</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Naming Tab */}
        <TabsContent value="naming" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-amber-500" />
                T-MSIS File Naming Convention
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted rounded-lg p-6">
                <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-lg md:text-2xl">
                  <span className="bg-emerald-100 text-emerald-700 px-3 py-2 rounded font-bold">P</span>
                  <span className="text-muted-foreground">_</span>
                  <span className="bg-blue-100 text-blue-700 px-3 py-2 rounded font-bold">TX</span>
                  <span className="text-muted-foreground">_</span>
                  <span className="bg-purple-100 text-purple-700 px-3 py-2 rounded font-bold">CE</span>
                  <span className="text-muted-foreground">_</span>
                  <span className="bg-amber-100 text-amber-700 px-3 py-2 rounded font-bold">202501</span>
                  <span className="text-muted-foreground">_</span>
                  <span className="bg-pink-100 text-pink-700 px-3 py-2 rounded font-bold">01</span>
                  <span className="text-muted-foreground">.</span>
                  <span className="bg-slate-200 text-slate-700 px-3 py-2 rounded font-bold">txt</span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { badge: "P", color: "bg-emerald-100 text-emerald-700", title: "Environment", desc: "P = Production, T = Test" },
                  { badge: "TX", color: "bg-blue-100 text-blue-700", title: "State Code", desc: "2-letter state abbreviation" },
                  { badge: "CE", color: "bg-purple-100 text-purple-700", title: "Action + Entity", desc: "C = Change + Entity code" },
                  { badge: "202501", color: "bg-amber-100 text-amber-700", title: "Period", desc: "YYYYMM format" },
                  { badge: "01", color: "bg-pink-100 text-pink-700", title: "Sequence", desc: "Submission sequence number" },
                  { badge: ".txt", color: "bg-slate-200 text-slate-700", title: "Extension", desc: "File format" },
                ].map(item => (
                  <div key={item.title} className="border rounded-lg p-4">
                    <Badge className={`${item.color} mb-2`}>{item.badge}</Badge>
                    <h4 className="font-semibold">{item.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Entity Codes</h3>
                <div className="grid grid-cols-3 md:grid-cols-9 gap-2">
                  {[
                    { code: "E", name: "Eligibility" },
                    { code: "L", name: "Claims LT" },
                    { code: "I", name: "Claims IP" },
                    { code: "O", name: "Claims OT" },
                    { code: "R", name: "Claims RX" },
                    { code: "M", name: "Managed Care" },
                    { code: "P", name: "Provider" },
                    { code: "T", name: "TPL" },
                    { code: "F", name: "Financial" },
                  ].map(entity => (
                    <div key={entity.code} className="text-center p-3 bg-muted rounded-lg">
                      <div className="font-mono font-bold text-lg text-orange-600">{entity.code}</div>
                      <div className="text-xs text-muted-foreground">{entity.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Glossary Tab */}
        <TabsContent value="glossary" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookMarked className="h-5 w-5" />
                T-MSIS Glossary
              </CardTitle>
              <CardDescription>Key terms and definitions for T-MSIS data quality</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search glossary..."
                  value={glossarySearch}
                  onChange={(e) => setGlossarySearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="space-y-2">
                {filteredGlossary.map(item => (
                  <div key={item.term} className="p-4 rounded-lg border bg-muted/30">
                    <p className="font-semibold text-orange-600">{item.term}</p>
                    <p className="text-sm text-muted-foreground mt-1">{item.definition}</p>
                  </div>
                ))}
              </div>
              {filteredGlossary.length === 0 && (
                <p className="text-center text-muted-foreground py-8">No matching terms found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Footer */}
      <Card className="bg-muted/50">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span>T-MSIS Data Dictionary V4.0.24</span>
            </div>
            <div className="flex flex-wrap gap-4">
              <a href="https://www.medicaid.gov/tmsis/dataguide/v4/" target="_blank" rel="noopener noreferrer"
                 className="text-sm text-orange-500 hover:underline flex items-center gap-1">
                CMS Data Guide <ExternalLink className="h-3 w-3" />
              </a>
              <a href="https://github.com/CMSgov/T-MSIS-Data-Quality-Measures-Generation-Code" target="_blank" rel="noopener noreferrer"
                 className="text-sm text-orange-500 hover:underline flex items-center gap-1">
                GitHub Repository <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
