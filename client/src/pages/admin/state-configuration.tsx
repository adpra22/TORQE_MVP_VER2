import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  ChevronLeft,
  Save,
  RotateCcw,
  Loader2,
  MapPin,
  Building2,
  Calendar,
  FileText,
  Users,
  Info,
  Settings,
  Edit,
  Plus,
  Mail,
  Phone,
  User,
  XCircle,
  Target,
  Clock,
  Bell,
  BellRing,
  Shield,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Upload,
  FileUp,
  Trash2,
  Download,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useUsers, type EntraUser } from "@/context/UsersContext";

// T-MSIS File Segments - all segment definitions grouped by file type
interface FileSegment {
  code: string;
  name: string;
  description?: string;
  recordType: 'header' | 'detail' | 'trailer';
  isRequired: boolean;
}

const FILE_SEGMENTS: Record<string, FileSegment[]> = {
  CIP: [
    { code: "CIP00001", name: "FILE-HEADER-RECORD-IP", description: "File header record for inpatient claims", recordType: "header", isRequired: true },
    { code: "CIP00002", name: "CLAIM-HEADER-RECORD-IP", description: "Claim header record for inpatient claims", recordType: "detail", isRequired: true },
    { code: "CIP00003", name: "CLAIM-LINE-RECORD-IP", description: "Claim line record for inpatient claims", recordType: "detail", isRequired: true },
    { code: "CIP00004", name: "CLAIM-DX-IP", description: "Claim diagnosis record for inpatient claims", recordType: "detail", isRequired: false },
  ],
  CLT: [
    { code: "CLT00001", name: "FILE-HEADER-RECORD-LT", description: "File header record for long-term care claims", recordType: "header", isRequired: true },
    { code: "CLT00002", name: "CLAIM-HEADER-RECORD-LT", description: "Claim header record for long-term care claims", recordType: "detail", isRequired: true },
    { code: "CLT00003", name: "CLAIM-LINE-RECORD-LT", description: "Claim line record for long-term care claims", recordType: "detail", isRequired: true },
    { code: "CLT00004", name: "CLAIM-DX-LT", description: "Claim diagnosis record for long-term care claims", recordType: "detail", isRequired: false },
  ],
  COT: [
    { code: "COT00001", name: "FILE-HEADER-RECORD-OT", description: "File header record for other/outpatient claims", recordType: "header", isRequired: true },
    { code: "COT00002", name: "CLAIM-HEADER-RECORD-OT", description: "Claim header record for other/outpatient claims", recordType: "detail", isRequired: true },
    { code: "COT00003", name: "CLAIM-LINE-RECORD-OT", description: "Claim line record for other/outpatient claims", recordType: "detail", isRequired: true },
    { code: "COT00004", name: "CLAIM-DX-OT", description: "Claim diagnosis record for other/outpatient claims", recordType: "detail", isRequired: false },
  ],
  CRX: [
    { code: "CRX00001", name: "FILE-HEADER-RECORD-RX", description: "File header record for pharmacy claims", recordType: "header", isRequired: true },
    { code: "CRX00002", name: "CLAIM-HEADER-RECORD-RX", description: "Claim header record for pharmacy claims", recordType: "detail", isRequired: true },
    { code: "CRX00003", name: "CLAIM-LINE-RECORD-RX", description: "Claim line record for pharmacy claims", recordType: "detail", isRequired: true },
    { code: "CRX00004", name: "CLAIM-DX-RX", description: "Claim diagnosis record for pharmacy claims", recordType: "detail", isRequired: false },
  ],
  ELG: [
    { code: "ELG00001", name: "FILE-HEADER-RECORD-ELIGIBILITY", description: "File header record for eligibility", recordType: "header", isRequired: true },
    { code: "ELG00002", name: "PRIMARY-DEMOGRAPHICS-ELIGIBILITY", description: "Primary demographic information", recordType: "detail", isRequired: true },
    { code: "ELG00003", name: "VARIABLE-DEMOGRAPHICS-ELIGIBILITY", description: "Variable demographic information", recordType: "detail", isRequired: true },
    { code: "ELG00004", name: "ELIGIBLE-CONTACT-INFORMATION", description: "Eligible contact information", recordType: "detail", isRequired: false },
    { code: "ELG00005", name: "ELIGIBILITY-DETERMINANTS", description: "Eligibility determinants", recordType: "detail", isRequired: true },
    { code: "ELG00006", name: "HEALTH-HOME-SPA-PARTICIPATION-INFORMATION", description: "Health home SPA participation", recordType: "detail", isRequired: false },
    { code: "ELG00007", name: "HEALTH-HOME-SPA-PROVIDERS", description: "Health home SPA providers", recordType: "detail", isRequired: false },
    { code: "ELG00008", name: "HEALTH-HOME-CHRONIC-CONDITIONS", description: "Health home chronic conditions", recordType: "detail", isRequired: false },
    { code: "ELG00009", name: "LOCK-IN-INFORMATION", description: "Lock-in information", recordType: "detail", isRequired: false },
    { code: "ELG00010", name: "MFP-INFORMATION", description: "Money Follows the Person information", recordType: "detail", isRequired: false },
    { code: "ELG00011", name: "STATE-PLAN-OPTION-PARTICIPATION", description: "State plan option participation", recordType: "detail", isRequired: false },
    { code: "ELG00012", name: "WAIVER-PARTICIPATION", description: "Waiver participation information", recordType: "detail", isRequired: false },
    { code: "ELG00013", name: "LTSS-PARTICIPATION", description: "Long-term services and supports participation", recordType: "detail", isRequired: false },
    { code: "ELG00014", name: "MANAGED-CARE-PARTICIPATION", description: "Managed care participation", recordType: "detail", isRequired: false },
    { code: "ELG00015", name: "ETHNICITY-INFORMATION", description: "Ethnicity information", recordType: "detail", isRequired: false },
    { code: "ELG00016", name: "RACE-INFORMATION", description: "Race information", recordType: "detail", isRequired: false },
    { code: "ELG00017", name: "DISABILITY-INFORMATION", description: "Disability information", recordType: "detail", isRequired: false },
    { code: "ELG00018", name: "1115A-DEMONSTRATION-INFORMATION", description: "1115A demonstration information", recordType: "detail", isRequired: false },
    { code: "ELG00020", name: "HCBS-CHRONIC-CONDITIONS-NON-HEALTH-HOME", description: "HCBS chronic conditions (non-health home)", recordType: "detail", isRequired: false },
    { code: "ELG00021", name: "ENROLLMENT-TIME-SPAN-SEGMENT", description: "Enrollment time span segment", recordType: "detail", isRequired: true },
    { code: "ELG00022", name: "ELG-IDENTIFIERS", description: "Eligibility identifiers", recordType: "detail", isRequired: false },
  ],
  FTX: [
    { code: "FTX00001", name: "FILE-HEADER-RECORD-FTX", description: "File header record for financial transactions", recordType: "header", isRequired: true },
    { code: "FTX00002", name: "INDIVIDUAL-CAPITATION-PMPM", description: "Individual capitation PMPM", recordType: "detail", isRequired: false },
    { code: "FTX00003", name: "INDIVIDUAL-HEALTH-INSURANCE-PREMIUM-PAYMENT", description: "Individual health insurance premium payment", recordType: "detail", isRequired: false },
    { code: "FTX00004", name: "GROUP-INSURANCE-PREMIUM-PAYMENT", description: "Group insurance premium payment", recordType: "detail", isRequired: false },
    { code: "FTX00005", name: "COST-SHARING-OFFSET", description: "Cost sharing offset", recordType: "detail", isRequired: false },
    { code: "FTX00006", name: "VALUE-BASED-PAYMENT", description: "Value based payment", recordType: "detail", isRequired: false },
    { code: "FTX00007", name: "STATE-DIRECTED-PAYMENT-SEPARATE-PAYMENT-TERM", description: "State directed payment separate payment term", recordType: "detail", isRequired: false },
    { code: "FTX00008", name: "COST-SETTLEMENT-PAYMENT", description: "Cost settlement payment", recordType: "detail", isRequired: false },
    { code: "FTX00009", name: "FQHC-WRAP-PAYMENT", description: "FQHC wrap payment", recordType: "detail", isRequired: false },
    { code: "FTX00095", name: "MISCELLANEOUS-PAYMENT", description: "Miscellaneous payment", recordType: "detail", isRequired: false },
  ],
  MCR: [
    { code: "MCR00001", name: "FILE-HEADER-RECORD-MANAGED-CARE", description: "File header record for managed care", recordType: "header", isRequired: true },
    { code: "MCR00002", name: "MANAGED-CARE-MAIN", description: "Managed care main record", recordType: "detail", isRequired: true },
    { code: "MCR00003", name: "MANAGED-CARE-LOCATION-AND-CONTACT-INFO", description: "Managed care location and contact info", recordType: "detail", isRequired: false },
    { code: "MCR00004", name: "MANAGED-CARE-SERVICE-AREA", description: "Managed care service area", recordType: "detail", isRequired: false },
    { code: "MCR00005", name: "MANAGED-CARE-OPERATING-AUTHORITY", description: "Managed care operating authority", recordType: "detail", isRequired: false },
    { code: "MCR00006", name: "MANAGED-CARE-PLAN-POPULATION-ENROLLED", description: "Managed care plan population enrolled", recordType: "detail", isRequired: false },
    { code: "MCR00007", name: "MANAGED-CARE-ACCREDITATION-ORGANIZATION", description: "Managed care accreditation organization", recordType: "detail", isRequired: false },
    { code: "MCR00010", name: "MANAGED-CARE-ID", description: "Managed care identifier", recordType: "detail", isRequired: false },
  ],
  MCO: [
    { code: "MCR00001", name: "FILE-HEADER-RECORD-MANAGED-CARE", description: "File header record for managed care", recordType: "header", isRequired: true },
    { code: "MCR00002", name: "MANAGED-CARE-MAIN", description: "Managed care main record", recordType: "detail", isRequired: true },
    { code: "MCR00003", name: "MANAGED-CARE-LOCATION-AND-CONTACT-INFO", description: "Managed care location and contact info", recordType: "detail", isRequired: false },
    { code: "MCR00004", name: "MANAGED-CARE-SERVICE-AREA", description: "Managed care service area", recordType: "detail", isRequired: false },
    { code: "MCR00005", name: "MANAGED-CARE-OPERATING-AUTHORITY", description: "Managed care operating authority", recordType: "detail", isRequired: false },
    { code: "MCR00006", name: "MANAGED-CARE-PLAN-POPULATION-ENROLLED", description: "Managed care plan population enrolled", recordType: "detail", isRequired: false },
    { code: "MCR00007", name: "MANAGED-CARE-ACCREDITATION-ORGANIZATION", description: "Managed care accreditation organization", recordType: "detail", isRequired: false },
    { code: "MCR00010", name: "MANAGED-CARE-ID", description: "Managed care identifier", recordType: "detail", isRequired: false },
  ],
  PRV: [
    { code: "PRV00001", name: "FILE-HEADER-RECORD-PROVIDER", description: "File header record for provider", recordType: "header", isRequired: true },
    { code: "PRV00002", name: "PROV-ATTRIBUTES-MAIN", description: "Provider attributes main record", recordType: "detail", isRequired: true },
    { code: "PRV00003", name: "PROV-LOCATION-AND-CONTACT-INFO", description: "Provider location and contact info", recordType: "detail", isRequired: true },
    { code: "PRV00004", name: "PROV-LICENSING-INFO", description: "Provider licensing info", recordType: "detail", isRequired: false },
    { code: "PRV00005", name: "PROV-IDENTIFIERS", description: "Provider identifiers", recordType: "detail", isRequired: true },
    { code: "PRV00006", name: "PROV-TAXONOMY-CLASSIFICATION", description: "Provider taxonomy classification", recordType: "detail", isRequired: false },
    { code: "PRV00007", name: "PROV-MEDICAID-ENROLLMENT", description: "Provider Medicaid enrollment", recordType: "detail", isRequired: true },
    { code: "PRV00008", name: "PROV-AFFILIATED-GROUPS", description: "Provider affiliated groups", recordType: "detail", isRequired: false },
    { code: "PRV00009", name: "PROV-AFFILIATED-PROGRAMS", description: "Provider affiliated programs", recordType: "detail", isRequired: false },
    { code: "PRV00010", name: "PROV-BED-TYPE-INFO", description: "Provider bed type info", recordType: "detail", isRequired: false },
  ],
  TPL: [
    { code: "TPL00001", name: "FILE-HEADER-RECORD-TPL", description: "File header record for third party liability", recordType: "header", isRequired: true },
    { code: "TPL00002", name: "TPL-MEDICAID-ELIGIBLE-PERSON-MAIN", description: "TPL Medicaid eligible person main record", recordType: "detail", isRequired: true },
    { code: "TPL00003", name: "TPL-MEDICAID-ELIGIBLE-PERSON-HEALTH-INSURANCE-COVERAGE-INFO", description: "TPL health insurance coverage info", recordType: "detail", isRequired: false },
    { code: "TPL00004", name: "TPL-MEDICAID-ELIGIBLE-PERSON-HEALTH-INSURANCE-COVERAGE-CATEGORIES", description: "TPL health insurance coverage categories", recordType: "detail", isRequired: false },
    { code: "TPL00005", name: "TPL-MEDICAID-ELIGIBLE-OTHER-THIRD-PARTY-COVERAGE-INFORMATION", description: "TPL other third party coverage information", recordType: "detail", isRequired: false },
    { code: "TPL00006", name: "TPL-ENTITY-CONTACT-INFORMATION", description: "TPL entity contact information", recordType: "detail", isRequired: false },
  ],
};

// T-MSIS File Types with segment counts
const FILE_TYPES = [
  { id: "ELG", name: "Eligibility", description: "Medicaid/CHIP eligibility records", segmentCount: 21 },
  { id: "CLT", name: "Claims LT", description: "Long-term care claims", segmentCount: 4 },
  { id: "CIP", name: "Claims IP", description: "Inpatient claims", segmentCount: 4 },
  { id: "COT", name: "Claims OT", description: "Other claims (outpatient)", segmentCount: 4 },
  { id: "CRX", name: "Claims RX", description: "Pharmacy claims", segmentCount: 4 },
  { id: "PRV", name: "Provider", description: "Provider enrollment records", segmentCount: 10 },
  { id: "MCO", name: "Managed Care", description: "MCO enrollment and capitation", segmentCount: 8 },
  { id: "TPL", name: "Third Party", description: "Third party liability records", segmentCount: 6 },
  { id: "FTX", name: "Financial", description: "Financial transactions", segmentCount: 10 },
];

// CMS Regions
const CMS_REGIONS = [
  { id: "1", name: "Region I", states: "CT, MA, ME, NH, RI, VT" },
  { id: "2", name: "Region II", states: "NJ, NY, PR, VI" },
  { id: "3", name: "Region III", states: "DC, DE, MD, PA, VA, WV" },
  { id: "4", name: "Region IV", states: "AL, FL, GA, KY, MS, NC, SC, TN" },
  { id: "5", name: "Region V", states: "IL, IN, MI, MN, OH, WI" },
  { id: "6", name: "Region VI", states: "AR, LA, NM, OK, TX" },
  { id: "7", name: "Region VII", states: "IA, KS, MO, NE" },
  { id: "8", name: "Region VIII", states: "CO, MT, ND, SD, UT, WY" },
  { id: "9", name: "Region IX", states: "AZ, CA, HI, NV, AS, GU" },
  { id: "10", name: "Region X", states: "AK, ID, OR, WA" },
];

// Official T-MSIS Versions (from CMS)
const TMSIS_VERSIONS = [
  { id: "3.12.0", name: "v3.12.0", status: "supported", description: "Legacy version" },
  { id: "4.1.0", name: "v4.1.0", status: "current", description: "Current production version" },
];

interface FileTypeConfig {
  enabled: boolean;
  deadlineDays: number;
  required: boolean;
  enabledSegments?: Record<string, boolean>; // Track which segments are enabled (segment code -> enabled)
}

// Notification roles - assigned to users from Entra ID
const NOTIFICATION_ROLES = [
  {
    id: "tmsis_coordinator",
    name: "Primary Coordinator",
    description: "Primary point of contact for all T-MSIS submissions",
    icon: Shield,
    notifications: ["submission_complete", "submission_failed", "deadline_reminder", "cms_updates"],
  },
  {
    id: "data_quality_lead",
    name: "Data Quality Lead",
    description: "Receives alerts on measure failures and quality issues",
    icon: Target,
    notifications: ["measure_failed", "threshold_breach", "quality_report"],
  },
  {
    id: "submission_manager",
    name: "Submission Manager",
    description: "Manages submission workflow and approvals",
    icon: FileText,
    notifications: ["submission_pending", "submission_complete", "resubmission_required"],
  },
  {
    id: "backup_contact",
    name: "Secondary Coordinator",
    description: "Escalation contact when primary is unavailable",
    icon: Users,
    notifications: ["escalation", "urgent_alerts"],
  },
];

// Notification types available
const NOTIFICATION_TYPES = [
  { id: "submission_complete", name: "Submission Complete", description: "When a submission finishes processing" },
  { id: "submission_failed", name: "Submission Failed", description: "When a submission fails validation" },
  { id: "submission_pending", name: "Submission Pending", description: "When a submission requires review" },
  { id: "measure_failed", name: "Measure Failed", description: "When a DQ measure exceeds threshold" },
  { id: "threshold_breach", name: "Threshold Breach", description: "Critical threshold violations" },
  { id: "deadline_reminder", name: "Deadline Reminder", description: "Upcoming submission deadlines" },
  { id: "resubmission_required", name: "Resubmission Required", description: "When corrections are needed" },
  { id: "quality_report", name: "Quality Report", description: "Weekly/monthly quality summaries" },
  { id: "cms_updates", name: "CMS Updates", description: "Policy and threshold changes from CMS" },
  { id: "escalation", name: "Escalation", description: "Escalated issues requiring attention" },
  { id: "urgent_alerts", name: "Urgent Alerts", description: "Time-sensitive critical alerts" },
];

// Contact assignment - links Entra ID user to notification role
interface ContactAssignment {
  id: string;
  userId: string; // References Entra ID user
  notificationRoleId: string;
  isPrimary: boolean;
  notifications: string[]; // Customizable notification preferences
  emailEnabled: boolean;
  smsEnabled: boolean;
}

// Legacy Contact interface kept for backward compatibility
interface Contact {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  isPrimary: boolean;
}

// Valid Values List (VVL) record interface
interface VVLRecord {
  vvl_order: number;
  vvl_field: string;
  vvl_name: string;
  vvl_code: string;
  vvl_code_description: string;
  effective_start_date: string;
  effective_end_date: string;
}

// Valid Values File metadata
interface VVLFile {
  id: string;
  filename: string;
  uploadedAt: string;
  recordCount: number;
  records: VVLRecord[];
}

interface StateConfig {
  stateCode: string;
  stateName: string;
  cmsRegion: string;
  tmsisVersion: string;
  reportingFrequency: "quarterly" | "monthly";
  fiscalYearStart: string;
  submissionWindowDays: number;
  autoLockEnabled: boolean;
  autoLockDays: number;
  // Submission deadline settings
  submissionDeadlineDay: number; // Day of month (1-28) for fixed type
  submissionDeadlineType: "fixed" | "custom";
  submissionDeadlineBusinessDay: number; // Business day of month (5, 10, 20, 25) for custom type
  // Quality score targets by priority category (CMS standards)
  qualityTargetCritical: number;    // Critical Priority: Issues making data unusable/affecting TAF (Target: 100%)
  qualityTargetHigh: number;        // High Priority: Accuracy/completeness issues impacting research (Target: 99%)
  qualityTargetExpenditures: number; // Expenditures: Specific focus area for data quality (Target: 95%)
  fileTypes: Record<string, FileTypeConfig>;
  // New: Contact assignments from Entra ID users
  contactAssignments: ContactAssignment[];
  // Legacy contacts (kept for backward compatibility)
  contacts: Contact[];
  // Valid Values List files
  vvlFiles: VVLFile[];
}

const DEFAULT_STATE_CONFIG: StateConfig = {
  stateCode: "NC",
  stateName: "North Carolina",
  cmsRegion: "4",
  tmsisVersion: "4.1.0",
  reportingFrequency: "monthly",
  fiscalYearStart: "10",
  submissionWindowDays: 30,
  autoLockEnabled: true,
  autoLockDays: 14,
  // Default submission deadline: 10th of every month
  submissionDeadlineDay: 10,
  submissionDeadlineType: "fixed",
  submissionDeadlineBusinessDay: 10, // Default: 10th business day
  // Quality score targets by priority category (CMS standards)
  qualityTargetCritical: 100,     // Critical Priority: Issues making data unusable/affecting TAF
  qualityTargetHigh: 99,          // High Priority: Accuracy/completeness issues
  qualityTargetExpenditures: 95,  // Expenditures: Specific focus area
  // Contact assignments from Entra ID users
  contactAssignments: [
    {
      id: "1",
      userId: "1", // Sarah Johnson (Admin)
      notificationRoleId: "tmsis_coordinator",
      isPrimary: true,
      notifications: ["submission_complete", "submission_failed", "deadline_reminder", "cms_updates"],
      emailEnabled: true,
      smsEnabled: false,
    },
    {
      id: "2",
      userId: "2", // Mike Chen (Analyst)
      notificationRoleId: "data_quality_lead",
      isPrimary: false,
      notifications: ["measure_failed", "threshold_breach", "quality_report"],
      emailEnabled: true,
      smsEnabled: true,
    },
  ],
  fileTypes: {
    ELG: { enabled: true, deadlineDays: 45, required: true },
    CLT: { enabled: true, deadlineDays: 60, required: true },
    CIP: { enabled: true, deadlineDays: 60, required: true },
    COT: { enabled: true, deadlineDays: 60, required: true },
    CRX: { enabled: true, deadlineDays: 60, required: true },
    PRV: { enabled: true, deadlineDays: 45, required: true },
    MCO: { enabled: true, deadlineDays: 45, required: false },
    TPL: { enabled: false, deadlineDays: 60, required: false },
  },
  contacts: [
    { id: "1", name: "Sarah Johnson", role: "Primary Coordinator", email: "sarah.johnson@dhhs.nc.gov", phone: "(919) 555-0123", isPrimary: true },
    { id: "2", name: "Michael Chen", role: "Data Quality Lead", email: "michael.chen@dhhs.nc.gov", phone: "(919) 555-0124", isPrimary: false },
  ],
  vvlFiles: [],
};

const STORAGE_KEY = "torqe_state_configuration";

export default function StateConfiguration() {
  const { toast } = useToast();
  const [config, setConfig] = useState<StateConfig>(DEFAULT_STATE_CONFIG);
  const [originalConfig, setOriginalConfig] = useState<StateConfig>(DEFAULT_STATE_CONFIG);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  // Track which file types are expanded to show segments
  const [expandedFileTypes, setExpandedFileTypes] = useState<Set<string>>(new Set());
  // Get users from shared context (fetched from backend or Azure AD)
  const { users, isLoading: isLoadingUsers } = useUsers();

  const toggleFileTypeExpansion = (fileTypeId: string) => {
    setExpandedFileTypes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(fileTypeId)) {
        newSet.delete(fileTypeId);
      } else {
        newSet.add(fileTypeId);
      }
      return newSet;
    });
  };

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setConfig(parsed);
        setOriginalConfig(parsed);
      } catch (e) {
        console.error("Failed to load state configuration:", e);
      }
    }
  }, []);

  useEffect(() => {
    setHasChanges(JSON.stringify(config) !== JSON.stringify(originalConfig));
  }, [config, originalConfig]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      setOriginalConfig(config);
      toast({
        title: "Configuration saved",
        description: "State configuration has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error saving",
        description: "Could not save configuration. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    setConfig(originalConfig);
    toast({
      title: "Changes discarded",
      description: "Configuration reverted to last saved state.",
    });
  };

  const updateFileType = (fileId: string, updates: Partial<FileTypeConfig>) => {
    setConfig(prev => ({
      ...prev,
      fileTypes: {
        ...prev.fileTypes,
        [fileId]: { ...prev.fileTypes[fileId], ...updates }
      }
    }));
  };

  const toggleSegmentEnabled = (fileTypeId: string, segmentCode: string, enabled: boolean) => {
    setConfig(prev => {
      const currentFileType = prev.fileTypes[fileTypeId] || { enabled: true, deadlineDays: 45, required: false };
      const currentEnabledSegments = currentFileType.enabledSegments || {};
      return {
        ...prev,
        fileTypes: {
          ...prev.fileTypes,
          [fileTypeId]: {
            ...currentFileType,
            enabledSegments: {
              ...currentEnabledSegments,
              [segmentCode]: enabled
            }
          }
        }
      };
    });
  };

  const isSegmentEnabled = (fileTypeId: string, segmentCode: string): boolean => {
    const fileType = config.fileTypes[fileTypeId];
    if (!fileType?.enabledSegments) return true; // Default to enabled if not set
    return fileType.enabledSegments[segmentCode] !== false; // Default to enabled if not explicitly set to false
  };

  const saveContact = (contact: Contact) => {
    setConfig(prev => {
      const existing = prev.contacts.find(c => c.id === contact.id);
      if (existing) {
        return {
          ...prev,
          contacts: prev.contacts.map(c => c.id === contact.id ? contact : c)
        };
      } else {
        return {
          ...prev,
          contacts: [...prev.contacts, { ...contact, id: Date.now().toString() }]
        };
      }
    });
    setIsContactDialogOpen(false);
    setEditingContact(null);
  };

  const removeContact = (contactId: string) => {
    setConfig(prev => ({
      ...prev,
      contacts: prev.contacts.filter(c => c.id !== contactId)
    }));
  };

  const setPrimaryContact = (contactId: string) => {
    setConfig(prev => ({
      ...prev,
      contacts: prev.contacts.map(c => ({ ...c, isPrimary: c.id === contactId }))
    }));
  };

  // VVL File handling functions
  const parseVVLFile = (content: string): VVLRecord[] => {
    const lines = content.split(/\r?\n/).filter(line => line.trim());
    if (lines.length === 0) return [];

    // Detect delimiter: tab, pipe, or comma
    const firstLine = lines[0];
    let delimiter = '\t';
    if (firstLine.includes('|')) {
      delimiter = '|';
    } else if (firstLine.includes(',') && !firstLine.includes('\t')) {
      delimiter = ',';
    }

    // Skip header row
    const dataLines = lines.slice(1);
    const records: VVLRecord[] = [];

    for (const line of dataLines) {
      const parts = line.split(delimiter).map(p => p.trim().replace(/^["']|["']$/g, ''));
      if (parts.length >= 7) {
        records.push({
          vvl_order: parseInt(parts[0]) || 0,
          vvl_field: parts[1] || '',
          vvl_name: parts[2] || '',
          vvl_code: parts[3] || '',
          vvl_code_description: parts[4] || '',
          effective_start_date: parts[5] || '',
          effective_end_date: parts[6] || '',
        });
      }
    }

    return records;
  };

  const handleVVLFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (!content) {
        toast({
          title: "Error reading file",
          description: "Could not read the file content.",
          variant: "destructive",
        });
        return;
      }

      const records = parseVVLFile(content);
      if (records.length === 0) {
        toast({
          title: "No records found",
          description: "The file appears to be empty or has an invalid format.",
          variant: "destructive",
        });
        return;
      }

      const newVVLFile: VVLFile = {
        id: Date.now().toString(),
        filename: file.name,
        uploadedAt: new Date().toISOString(),
        recordCount: records.length,
        records,
      };

      setConfig(prev => ({
        ...prev,
        vvlFiles: [...prev.vvlFiles, newVVLFile],
      }));

      toast({
        title: "File uploaded successfully",
        description: `Loaded ${records.length} valid value records from ${file.name}`,
      });
    };

    reader.onerror = () => {
      toast({
        title: "Error reading file",
        description: "An error occurred while reading the file.",
        variant: "destructive",
      });
    };

    reader.readAsText(file);
  };

  const handleDeleteVVL = (fileId: string) => {
    setConfig(prev => ({
      ...prev,
      vvlFiles: prev.vvlFiles.filter(f => f.id !== fileId),
    }));
    toast({
      title: "File removed",
      description: "The VVL file has been removed from the configuration.",
    });
  };

  const handleDownloadVVL = (vvlFile: VVLFile) => {
    const headers = ['VVL_Order', 'VVL_Field', 'VVL_Name', 'VVL_Code', 'VVL_Code_Description', 'Effective Start Date', 'Effective End Date'];
    const rows = vvlFile.records.map(r => [
      r.vvl_order,
      r.vvl_field,
      r.vvl_name,
      r.vvl_code,
      r.vvl_code_description,
      r.effective_start_date,
      r.effective_end_date,
    ].join('\t'));

    const content = [headers.join('\t'), ...rows].join('\n');
    const blob = new Blob([content], { type: 'text/tab-separated-values' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = vvlFile.filename.replace(/\.[^.]+$/, '') + '_export.tsv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const currentRegion = CMS_REGIONS.find(r => r.id === config.cmsRegion);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">State Configuration</h1>
          <p className="text-muted-foreground mt-1">
            Configure T-MSIS submission settings for {config.stateName}.
          </p>
        </div>
        <div className="flex gap-2">
          {hasChanges && (
            <Button variant="outline" onClick={handleDiscard} disabled={isSaving}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Discard
            </Button>
          )}
          <Button onClick={handleSave} disabled={!hasChanges || isSaving}>
            {isSaving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>
      </div>

      {hasChanges && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-3">
          <Info className="h-5 w-5 text-amber-600" />
          <span className="text-sm text-amber-800">You have unsaved changes.</span>
        </div>
      )}

      {/* Quick Info Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-50 rounded-lg">
                <MapPin className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">State</p>
                <p className="text-xl font-bold">{config.stateCode}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-50 rounded-lg">
                <Building2 className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">CMS Region</p>
                <p className="text-xl font-bold">{currentRegion?.name}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-50 rounded-lg">
                <Settings className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">T-MSIS Version</p>
                <p className="text-xl font-bold">{config.tmsisVersion}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-50 rounded-lg">
                <Calendar className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Reporting</p>
                <p className="text-xl font-bold capitalize">{config.reportingFrequency}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile" className="gap-2">
            <Building2 className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="quality" className="gap-2">
            <Target className="h-4 w-4" />
            Quality & Deadlines
          </TabsTrigger>
          <TabsTrigger value="submissions" className="gap-2">
            <FileText className="h-4 w-4" />
            File Types
          </TabsTrigger>
          <TabsTrigger value="contacts" className="gap-2">
            <Users className="h-4 w-4" />
            Contacts
          </TabsTrigger>
          <TabsTrigger value="valid-values" className="gap-2">
            <FileUp className="h-4 w-4" />
            Valid Values
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  State Information
                </CardTitle>
                <CardDescription>Basic state identity and CMS regional assignment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>State Code</Label>
                    <Input
                      value={config.stateCode}
                      onChange={(e) => setConfig(prev => ({ ...prev, stateCode: e.target.value.toUpperCase().slice(0, 2) }))}
                      placeholder="NC"
                      className="font-mono text-lg font-bold"
                      maxLength={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>State Name</Label>
                    <Input
                      value={config.stateName}
                      onChange={(e) => setConfig(prev => ({ ...prev, stateName: e.target.value }))}
                      placeholder="North Carolina"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>CMS Region</Label>
                  <Select
                    value={config.cmsRegion}
                    onValueChange={(value) => setConfig(prev => ({ ...prev, cmsRegion: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue>
                        {currentRegion ? `${currentRegion.name} - ${currentRegion.states}` : "Select region"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {CMS_REGIONS.map(region => (
                        <SelectItem key={region.id} value={region.id}>
                          <span className="font-medium">{region.name}</span>
                          <span className="text-muted-foreground ml-2">({region.states})</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* T-MSIS Version */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  T-MSIS Version
                </CardTitle>
                <CardDescription>Data submission format specification version</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Current Version</Label>
                  <Select
                    value={config.tmsisVersion}
                    onValueChange={(value) => setConfig(prev => ({ ...prev, tmsisVersion: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue>
                        {TMSIS_VERSIONS.find(v => v.id === config.tmsisVersion)?.name}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {TMSIS_VERSIONS.map(version => (
                        <SelectItem key={version.id} value={version.id}>
                          <div className="flex items-center gap-3">
                            <span className="font-medium">{version.name}</span>
                            <Badge variant={version.status === "current" ? "default" : "outline"}>
                              {version.status === "current" ? "Current" : "Supported"}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg text-sm">
                  <p className="text-muted-foreground">
                    {TMSIS_VERSIONS.find(v => v.id === config.tmsisVersion)?.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Reporting Settings - Hidden as per requirement, reporting defaults to monthly */}
            {/*
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Reporting Settings
                </CardTitle>
                <CardDescription>Configure fiscal year and submission timing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label>Reporting Frequency</Label>
                    <Select
                      value={config.reportingFrequency}
                      onValueChange={(value: "quarterly" | "monthly") => setConfig(prev => ({ ...prev, reportingFrequency: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Fiscal Year Start</Label>
                    <Select
                      value={config.fiscalYearStart}
                      onValueChange={(value) => setConfig(prev => ({ ...prev, fiscalYearStart: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="01">January (Calendar Year)</SelectItem>
                        <SelectItem value="07">July (State Fiscal Year)</SelectItem>
                        <SelectItem value="10">October (Federal Fiscal Year)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Submission Window Opens</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min={1}
                        max={60}
                        value={config.submissionWindowDays}
                        onChange={(e) => setConfig(prev => ({ ...prev, submissionWindowDays: parseInt(e.target.value) || 30 }))}
                        className="w-20"
                      />
                      <span className="text-sm text-muted-foreground">days before deadline</span>
                    </div>
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-Lock Periods</Label>
                      <p className="text-sm text-muted-foreground">Automatically lock periods after deadline passes</p>
                    </div>
                    <Switch
                      checked={config.autoLockEnabled}
                      onCheckedChange={(checked) => setConfig(prev => ({ ...prev, autoLockEnabled: checked }))}
                    />
                  </div>

                  {config.autoLockEnabled && (
                    <div className="flex items-center gap-2 pl-0">
                      <span className="text-sm text-muted-foreground">Lock periods</span>
                      <Input
                        type="number"
                        min={1}
                        max={30}
                        value={config.autoLockDays}
                        onChange={(e) => setConfig(prev => ({ ...prev, autoLockDays: parseInt(e.target.value) || 14 }))}
                        className="w-16"
                      />
                      <span className="text-sm text-muted-foreground">days after deadline</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            */}
          </div>
        </TabsContent>

        {/* Quality & Deadlines Tab */}
        <TabsContent value="quality" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Submission Deadline Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Submission Deadline
                </CardTitle>
                <CardDescription>
                  Configure when submissions are due each month
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Deadline Type</Label>
                    <Select
                      value={config.submissionDeadlineType}
                      onValueChange={(value: "fixed" | "custom") => setConfig(prev => ({ ...prev, submissionDeadlineType: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixed">Fixed Day of Month</SelectItem>
                        <SelectItem value="custom">Custom Schedule</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {config.submissionDeadlineType === "fixed" && (
                    <div className="space-y-2">
                      <Label>Day of Month</Label>
                      <Select
                        value={String(config.submissionDeadlineDay)}
                        onValueChange={(value) => setConfig(prev => ({ ...prev, submissionDeadlineDay: parseInt(value) }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 5, 10, 15, 20, 25, 28].map(day => (
                            <SelectItem key={day} value={String(day)}>
                              {day === 10 ? `${day}th (CMS Standard)` : `${day}${day === 1 ? 'st' : day === 5 ? 'th' : 'th'}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Submissions are due by the {config.submissionDeadlineDay}th of each month
                      </p>
                    </div>
                  )}

                  {config.submissionDeadlineType === "custom" && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Business Day of Month</Label>
                        <Select
                          value={String(config.submissionDeadlineBusinessDay)}
                          onValueChange={(value) => setConfig(prev => ({ ...prev, submissionDeadlineBusinessDay: parseInt(value) }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1st Business Day</SelectItem>
                            <SelectItem value="5">5th Business Day</SelectItem>
                            <SelectItem value="10">10th Business Day (CMS Standard)</SelectItem>
                            <SelectItem value="15">15th Business Day</SelectItem>
                            <SelectItem value="20">20th Business Day</SelectItem>
                            <SelectItem value="25">25th Business Day</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          Submissions are due by the {config.submissionDeadlineBusinessDay}th business day of each month
                        </p>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <p className="text-sm text-blue-700">
                          <strong>Note:</strong> Business days exclude weekends and federal holidays.
                          The actual calendar date will vary each month.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-orange-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-orange-800">Current Deadline</p>
                      <p className="text-sm text-orange-700">
                        {config.submissionDeadlineType === "fixed"
                          ? `${config.submissionDeadlineDay}th calendar day of every month`
                          : `${config.submissionDeadlineBusinessDay}th business day of every month`}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quality Score Targets by Priority Category */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Quality Score Targets
                </CardTitle>
                <CardDescription>
                  Set quality targets by CMS priority category. These targets are displayed on dashboard charts and used to flag issues.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Three Priority Categories */}
                <div className="grid grid-cols-1 gap-4">
                  {/* Critical Priority */}
                  <div className="p-4 rounded-lg border-2 border-red-200 bg-red-50/50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full bg-red-500" />
                          <h4 className="font-semibold text-red-800">Critical Priority</h4>
                        </div>
                        <p className="text-sm text-red-700 mb-3">
                          Issues making data unusable or affecting the TAF (T-MSIS Analytic File)
                        </p>
                        <div className="flex items-center gap-3">
                          <Label className="text-red-700 text-sm">Target:</Label>
                          <Select
                            value={String(config.qualityTargetCritical)}
                            onValueChange={(value) => setConfig(prev => ({ ...prev, qualityTargetCritical: parseInt(value) }))}
                          >
                            <SelectTrigger className="w-32 bg-white border-red-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="100">100%</SelectItem>
                              <SelectItem value="99">99%</SelectItem>
                              <SelectItem value="98">98%</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-red-600">{config.qualityTargetCritical}%</p>
                        <p className="text-xs text-red-500">CMS Standard: 100%</p>
                      </div>
                    </div>
                  </div>

                  {/* High Priority */}
                  <div className="p-4 rounded-lg border-2 border-amber-200 bg-amber-50/50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full bg-amber-500" />
                          <h4 className="font-semibold text-amber-800">High Priority</h4>
                        </div>
                        <p className="text-sm text-amber-700 mb-3">
                          Accuracy/completeness issues impacting research and monitoring
                        </p>
                        <div className="flex items-center gap-3">
                          <Label className="text-amber-700 text-sm">Target:</Label>
                          <Select
                            value={String(config.qualityTargetHigh)}
                            onValueChange={(value) => setConfig(prev => ({ ...prev, qualityTargetHigh: parseInt(value) }))}
                          >
                            <SelectTrigger className="w-32 bg-white border-amber-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="100">100%</SelectItem>
                              <SelectItem value="99">99%</SelectItem>
                              <SelectItem value="98">98%</SelectItem>
                              <SelectItem value="97">97%</SelectItem>
                              <SelectItem value="95">95%</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-amber-600">{config.qualityTargetHigh}%</p>
                        <p className="text-xs text-amber-500">CMS Standard: 99%</p>
                      </div>
                    </div>
                  </div>

                  {/* Expenditures */}
                  <div className="p-4 rounded-lg border-2 border-emerald-200 bg-emerald-50/50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full bg-emerald-500" />
                          <h4 className="font-semibold text-emerald-800">Expenditures</h4>
                        </div>
                        <p className="text-sm text-emerald-700 mb-3">
                          Specific focus area for financial data quality and expenditure reporting
                        </p>
                        <div className="flex items-center gap-3">
                          <Label className="text-emerald-700 text-sm">Target:</Label>
                          <Select
                            value={String(config.qualityTargetExpenditures)}
                            onValueChange={(value) => setConfig(prev => ({ ...prev, qualityTargetExpenditures: parseInt(value) }))}
                          >
                            <SelectTrigger className="w-32 bg-white border-emerald-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="99">99%</SelectItem>
                              <SelectItem value="98">98%</SelectItem>
                              <SelectItem value="97">97%</SelectItem>
                              <SelectItem value="95">95%</SelectItem>
                              <SelectItem value="90">90%</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-emerald-600">{config.qualityTargetExpenditures}%</p>
                        <p className="text-xs text-emerald-500">CMS Standard: 95%</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Visual Summary */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Target Thresholds Summary</Label>
                  <div className="relative h-8 bg-gradient-to-r from-red-100 via-amber-100 to-emerald-100 rounded-lg border overflow-hidden">
                    {/* Markers for each target */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-red-500"
                      style={{ left: `${config.qualityTargetExpenditures}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-amber-500"
                      style={{ left: `${config.qualityTargetHigh}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-emerald-500"
                      style={{ left: `${config.qualityTargetCritical}%` }}
                    />
                    {/* Labels */}
                    <div className="absolute inset-0 flex items-center justify-between px-2 text-xs font-medium">
                      <span className="text-red-700">0%</span>
                      <span className="text-emerald-700">100%</span>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Below targets = flagged for review</span>
                    <span>Meeting targets = compliant</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Info Card */}
          <Card className="bg-blue-50 border-blue-100">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-800">CMS Priority Categories</p>
                  <ul className="text-sm text-blue-700 mt-1 space-y-1 list-disc list-inside">
                    <li><strong>Critical Priority (100%)</strong>: Data quality issues that make data unusable or affect the T-MSIS Analytic File (TAF)</li>
                    <li><strong>High Priority (99%)</strong>: Accuracy and completeness issues that impact research, monitoring, and policy analysis</li>
                    <li><strong>Expenditures (95%)</strong>: Focus area for financial data quality in claims and payment reporting</li>
                  </ul>
                  <p className="text-sm text-blue-700 mt-2">
                    These targets appear as reference lines on quality trend charts and are used to flag measures needing attention.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* File Types Tab */}
        <TabsContent value="submissions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                T-MSIS File Types
              </CardTitle>
              <CardDescription>
                Configure which file types are submitted and their deadlines. Click on a file type to view and configure its segments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]"></TableHead>
                    <TableHead className="w-[60px]">Enabled</TableHead>
                    <TableHead>File Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="w-[100px]">Segments</TableHead>
                    <TableHead className="w-[140px]">Deadline (days)</TableHead>
                    <TableHead className="w-[100px]">Required</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {FILE_TYPES.map(fileType => {
                    const ftConfig = config.fileTypes[fileType.id];
                    const isExpanded = expandedFileTypes.has(fileType.id);
                    const segments = FILE_SEGMENTS[fileType.id] || [];
                    return (
                      <React.Fragment key={fileType.id}>
                        <TableRow
                          className={`${!ftConfig?.enabled ? "opacity-50" : ""} ${isExpanded ? "bg-muted/30" : ""} cursor-pointer hover:bg-muted/20`}
                          onClick={() => toggleFileTypeExpansion(fileType.id)}
                        >
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => toggleFileTypeExpansion(fileType.id)}
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                            </Button>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Switch
                              checked={ftConfig?.enabled ?? false}
                              onCheckedChange={(checked) => updateFileType(fileType.id, { enabled: checked })}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-medium">{fileType.id}</span>
                              <span className="text-muted-foreground">({fileType.name})</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {fileType.description}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                              {fileType.segmentCount} segments
                            </Badge>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                min={1}
                                max={120}
                                value={ftConfig?.deadlineDays ?? 45}
                                onChange={(e) => updateFileType(fileType.id, { deadlineDays: parseInt(e.target.value) || 45 })}
                                className="w-20 h-8"
                                disabled={!ftConfig?.enabled}
                              />
                              <span className="text-xs text-muted-foreground">days</span>
                            </div>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Switch
                              checked={ftConfig?.required ?? false}
                              onCheckedChange={(checked) => updateFileType(fileType.id, { required: checked })}
                              disabled={!ftConfig?.enabled}
                            />
                          </TableCell>
                        </TableRow>
                        {/* Expanded segment rows */}
                        {isExpanded && segments.map((segment, idx) => {
                          const segmentEnabled = isSegmentEnabled(fileType.id, segment.code);
                          const isRequiredSegment = segment.isRequired;
                          return (
                            <TableRow
                              key={`${fileType.id}-${segment.code}`}
                              className={`bg-muted/10 hover:bg-muted/20 ${!segmentEnabled ? "opacity-50" : ""}`}
                            >
                              <TableCell></TableCell>
                              <TableCell>
                                <Switch
                                  checked={segmentEnabled}
                                  onCheckedChange={(checked) => toggleSegmentEnabled(fileType.id, segment.code, checked)}
                                  disabled={!ftConfig?.enabled || isRequiredSegment}
                                />
                              </TableCell>
                              <TableCell colSpan={2}>
                                <div className="flex items-center gap-3 pl-4">
                                  <div className={`w-1.5 h-1.5 rounded-full ${segmentEnabled ? "bg-emerald-500" : "bg-muted-foreground/40"}`} />
                                  <div className="flex items-center gap-2">
                                    <code className="px-2 py-0.5 bg-muted rounded text-xs font-mono">
                                      {segment.code}
                                    </code>
                                    <span className="text-sm">{segment.name}</span>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={segment.recordType === 'header' ? 'default' : segment.recordType === 'trailer' ? 'secondary' : 'outline'}
                                  className="text-xs"
                                >
                                  {segment.recordType}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <span className="text-xs text-muted-foreground">
                                  {segment.description}
                                </span>
                              </TableCell>
                              <TableCell>
                                {isRequiredSegment ? (
                                  <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                                    Required
                                  </Badge>
                                ) : (
                                  <span className="text-xs text-muted-foreground">Optional</span>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="border-t pt-4 bg-muted/30">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Info className="h-4 w-4" />
                Click on a file type row to expand and view its segments. Deadline days are calculated from the end of each reporting period.
              </div>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Contacts Tab - New Entra ID User Assignment */}
        <TabsContent value="contacts" className="space-y-6">
          {/* Notification Roles Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {NOTIFICATION_ROLES.map(role => {
              const RoleIcon = role.icon;
              const assignments = config.contactAssignments || [];
              const assignment = assignments.find(a => a.notificationRoleId === role.id);
              const assignedUser = assignment ? users.find(u => u.id === assignment.userId) : null;
              return (
                <Card key={role.id} className="bg-card">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-muted">
                        <RoleIcon className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm">{role.name}</h4>
                        {assignedUser ? (
                          <p className="text-xs text-foreground truncate">{assignedUser.full_name}</p>
                        ) : (
                          <p className="text-xs text-muted-foreground">Not assigned</p>
                        )}
                      </div>
                      {assignment && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Assigned Contacts */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="h-5 w-5" />
                    Notification Contacts
                  </CardTitle>
                  <CardDescription>
                    Assign users from Entra ID to notification roles for {config.stateName}
                  </CardDescription>
                </div>
                <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={() => setEditingContact(null)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Assign User
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Assign Notification Role</DialogTitle>
                      <DialogDescription>
                        Select a user from your Entra ID directory and assign a notification role
                      </DialogDescription>
                    </DialogHeader>
                    <ContactAssignmentForm
                      assignment={null}
                      existingAssignments={config.contactAssignments || []}
                      users={users}
                      onSave={(assignment) => {
                        setConfig(prev => ({
                          ...prev,
                          contactAssignments: [...(prev.contactAssignments || []), { ...assignment, id: Date.now().toString() }]
                        }));
                        setIsContactDialogOpen(false);
                      }}
                      onCancel={() => setIsContactDialogOpen(false)}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(config.contactAssignments || []).map(assignment => {
                  const user = users.find(u => u.id === assignment.userId);
                  const role = NOTIFICATION_ROLES.find(r => r.id === assignment.notificationRoleId);
                  const RoleIcon = role?.icon || User;
                  if (!user || !role) return null;

                  return (
                    <div
                      key={assignment.id}
                      className={`p-4 rounded-lg border ${assignment.isPrimary ? "border-primary/30 bg-primary/5" : "bg-card"}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`p-2 rounded-full ${assignment.isPrimary ? "bg-primary/10" : "bg-muted"}`}>
                            <RoleIcon className={`h-5 w-5 ${assignment.isPrimary ? "text-primary" : "text-muted-foreground"}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-medium">{user.full_name}</h4>
                              <Badge variant="outline" className="text-muted-foreground">
                                {user.role_name}
                              </Badge>
                              {assignment.isPrimary && (
                                <Badge variant="default">Primary</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{role.name}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm">
                              <a href={`mailto:${user.email}`} className="flex items-center gap-1 text-foreground hover:underline">
                                <Mail className="h-3 w-3" />
                                {user.email}
                              </a>
                              <span className="text-muted-foreground">{user.department || 'T-MSIS'}</span>
                            </div>
                            {/* Notification preferences */}
                            <div className="flex items-center gap-3 mt-3">
                              <div className="flex items-center gap-1.5">
                                {assignment.emailEnabled ? (
                                  <Mail className="h-3.5 w-3.5 text-emerald-500" />
                                ) : (
                                  <Mail className="h-3.5 w-3.5 text-muted-foreground/50" />
                                )}
                                <span className={`text-xs ${assignment.emailEnabled ? "text-emerald-600" : "text-muted-foreground"}`}>
                                  Email
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {assignment.smsEnabled ? (
                                  <Phone className="h-3.5 w-3.5 text-emerald-500" />
                                ) : (
                                  <Phone className="h-3.5 w-3.5 text-muted-foreground/50" />
                                )}
                                <span className={`text-xs ${assignment.smsEnabled ? "text-emerald-600" : "text-muted-foreground"}`}>
                                  SMS
                                </span>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {assignment.notifications.length} notification types
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {!assignment.isPrimary && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setConfig(prev => ({
                                  ...prev,
                                  contactAssignments: (prev.contactAssignments || []).map(a => ({
                                    ...a,
                                    isPrimary: a.id === assignment.id
                                  }))
                                }));
                              }}
                            >
                              Set Primary
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setConfig(prev => ({
                                ...prev,
                                contactAssignments: (prev.contactAssignments || []).filter(a => a.id !== assignment.id)
                              }));
                            }}
                            disabled={assignment.isPrimary}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {(!config.contactAssignments || config.contactAssignments.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No users assigned yet</p>
                    <p className="text-sm">Assign users from Entra ID to notification roles</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="bg-muted/50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Bell className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">How notifications work</p>
                  <ul className="text-sm text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                    <li>Users are imported from <strong>Entra ID</strong> (Azure AD) groups</li>
                    <li>Each notification role receives specific types of alerts</li>
                    <li>The <strong>Primary</strong> contact receives all escalated notifications</li>
                    <li>Enable Email or SMS per contact based on urgency preferences</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Valid Values Tab */}
        <TabsContent value="valid-values" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileUp className="h-5 w-5" />
                    Valid Values List (VVL) Files
                  </CardTitle>
                  <CardDescription>
                    Upload and manage Valid Values List files for T-MSIS data validation
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    id="vvl-file-upload"
                    accept=".csv,.txt,.psv"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleVVLFileUpload(file);
                        e.target.value = ''; // Reset input
                      }
                    }}
                  />
                  <Button
                    onClick={() => document.getElementById('vvl-file-upload')?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload VVL File
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {config.vvlFiles.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                  <FileUp className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-medium mb-2">No VVL Files Uploaded</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Upload a Valid Values List file to get started
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    Expected columns: VVL_Order, VVL_Field, VVL_Name, VVL_Code, VVL_Code_Description, Effective Start Date, Effective End Date
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById('vvl-file-upload')?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Select File
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {config.vvlFiles.map((vvlFile) => (
                    <Card key={vvlFile.id} className="border">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-orange-50 rounded-lg">
                              <FileText className="h-5 w-5 text-orange-600" />
                            </div>
                            <div>
                              <h4 className="font-medium">{vvlFile.filename}</h4>
                              <p className="text-sm text-muted-foreground">
                                {vvlFile.recordCount} records • Uploaded {new Date(vvlFile.uploadedAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDownloadVVL(vvlFile)}
                            >
                              <Download className="h-4 w-4 mr-1" />
                              Export
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteVVL(vvlFile.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="border rounded-lg overflow-hidden">
                          <div className="max-h-[400px] overflow-auto">
                            <Table>
                              <TableHeader className="sticky top-0 bg-muted">
                                <TableRow>
                                  <TableHead className="w-[80px]">Order</TableHead>
                                  <TableHead className="w-[150px]">Field</TableHead>
                                  <TableHead className="w-[200px]">Name</TableHead>
                                  <TableHead className="w-[100px]">Code</TableHead>
                                  <TableHead>Code Description</TableHead>
                                  <TableHead className="w-[120px]">Start Date</TableHead>
                                  <TableHead className="w-[120px]">End Date</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {vvlFile.records.slice(0, 100).map((record, idx) => (
                                  <TableRow key={idx}>
                                    <TableCell className="font-mono text-sm">{record.vvl_order}</TableCell>
                                    <TableCell className="font-mono text-sm">{record.vvl_field}</TableCell>
                                    <TableCell className="text-sm">{record.vvl_name}</TableCell>
                                    <TableCell className="font-mono text-sm">{record.vvl_code}</TableCell>
                                    <TableCell className="text-sm">{record.vvl_code_description}</TableCell>
                                    <TableCell className="text-sm">{record.effective_start_date}</TableCell>
                                    <TableCell className="text-sm">{record.effective_end_date}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                          {vvlFile.records.length > 100 && (
                            <div className="p-3 bg-muted/50 border-t text-center text-sm text-muted-foreground">
                              Showing first 100 of {vvlFile.records.length} records
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="bg-blue-50 border-blue-100">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Valid Values List (VVL) File Format</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Upload a CSV, TXT (tab-delimited), or PSV (pipe-delimited) file with the following columns:
                  </p>
                  <div className="mt-2 p-2 bg-white rounded border border-blue-200 font-mono text-xs text-blue-800">
                    VVL_Order | VVL_Field | VVL_Name | VVL_Code | VVL_Code_Description | Effective Start Date | Effective End Date
                  </div>
                  <p className="text-sm text-blue-700 mt-2">
                    These values are used to validate T-MSIS data elements against CMS-approved code sets.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// New form for assigning Entra ID users to notification roles
function ContactAssignmentForm({
  assignment,
  existingAssignments,
  users,
  onSave,
  onCancel
}: {
  assignment: ContactAssignment | null;
  existingAssignments: ContactAssignment[];
  users: EntraUser[];
  onSave: (assignment: Omit<ContactAssignment, 'id'>) => void;
  onCancel: () => void;
}) {
  const [selectedUserId, setSelectedUserId] = useState(assignment?.userId || "");
  const [selectedRoleId, setSelectedRoleId] = useState(assignment?.notificationRoleId || "");
  const [emailEnabled, setEmailEnabled] = useState(assignment?.emailEnabled ?? true);
  const [smsEnabled, setSmsEnabled] = useState(assignment?.smsEnabled ?? false);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>(
    assignment?.notifications || []
  );

  // Get the role's default notifications when role changes
  const handleRoleChange = (roleId: string) => {
    setSelectedRoleId(roleId);
    const role = NOTIFICATION_ROLES.find(r => r.id === roleId);
    if (role) {
      setSelectedNotifications(role.notifications);
    }
  };

  const selectedUser = users.find(u => u.id === selectedUserId);
  const selectedRole = NOTIFICATION_ROLES.find(r => r.id === selectedRoleId);

  // Filter out users already assigned to the selected role
  const availableUsers = users.filter(user => {
    const existingForRole = existingAssignments.find(
      a => a.notificationRoleId === selectedRoleId && a.userId === user.id
    );
    return !existingForRole || assignment?.userId === user.id;
  });

  const handleSave = () => {
    if (!selectedUserId || !selectedRoleId) return;
    onSave({
      userId: selectedUserId,
      notificationRoleId: selectedRoleId,
      isPrimary: existingAssignments.length === 0,
      notifications: selectedNotifications,
      emailEnabled,
      smsEnabled,
    });
  };

  return (
    <div className="space-y-6">
      {/* User Selection */}
      <div className="space-y-2">
        <Label>Select User from Entra ID</Label>
        <Select value={selectedUserId} onValueChange={setSelectedUserId}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a user..." />
          </SelectTrigger>
          <SelectContent>
            {availableUsers.map(user => (
              <SelectItem key={user.id} value={user.id}>
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                    {user.full_name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <span className="font-medium">{user.full_name}</span>
                    <span className="text-muted-foreground ml-2 text-xs">{user.role_name}</span>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedUser && (
          <p className="text-xs text-muted-foreground">{selectedUser.email} • {selectedUser.department || 'T-MSIS'}</p>
        )}
      </div>

      {/* Role Selection */}
      <div className="space-y-2">
        <Label>Notification Role</Label>
        <Select value={selectedRoleId} onValueChange={handleRoleChange}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a role..." />
          </SelectTrigger>
          <SelectContent>
            {NOTIFICATION_ROLES.map(role => {
              const RoleIcon = role.icon;
              return (
                <SelectItem key={role.id} value={role.id}>
                  <div className="flex items-center gap-2">
                    <RoleIcon className="h-4 w-4" />
                    <span>{role.name}</span>
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        {selectedRole && (
          <p className="text-xs text-muted-foreground">{selectedRole.description}</p>
        )}
      </div>

      {/* Notification Preferences */}
      <div className="space-y-3">
        <Label>Notification Channels</Label>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Checkbox
              id="email"
              checked={emailEnabled}
              onCheckedChange={(checked) => setEmailEnabled(checked as boolean)}
            />
            <label htmlFor="email" className="text-sm flex items-center gap-1.5 cursor-pointer">
              <Mail className="h-4 w-4" />
              Email Notifications
            </label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="sms"
              checked={smsEnabled}
              onCheckedChange={(checked) => setSmsEnabled(checked as boolean)}
            />
            <label htmlFor="sms" className="text-sm flex items-center gap-1.5 cursor-pointer">
              <Phone className="h-4 w-4" />
              SMS Alerts
            </label>
          </div>
        </div>
      </div>

      {/* Notification Types (if role selected) */}
      {selectedRole && (
        <div className="space-y-3">
          <Label>Notification Types</Label>
          <div className="grid grid-cols-2 gap-2 p-3 bg-muted/30 rounded-lg border">
            {NOTIFICATION_TYPES.filter(nt => selectedRole.notifications.includes(nt.id)).map(nt => (
              <div key={nt.id} className="flex items-center gap-2">
                <Checkbox
                  id={nt.id}
                  checked={selectedNotifications.includes(nt.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedNotifications([...selectedNotifications, nt.id]);
                    } else {
                      setSelectedNotifications(selectedNotifications.filter(n => n !== nt.id));
                    }
                  }}
                />
                <label htmlFor={nt.id} className="text-xs cursor-pointer">
                  {nt.name}
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSave} disabled={!selectedUserId || !selectedRoleId}>
          Assign User
        </Button>
      </DialogFooter>
    </div>
  );
}

// Legacy form kept for backward compatibility
function ContactForm({
  contact,
  onSave,
  onCancel
}: {
  contact: Contact | null;
  onSave: (contact: Contact) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<Contact>(contact || {
    id: "",
    name: "",
    role: "",
    email: "",
    phone: "",
    isPrimary: false,
  });

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Name</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          placeholder="John Smith"
        />
      </div>
      <div className="space-y-2">
        <Label>Role</Label>
        <Input
          value={formData.role}
          onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
          placeholder="Primary Coordinator"
        />
      </div>
      <div className="space-y-2">
        <Label>Email</Label>
        <Input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          placeholder="john.smith@dhhs.nc.gov"
        />
      </div>
      <div className="space-y-2">
        <Label>Phone</Label>
        <Input
          value={formData.phone}
          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
          placeholder="(919) 555-1234"
        />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(formData)} disabled={!formData.name || !formData.email}>
          {contact ? "Update" : "Add"} Contact
        </Button>
      </DialogFooter>
    </div>
  );
}
