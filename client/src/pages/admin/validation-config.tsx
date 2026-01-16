import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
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
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useStateConfig } from "@/hooks/use-state-config";
import {
  ChevronLeft,
  Save,
  RotateCcw,
  Loader2,
  FileText,
  Info,
  Edit,
  Plus,
  CheckCircle2,
  XCircle,
  Globe,
  FileCode,
  Play,
  Copy,
  ListOrdered,
  AlertTriangle,
  Trash2,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

// ============================================================================
// TYPES
// ============================================================================

interface FileTypeConfig {
  code: string;
  entityCode: string;
  name: string;
  headerRecordId: string;
  headerFileName: string;
  hasSubmissionMethod: boolean;
  category: string;
  required: boolean;
  displayOrder: number;
  isActive: boolean;
}

interface StateConfig {
  fipsCode: string;
  stateCode: string;
  stateName: string;
  isActive: boolean;
}

interface FilenamePattern {
  pattern: string;
  formatDescription: string;
  example: string;
}

interface ValidationTestResult {
  isValid: boolean;
  components?: {
    environment: string;
    state: string;
    action: string;
    entity: string;
    period: string;
    sequence: string;
    extension: string;
  };
  error?: string;
}

interface HeaderFieldConfig {
  position: number;
  name: string;
  dataElement: string;
  description: string;
  dataType: 'string' | 'number' | 'date' | 'code';
  isRequired: boolean;
  validValues?: string[];
  pattern?: string;
  maxLength?: number;
  minValue?: number;
  maxValue?: number;
  dateFormat?: string;
  conditional?: {
    appliesTo: string[];
    required: boolean;
  };
}

interface HeaderValidationRule {
  ruleCode: string;
  ruleName: string;
  description: string;
  fieldName: string;
  isEnabled: boolean;
  severity: 'error' | 'warning';
  appliesTo: 'all' | string[];
}

// ============================================================================
// INITIAL DATA (mirrors server config)
// ============================================================================

const INITIAL_FILE_TYPES: FileTypeConfig[] = [
  { code: 'ELG', entityCode: 'E', name: 'Eligibility', headerRecordId: 'ELG00001', headerFileName: 'ELIGIBILITY', hasSubmissionMethod: true, category: 'eligibility', required: true, displayOrder: 1, isActive: true },
  { code: 'CLT', entityCode: 'L', name: 'Long-term Care Claims', headerRecordId: 'CLT00001', headerFileName: 'LONGTERM', hasSubmissionMethod: false, category: 'claims', required: true, displayOrder: 2, isActive: true },
  { code: 'CIP', entityCode: 'I', name: 'Inpatient Claims', headerRecordId: 'CIP00001', headerFileName: 'INPATIENT', hasSubmissionMethod: false, category: 'claims', required: true, displayOrder: 3, isActive: true },
  { code: 'COT', entityCode: 'O', name: 'Outpatient Claims', headerRecordId: 'COT00001', headerFileName: 'OUTPATIENT', hasSubmissionMethod: false, category: 'claims', required: true, displayOrder: 4, isActive: true },
  { code: 'CRX', entityCode: 'R', name: 'Pharmacy Claims', headerRecordId: 'CRX00001', headerFileName: 'PHARMACY', hasSubmissionMethod: false, category: 'claims', required: true, displayOrder: 5, isActive: true },
  { code: 'MCR', entityCode: 'M', name: 'Managed Care', headerRecordId: 'MCR00001', headerFileName: 'MANAGEDCARE', hasSubmissionMethod: true, category: 'managed_care', required: true, displayOrder: 6, isActive: true },
  { code: 'PRV', entityCode: 'P', name: 'Provider', headerRecordId: 'PRV00001', headerFileName: 'PROVIDER', hasSubmissionMethod: true, category: 'provider', required: true, displayOrder: 7, isActive: true },
  { code: 'TPL', entityCode: 'T', name: 'Third Party Liability', headerRecordId: 'TPL00001', headerFileName: 'TPL', hasSubmissionMethod: true, category: 'tpl', required: false, displayOrder: 8, isActive: true },
  { code: 'FTX', entityCode: 'F', name: 'Financial Transactions', headerRecordId: 'FTX00001', headerFileName: 'FINANCIAL', hasSubmissionMethod: false, category: 'financial', required: true, displayOrder: 9, isActive: true },
];

const INITIAL_STATES: StateConfig[] = [
  { fipsCode: '01', stateCode: 'AL', stateName: 'Alabama', isActive: true },
  { fipsCode: '02', stateCode: 'AK', stateName: 'Alaska', isActive: true },
  { fipsCode: '04', stateCode: 'AZ', stateName: 'Arizona', isActive: true },
  { fipsCode: '05', stateCode: 'AR', stateName: 'Arkansas', isActive: true },
  { fipsCode: '06', stateCode: 'CA', stateName: 'California', isActive: true },
  { fipsCode: '08', stateCode: 'CO', stateName: 'Colorado', isActive: true },
  { fipsCode: '09', stateCode: 'CT', stateName: 'Connecticut', isActive: true },
  { fipsCode: '10', stateCode: 'DE', stateName: 'Delaware', isActive: true },
  { fipsCode: '11', stateCode: 'DC', stateName: 'District of Columbia', isActive: true },
  { fipsCode: '12', stateCode: 'FL', stateName: 'Florida', isActive: true },
  { fipsCode: '13', stateCode: 'GA', stateName: 'Georgia', isActive: true },
  { fipsCode: '15', stateCode: 'HI', stateName: 'Hawaii', isActive: true },
  { fipsCode: '16', stateCode: 'ID', stateName: 'Idaho', isActive: true },
  { fipsCode: '17', stateCode: 'IL', stateName: 'Illinois', isActive: true },
  { fipsCode: '18', stateCode: 'IN', stateName: 'Indiana', isActive: true },
  { fipsCode: '19', stateCode: 'IA', stateName: 'Iowa', isActive: true },
  { fipsCode: '20', stateCode: 'KS', stateName: 'Kansas', isActive: true },
  { fipsCode: '21', stateCode: 'KY', stateName: 'Kentucky', isActive: true },
  { fipsCode: '22', stateCode: 'LA', stateName: 'Louisiana', isActive: true },
  { fipsCode: '23', stateCode: 'ME', stateName: 'Maine', isActive: true },
  { fipsCode: '24', stateCode: 'MD', stateName: 'Maryland', isActive: true },
  { fipsCode: '25', stateCode: 'MA', stateName: 'Massachusetts', isActive: true },
  { fipsCode: '26', stateCode: 'MI', stateName: 'Michigan', isActive: true },
  { fipsCode: '27', stateCode: 'MN', stateName: 'Minnesota', isActive: true },
  { fipsCode: '28', stateCode: 'MS', stateName: 'Mississippi', isActive: true },
  { fipsCode: '29', stateCode: 'MO', stateName: 'Missouri', isActive: true },
  { fipsCode: '30', stateCode: 'MT', stateName: 'Montana', isActive: true },
  { fipsCode: '31', stateCode: 'NE', stateName: 'Nebraska', isActive: true },
  { fipsCode: '32', stateCode: 'NV', stateName: 'Nevada', isActive: true },
  { fipsCode: '33', stateCode: 'NH', stateName: 'New Hampshire', isActive: true },
  { fipsCode: '34', stateCode: 'NJ', stateName: 'New Jersey', isActive: true },
  { fipsCode: '35', stateCode: 'NM', stateName: 'New Mexico', isActive: true },
  { fipsCode: '36', stateCode: 'NY', stateName: 'New York', isActive: true },
  { fipsCode: '37', stateCode: 'NC', stateName: 'North Carolina', isActive: true },
  { fipsCode: '38', stateCode: 'ND', stateName: 'North Dakota', isActive: true },
  { fipsCode: '39', stateCode: 'OH', stateName: 'Ohio', isActive: true },
  { fipsCode: '40', stateCode: 'OK', stateName: 'Oklahoma', isActive: true },
  { fipsCode: '41', stateCode: 'OR', stateName: 'Oregon', isActive: true },
  { fipsCode: '42', stateCode: 'PA', stateName: 'Pennsylvania', isActive: true },
  { fipsCode: '44', stateCode: 'RI', stateName: 'Rhode Island', isActive: true },
  { fipsCode: '45', stateCode: 'SC', stateName: 'South Carolina', isActive: true },
  { fipsCode: '46', stateCode: 'SD', stateName: 'South Dakota', isActive: true },
  { fipsCode: '47', stateCode: 'TN', stateName: 'Tennessee', isActive: true },
  { fipsCode: '48', stateCode: 'TX', stateName: 'Texas', isActive: true },
  { fipsCode: '49', stateCode: 'UT', stateName: 'Utah', isActive: true },
  { fipsCode: '50', stateCode: 'VT', stateName: 'Vermont', isActive: true },
  { fipsCode: '51', stateCode: 'VA', stateName: 'Virginia', isActive: true },
  { fipsCode: '53', stateCode: 'WA', stateName: 'Washington', isActive: true },
  { fipsCode: '54', stateCode: 'WV', stateName: 'West Virginia', isActive: true },
  { fipsCode: '55', stateCode: 'WI', stateName: 'Wisconsin', isActive: true },
  { fipsCode: '56', stateCode: 'WY', stateName: 'Wyoming', isActive: true },
  { fipsCode: '72', stateCode: 'PR', stateName: 'Puerto Rico', isActive: true },
  { fipsCode: '78', stateCode: 'VI', stateName: 'Virgin Islands', isActive: true },
];

const INITIAL_PATTERN: FilenamePattern = {
  pattern: '^([PT])_([A-Z]{2})_([CRU])([ELIORMPTF])_(\\d{6})_(\\d{2})\\.(\\w+)$',
  formatDescription: '{Env}_{State}_{Action}{Entity}_{YYYYMM}_{Seq}.txt',
  example: 'P_NC_CE_202601_01.txt',
};

const VALID_EXTENSIONS = ['txt', 'psv'];

const CATEGORIES = [
  { value: 'eligibility', label: 'Eligibility' },
  { value: 'claims', label: 'Claims' },
  { value: 'managed_care', label: 'Managed Care' },
  { value: 'provider', label: 'Provider' },
  { value: 'tpl', label: 'Third Party Liability' },
  { value: 'financial', label: 'Financial' },
];

const INITIAL_HEADER_FIELDS: HeaderFieldConfig[] = [
  { position: 0, name: 'RECORD-ID', dataElement: 'N/A', description: 'Header record identifier (e.g., ELG00001)', dataType: 'string', isRequired: true, pattern: '^[A-Z]{3}00001$', maxLength: 8 },
  { position: 1, name: 'DATA-DICTIONARY-VERSION', dataElement: 'DE xxx001', description: 'T-MSIS Data Dictionary version used', dataType: 'string', isRequired: true, pattern: '^V\\d+\\.\\d+\\.\\d+$', maxLength: 10 },
  { position: 2, name: 'SUBMISSION-TYPE', dataElement: 'DE xxx002', description: 'Type of submission (Create, Replace, Update)', dataType: 'code', isRequired: true, validValues: ['C', 'R', 'U'], maxLength: 1 },
  { position: 3, name: 'FILE-ENCODING-SPECIFICATION', dataElement: 'DE xxx003', description: 'File encoding format (typically PSV)', dataType: 'code', isRequired: true, validValues: ['PSV', 'CSV', 'TXT'], maxLength: 3 },
  { position: 4, name: 'DATA-MAPPING-DOCUMENT-VERSION', dataElement: 'DE xxx004', description: 'Data mapping document version', dataType: 'string', isRequired: true, pattern: '^V\\d+\\.\\d+\\.\\d+$', maxLength: 10 },
  { position: 5, name: 'FILE-NAME', dataElement: 'DE xxx005', description: 'Name identifying the file type (e.g., ELIGIBILITY)', dataType: 'string', isRequired: true, maxLength: 50 },
  { position: 6, name: 'SUBMITTING-STATE', dataElement: 'DE xxx006', description: 'State FIPS code submitting the file', dataType: 'number', isRequired: true, minValue: 1, maxValue: 78 },
  { position: 7, name: 'DATE-FILE-CREATED', dataElement: 'DE xxx007', description: 'Date when the file was created', dataType: 'date', isRequired: true, dateFormat: 'YYYYMMDD' },
  { position: 8, name: 'REPORTING-PERIOD-START', dataElement: 'DE xxx008', description: 'Start date of the reporting period', dataType: 'date', isRequired: true, dateFormat: 'YYYY-MM-DD' },
  { position: 9, name: 'REPORTING-PERIOD-END', dataElement: 'DE xxx009', description: 'End date of the reporting period', dataType: 'date', isRequired: true, dateFormat: 'YYYY-MM-DD' },
  { position: 10, name: 'FILE-STATUS-INDICATOR', dataElement: 'DE xxx010', description: 'Production or Test file indicator', dataType: 'code', isRequired: true, validValues: ['P', 'T'], maxLength: 1 },
  { position: 11, name: 'SSN-INDICATOR', dataElement: 'DE xxx011', description: 'Indicates if SSNs are included in the file', dataType: 'code', isRequired: false, validValues: ['0', '1'], maxLength: 1 },
  { position: 12, name: 'TOT-REC-CNT', dataElement: 'DE xxx012', description: 'Total count of data records in the file', dataType: 'number', isRequired: true, minValue: 0, maxValue: 999999999 },
  { position: 13, name: 'FILE-SUBMISSION-METHOD', dataElement: 'DE ELG272 / MCR113 / PRV139 / TPL095', description: 'Method used for file submission (only for ELG, MCR, PRV, TPL)', dataType: 'code', isRequired: false, validValues: ['1', '2', '3'], maxLength: 1, conditional: { appliesTo: ['ELG', 'MCR', 'PRV', 'TPL'], required: false } },
  { position: 14, name: 'SEQUENCE-NUMBER', dataElement: 'DE xxx014', description: 'Sequence number for submission versioning', dataType: 'number', isRequired: true, minValue: 1, maxValue: 99 },
];

const INITIAL_HEADER_RULES: HeaderValidationRule[] = [
  { ruleCode: 'header.present', ruleName: 'Header Record Present', description: 'Verify the file has a valid header record', fieldName: 'RECORD-ID', isEnabled: true, severity: 'error', appliesTo: 'all' },
  { ruleCode: 'header.field_count', ruleName: 'Header Field Count', description: 'Verify header has minimum required pipe-delimited fields', fieldName: 'N/A', isEnabled: true, severity: 'error', appliesTo: 'all' },
  { ruleCode: 'header.state', ruleName: 'Header State Match', description: 'Verify state code in header matches submission', fieldName: 'SUBMITTING-STATE', isEnabled: true, severity: 'error', appliesTo: 'all' },
  { ruleCode: 'header.period', ruleName: 'Header Period Match', description: 'Verify reporting period in header matches submission', fieldName: 'REPORTING-PERIOD-START', isEnabled: true, severity: 'error', appliesTo: 'all' },
  { ruleCode: 'header.file_type', ruleName: 'Header File Type Match', description: 'Verify file type in header matches expected type', fieldName: 'RECORD-ID', isEnabled: true, severity: 'error', appliesTo: 'all' },
  { ruleCode: 'header.environment', ruleName: 'Header Environment Match', description: 'Verify environment indicator (P/T) matches submission', fieldName: 'FILE-STATUS-INDICATOR', isEnabled: true, severity: 'error', appliesTo: 'all' },
  { ruleCode: 'header.record_count', ruleName: 'Record Count Declared', description: 'Verify header declares a valid record count', fieldName: 'TOT-REC-CNT', isEnabled: true, severity: 'warning', appliesTo: 'all' },
  { ruleCode: 'header.sequence', ruleName: 'Header Sequence Match', description: 'Verify sequence number in header matches ticket', fieldName: 'SEQUENCE-NUMBER', isEnabled: true, severity: 'error', appliesTo: 'all' },
  { ruleCode: 'header.action', ruleName: 'Header Action Code Valid', description: 'Verify submission type (C/R/U) matches sequence rules', fieldName: 'SUBMISSION-TYPE', isEnabled: true, severity: 'error', appliesTo: 'all' },
  { ruleCode: 'header.submission_method', ruleName: 'File Submission Method', description: 'Verify FILE-SUBMISSION-METHOD field for applicable file types', fieldName: 'FILE-SUBMISSION-METHOD', isEnabled: true, severity: 'warning', appliesTo: ['ELG', 'MCR', 'PRV', 'TPL'] },
  { ruleCode: 'header.data_dict_version', ruleName: 'Data Dictionary Version', description: 'Verify data dictionary version format is valid', fieldName: 'DATA-DICTIONARY-VERSION', isEnabled: true, severity: 'warning', appliesTo: 'all' },
  { ruleCode: 'header.file_encoding', ruleName: 'File Encoding Valid', description: 'Verify file encoding specification is valid (PSV/CSV)', fieldName: 'FILE-ENCODING-SPECIFICATION', isEnabled: true, severity: 'warning', appliesTo: 'all' },
];

// ============================================================================
// COMPONENT
// ============================================================================

export default function ValidationConfig() {
  const { toast } = useToast();
  const { stateCode, isLoaded: isStateConfigLoaded } = useStateConfig();
  const [activeTab, setActiveTab] = useState("file-types");
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // State for each configuration section
  const [fileTypes, setFileTypes] = useState<FileTypeConfig[]>(INITIAL_FILE_TYPES);
  const [states, setStates] = useState<StateConfig[]>(INITIAL_STATES);
  const [pattern, setPattern] = useState<FilenamePattern>(INITIAL_PATTERN);
  const [headerFields, setHeaderFields] = useState<HeaderFieldConfig[]>(INITIAL_HEADER_FIELDS);
  const [headerRules, setHeaderRules] = useState<HeaderValidationRule[]>(INITIAL_HEADER_RULES);

  // Update states to only enable the configured state from State Configuration
  useEffect(() => {
    if (isStateConfigLoaded && stateCode) {
      setStates(prevStates =>
        prevStates.map(s => ({
          ...s,
          isActive: s.stateCode === stateCode
        }))
      );
    }
  }, [isStateConfigLoaded, stateCode]);
  const [extensions, setExtensions] = useState<string[]>(VALID_EXTENSIONS);

  // Dialog states
  const [editingFileType, setEditingFileType] = useState<FileTypeConfig | null>(null);
  const [isFileTypeDialogOpen, setIsFileTypeDialogOpen] = useState(false);

  // Header field dialog states
  const [editingHeaderField, setEditingHeaderField] = useState<HeaderFieldConfig | null>(null);
  const [isHeaderFieldDialogOpen, setIsHeaderFieldDialogOpen] = useState(false);

  // Header validation rule dialog states
  const [editingHeaderRule, setEditingHeaderRule] = useState<HeaderValidationRule | null>(null);
  const [isHeaderRuleDialogOpen, setIsHeaderRuleDialogOpen] = useState(false);

  // Test validation state
  const [testFilename, setTestFilename] = useState('');
  const [testResult, setTestResult] = useState<ValidationTestResult | null>(null);

  // Track changes
  useEffect(() => {
    setHasChanges(true);
  }, [fileTypes, states, pattern, extensions, headerFields, headerRules]);

  // Test filename against pattern
  const handleTestFilename = () => {
    if (!testFilename) {
      setTestResult(null);
      return;
    }

    try {
      const regex = new RegExp(pattern.pattern, 'i');
      const match = testFilename.match(regex);

      if (match) {
        setTestResult({
          isValid: true,
          components: {
            environment: match[1],
            state: match[2],
            action: match[3],
            entity: match[4],
            period: match[5],
            sequence: match[6],
            extension: match[7],
          }
        });
      } else {
        setTestResult({
          isValid: false,
          error: `Filename does not match pattern: ${pattern.formatDescription}`
        });
      }
    } catch (err) {
      setTestResult({
        isValid: false,
        error: `Invalid pattern: ${err instanceof Error ? err.message : 'Unknown error'}`
      });
    }
  };

  // Save all configuration
  const handleSave = async () => {
    setIsSaving(true);
    try {
      // In a real implementation, this would call an API to save the configuration
      // For now, we'll just simulate a save
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "Configuration Saved",
        description: "Validation configuration has been updated. Server restart may be required for changes to take effect.",
      });
      setHasChanges(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "Failed to save configuration. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to defaults
  const handleReset = () => {
    setFileTypes(INITIAL_FILE_TYPES);
    setStates(INITIAL_STATES);
    setPattern(INITIAL_PATTERN);
    setExtensions(VALID_EXTENSIONS);
    setHeaderFields(INITIAL_HEADER_FIELDS);
    setHeaderRules(INITIAL_HEADER_RULES);
    setHasChanges(false);
    // Reset dialog states
    setEditingFileType(null);
    setIsFileTypeDialogOpen(false);
    setEditingHeaderField(null);
    setIsHeaderFieldDialogOpen(false);
    setEditingHeaderRule(null);
    setIsHeaderRuleDialogOpen(false);
    toast({
      title: "Configuration Reset",
      description: "All settings have been reset to defaults.",
    });
  };

  // File Type CRUD
  const handleAddFileType = () => {
    setEditingFileType({
      code: '',
      entityCode: '',
      name: '',
      headerRecordId: '',
      headerFileName: '',
      hasSubmissionMethod: false,
      category: 'claims',
      required: true,
      displayOrder: fileTypes.length + 1,
      isActive: true,
    });
    setIsFileTypeDialogOpen(true);
  };

  const handleEditFileType = (ft: FileTypeConfig) => {
    setEditingFileType({ ...ft });
    setIsFileTypeDialogOpen(true);
  };

  const handleSaveFileType = () => {
    if (!editingFileType) return;

    // Validate
    if (!editingFileType.code || !editingFileType.entityCode || !editingFileType.name) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Code, Entity Code, and Name are required.",
      });
      return;
    }

    // Check for duplicates
    const isDuplicate = fileTypes.some(
      ft => ft.code !== editingFileType.code &&
        (ft.code === editingFileType.code || ft.entityCode === editingFileType.entityCode)
    );
    if (isDuplicate) {
      toast({
        variant: "destructive",
        title: "Duplicate Entry",
        description: "Code and Entity Code must be unique.",
      });
      return;
    }

    const existing = fileTypes.find(ft => ft.code === editingFileType.code);
    let updatedFileTypes: FileTypeConfig[];

    if (existing) {
      // Update existing
      updatedFileTypes = fileTypes.map(ft =>
        ft.code === editingFileType.code ? editingFileType : ft
      );
    } else {
      // Add new
      updatedFileTypes = [...fileTypes, {
        ...editingFileType,
        headerRecordId: `${editingFileType.code}00001`,
      }];
    }

    setFileTypes(updatedFileTypes);
    updatePatternFromFileTypes(updatedFileTypes);

    setIsFileTypeDialogOpen(false);
    setEditingFileType(null);
  };

  const handleToggleFileType = (code: string) => {
    const updatedFileTypes = fileTypes.map(ft =>
      ft.code === code ? { ...ft, isActive: !ft.isActive } : ft
    );
    setFileTypes(updatedFileTypes);
    updatePatternFromFileTypes(updatedFileTypes);
  };

  // Generate entity codes string for pattern
  const entityCodesString = fileTypes
    .filter(ft => ft.isActive)
    .map(ft => ft.entityCode)
    .join('');

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================

  /**
   * Updates the filename pattern regex based on active file types.
   * This ensures the pattern only includes entity codes from active file types.
   */
  const updatePatternFromFileTypes = (fileTypesToUse: FileTypeConfig[]) => {
    const activeEntityCodes = fileTypesToUse
      .filter(ft => ft.isActive)
      .map(ft => ft.entityCode)
      .join('');

    if (activeEntityCodes.length > 0) {
      const newPattern = `^([PT])_([A-Z]{2})_([CRU])([${activeEntityCodes}])_(\\d{6})_(\\d{2})\\.(\\w+)$`;
      setPattern(prev => ({ ...prev, pattern: newPattern }));
    }
  };

  // ============================================================================
  // HEADER FIELD CRUD HANDLERS
  // ============================================================================

  const handleAddHeaderField = () => {
    const nextPosition = headerFields.length > 0
      ? Math.max(...headerFields.map(f => f.position)) + 1
      : 0;
    setEditingHeaderField({
      position: nextPosition,
      name: '',
      dataElement: '',
      description: '',
      dataType: 'string',
      isRequired: true,
      maxLength: 50,
    });
    setIsHeaderFieldDialogOpen(true);
  };

  const handleEditHeaderField = (field: HeaderFieldConfig) => {
    setEditingHeaderField({ ...field });
    setIsHeaderFieldDialogOpen(true);
  };

  const handleSaveHeaderField = () => {
    if (!editingHeaderField) return;

    // Validate
    if (!editingHeaderField.name) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Field Name is required.",
      });
      return;
    }

    const existing = headerFields.find(f => f.position === editingHeaderField.position);
    if (existing && existing.name !== editingHeaderField.name) {
      // Updating existing field
      setHeaderFields(headerFields.map(f =>
        f.position === editingHeaderField.position ? editingHeaderField : f
      ));
    } else if (!existing) {
      // Adding new field
      setHeaderFields([...headerFields, editingHeaderField].sort((a, b) => a.position - b.position));
    } else {
      // Update by name match
      setHeaderFields(headerFields.map(f =>
        f.name === editingHeaderField.name ? editingHeaderField : f
      ));
    }

    setIsHeaderFieldDialogOpen(false);
    setEditingHeaderField(null);
    toast({
      title: "Header Field Saved",
      description: `Field "${editingHeaderField.name}" has been ${existing ? 'updated' : 'added'}.`,
    });
  };

  const handleDeleteHeaderField = (position: number) => {
    const field = headerFields.find(f => f.position === position);
    if (!field) return;

    setHeaderFields(headerFields.filter(f => f.position !== position));
    toast({
      title: "Header Field Deleted",
      description: `Field "${field.name}" has been removed.`,
    });
  };

  // ============================================================================
  // HEADER VALIDATION RULE CRUD HANDLERS
  // ============================================================================

  const handleAddHeaderRule = () => {
    const ruleCount = headerRules.length + 1;
    setEditingHeaderRule({
      ruleCode: `header.custom_${ruleCount}`,
      ruleName: '',
      description: '',
      fieldName: '',
      isEnabled: true,
      severity: 'warning',
      appliesTo: 'all',
    });
    setIsHeaderRuleDialogOpen(true);
  };

  const handleEditHeaderRule = (rule: HeaderValidationRule) => {
    setEditingHeaderRule({ ...rule });
    setIsHeaderRuleDialogOpen(true);
  };

  const handleSaveHeaderRule = () => {
    if (!editingHeaderRule) return;

    // Validate
    if (!editingHeaderRule.ruleName || !editingHeaderRule.ruleCode) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Rule Name and Rule Code are required.",
      });
      return;
    }

    const existing = headerRules.find(r => r.ruleCode === editingHeaderRule.ruleCode);
    if (existing) {
      // Update existing
      setHeaderRules(headerRules.map(r =>
        r.ruleCode === editingHeaderRule.ruleCode ? editingHeaderRule : r
      ));
    } else {
      // Add new
      setHeaderRules([...headerRules, editingHeaderRule]);
    }

    setIsHeaderRuleDialogOpen(false);
    setEditingHeaderRule(null);
    toast({
      title: "Validation Rule Saved",
      description: `Rule "${editingHeaderRule.ruleName}" has been ${existing ? 'updated' : 'added'}.`,
    });
  };

  const handleDeleteHeaderRule = (ruleCode: string) => {
    const rule = headerRules.find(r => r.ruleCode === ruleCode);
    if (!rule) return;

    setHeaderRules(headerRules.filter(r => r.ruleCode !== ruleCode));
    toast({
      title: "Validation Rule Deleted",
      description: `Rule "${rule.ruleName}" has been removed.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Validation Configuration</h1>
            <p className="text-muted-foreground">
              Configure file naming conventions, file types, and state codes for T-MSIS validation
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
              Unsaved Changes
            </Badge>
          )}
          <Button variant="outline" onClick={handleReset} disabled={isSaving}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button onClick={handleSave} disabled={isSaving || !hasChanges}>
            {isSaving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>
      </div>

      {/* Info Banner */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="flex items-start gap-3 py-4">
          <Info className="h-5 w-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium">Configuration Changes</p>
            <p className="text-blue-700">
              Changes made here will update the validation rules. A server restart may be required for all changes to take effect.
              See the <a href="/docs/VALIDATION_CONFIG_MAINTENANCE.md" className="underline">Maintenance Guide</a> for detailed instructions.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="file-types" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            File Types
          </TabsTrigger>
          <TabsTrigger value="header" className="flex items-center gap-2">
            <ListOrdered className="h-4 w-4" />
            Header Validation
          </TabsTrigger>
          <TabsTrigger value="states" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            State Codes
          </TabsTrigger>
          <TabsTrigger value="pattern" className="flex items-center gap-2">
            <FileCode className="h-4 w-4" />
            Filename Pattern
          </TabsTrigger>
          <TabsTrigger value="test" className="flex items-center gap-2">
            <Play className="h-4 w-4" />
            Test Validation
          </TabsTrigger>
        </TabsList>

        {/* File Types Tab */}
        <TabsContent value="file-types" className="space-y-4">
          {/* Info Banner explaining Active toggle */}
          <Card className="bg-amber-50/50 border-amber-200">
            <CardContent className="flex items-start gap-3 py-4">
              <Info className="h-5 w-5 text-amber-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-amber-800">How Active/Inactive Works</p>
                <p className="text-amber-700 mt-1">
                  <strong>Active</strong> file types are included in filename validation. When a file type is <strong>Inactive</strong>,
                  files with that entity code will fail validation with an "invalid entity code" error. The filename pattern
                  regex is automatically updated when you toggle file types.
                </p>
                <p className="text-amber-700 mt-1">
                  Current active entity codes: <code className="bg-amber-100 px-1 rounded font-mono">{entityCodesString || 'None'}</code>
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle className="text-lg">T-MSIS File Types</CardTitle>
                <CardDescription>
                  Configure the file types accepted for T-MSIS submissions
                </CardDescription>
              </div>
              <Button onClick={handleAddFileType}>
                <Plus className="h-4 w-4 mr-2" />
                Add File Type
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">Code</TableHead>
                    <TableHead className="w-[60px]">Entity</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="w-[100px]">Required</TableHead>
                    <TableHead className="w-[120px]">Submission Method</TableHead>
                    <TableHead className="w-[80px]">Active</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fileTypes.map((ft) => (
                    <TableRow key={ft.code} className={!ft.isActive ? "opacity-50" : ""}>
                      <TableCell className="font-mono font-medium">{ft.code}</TableCell>
                      <TableCell className="font-mono">{ft.entityCode}</TableCell>
                      <TableCell>{ft.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {ft.category.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {ft.required ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-gray-400" />
                        )}
                      </TableCell>
                      <TableCell>
                        {ft.hasSubmissionMethod ? (
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            Yes
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">No</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={ft.isActive}
                          onCheckedChange={() => handleToggleFileType(ft.code)}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditFileType(ft)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Header Validation Tab */}
        <TabsContent value="header" className="space-y-4">
          {/* Header Fields Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle className="text-lg">Header Record Fields</CardTitle>
                <CardDescription>
                  T-MSIS header record field definitions (pipe-delimited format)
                </CardDescription>
              </div>
              <Button onClick={handleAddHeaderField}>
                <Plus className="h-4 w-4 mr-2" />
                Add Field
              </Button>
            </CardHeader>
            <CardContent>
              <div className="max-h-[400px] overflow-y-auto border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">Pos</TableHead>
                      <TableHead className="w-[180px]">Field Name</TableHead>
                      <TableHead className="w-[80px]">Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="w-[80px]">Required</TableHead>
                      <TableHead className="w-[120px]">Valid Values</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {headerFields.map((field) => (
                      <TableRow key={field.position}>
                        <TableCell className="font-mono text-center">{field.position}</TableCell>
                        <TableCell className="font-mono text-sm">{field.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {field.dataType}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {field.description}
                          {field.conditional && (
                            <div className="mt-1">
                              <Badge variant="secondary" className="text-xs">
                                Only: {field.conditional.appliesTo.join(', ')}
                              </Badge>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {field.isRequired ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <span className="text-muted-foreground text-sm">Optional</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs font-mono">
                          {field.validValues ? (
                            field.validValues.join(', ')
                          ) : field.pattern ? (
                            <span className="text-muted-foreground">Pattern</span>
                          ) : field.minValue !== undefined ? (
                            `${field.minValue}-${field.maxValue}`
                          ) : field.dateFormat ? (
                            field.dateFormat
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditHeaderField(field)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteHeaderField(field.position)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Validation Rules Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle className="text-lg">Header Validation Rules</CardTitle>
                <CardDescription>
                  Configure which validations are performed on header records
                </CardDescription>
              </div>
              <Button onClick={handleAddHeaderRule}>
                <Plus className="h-4 w-4 mr-2" />
                Add Rule
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[70px]">Enabled</TableHead>
                    <TableHead className="w-[180px]">Rule Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="w-[130px]">Field</TableHead>
                    <TableHead className="w-[90px]">Severity</TableHead>
                    <TableHead className="w-[130px]">Applies To</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {headerRules.map((rule) => (
                    <TableRow key={rule.ruleCode} className={!rule.isEnabled ? "opacity-50" : ""}>
                      <TableCell>
                        <Switch
                          checked={rule.isEnabled}
                          onCheckedChange={(checked) => {
                            setHeaderRules(headerRules.map(r =>
                              r.ruleCode === rule.ruleCode ? { ...r, isEnabled: checked } : r
                            ));
                          }}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{rule.ruleName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{rule.description}</TableCell>
                      <TableCell className="font-mono text-xs">{rule.fieldName}</TableCell>
                      <TableCell>
                        {rule.severity === 'error' ? (
                          <Badge variant="destructive" className="gap-1">
                            <XCircle className="h-3 w-3" />
                            Error
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1 bg-amber-50 text-amber-700 border-amber-200">
                            <AlertTriangle className="h-3 w-3" />
                            Warning
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {rule.appliesTo === 'all' ? (
                          <span className="text-muted-foreground text-sm">All file types</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {(rule.appliesTo as string[]).map((ft) => (
                              <Badge key={ft} variant="secondary" className="text-xs">
                                {ft}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditHeaderRule(rule)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteHeaderRule(rule.ruleCode)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Info about header structure */}
          <Card className="bg-blue-50/50 border-blue-200">
            <CardContent className="flex items-start gap-3 py-4">
              <Info className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-blue-800">Header Record Structure</p>
                <p className="text-blue-700 mt-1">
                  T-MSIS files use a pipe-delimited (|) header record as the first line.
                  Claims files (CLT, CIP, COT, CRX) and Financial files (FTX) do not have the
                  FILE-SUBMISSION-METHOD field, which shifts the SEQUENCE-NUMBER position.
                </p>
                <p className="text-blue-700 mt-2">
                  <strong>Example header:</strong>{' '}
                  <code className="bg-blue-100 px-1 rounded text-xs">
                    ELG00001|V4.0.0|C|PSV|V4.0.0|ELIGIBILITY|37|20240515|2024-04-01|2024-04-30|P|1|15000|1|01
                  </code>
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* States Tab */}
        <TabsContent value="states" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">State FIPS Code</CardTitle>
              <CardDescription>
                State code for T-MSIS file validation is determined by your State Configuration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Configured State Display */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Label>Configured State</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-4 w-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent side="right" className="max-w-xs">
                        <p>The state is automatically set based on your State Configuration settings. To change the state, go to Settings → State Configuration.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>

                {isStateConfigLoaded ? (
                  <div className="p-6 border rounded-lg bg-gray-50/50">
                    {states.filter(s => s.isActive).length > 0 ? (
                      <div className="flex items-center gap-4">
                        {states
                          .filter(s => s.isActive)
                          .map((state) => (
                            <div key={state.fipsCode} className="flex items-center gap-4">
                              <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
                                  <Globe className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-2xl font-bold">{state.stateCode}</span>
                                    <Badge variant="secondary" className="text-xs font-mono">
                                      FIPS: {state.fipsCode}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{state.stateName}</p>
                                </div>
                              </div>
                              <Badge variant="outline" className="ml-4 gap-1.5">
                                <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                                Active
                              </Badge>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <div className="text-center text-muted-foreground py-4">
                        <Globe className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No state configured</p>
                        <p className="text-sm">Configure your state in Settings → State Configuration</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-6 border rounded-lg bg-gray-50/50 flex items-center justify-center">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    <span className="ml-2 text-muted-foreground">Loading state configuration...</span>
                  </div>
                )}
              </div>

              <Separator />

              {/* Link to State Configuration */}
              <div className="flex items-center justify-between p-4 bg-blue-50/50 border border-blue-100 rounded-lg">
                <div className="flex items-center gap-3">
                  <Info className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-sm">Need to change the state?</p>
                    <p className="text-sm text-muted-foreground">
                      Update your state selection in the State Configuration page
                    </p>
                  </div>
                </div>
                <Link href="/admin/state-config">
                  <Button variant="outline" size="sm">
                    Go to State Configuration
                  </Button>
                </Link>
              </div>

              <Separator />

              {/* FIPS Code Reference */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-muted-foreground">FIPS Code Reference</Label>
                  <Badge variant="outline" className="text-xs">
                    {states.length} states/territories
                  </Badge>
                </div>
                <div className="max-h-[200px] overflow-y-auto border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-20">FIPS</TableHead>
                        <TableHead className="w-16">Code</TableHead>
                        <TableHead>Name</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {states
                        .sort((a, b) => a.stateCode.localeCompare(b.stateCode))
                        .map((state) => (
                          <TableRow
                            key={state.fipsCode}
                            className={state.isActive ? "bg-green-50/50" : ""}
                          >
                            <TableCell className="font-mono text-xs">{state.fipsCode}</TableCell>
                            <TableCell className="font-semibold">{state.stateCode}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {state.stateName}
                              {state.isActive && (
                                <Badge variant="secondary" className="ml-2 text-xs">
                                  Active
                                </Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pattern Tab */}
        <TabsContent value="pattern" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Filename Pattern Configuration</CardTitle>
              <CardDescription>
                Configure the regex pattern used to validate T-MSIS filenames
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Format Description</Label>
                <Input
                  value={pattern.formatDescription}
                  onChange={(e) => setPattern({ ...pattern, formatDescription: e.target.value })}
                  placeholder="{Env}_{State}_{Action}{Entity}_{YYYYMM}_{Seq}.txt"
                />
                <p className="text-sm text-muted-foreground">
                  Human-readable format shown in validation error messages
                </p>
              </div>

              <div className="space-y-2">
                <Label>Example Filename</Label>
                <Input
                  value={pattern.example}
                  onChange={(e) => setPattern({ ...pattern, example: e.target.value })}
                  placeholder="P_NC_CE_202601_01.txt"
                  className="font-mono"
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Regex Pattern</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(pattern.pattern);
                      toast({ title: "Copied to clipboard" });
                    }}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>
                <Textarea
                  value={pattern.pattern}
                  onChange={(e) => setPattern({ ...pattern, pattern: e.target.value })}
                  className="font-mono text-sm"
                  rows={3}
                />
                <p className="text-sm text-muted-foreground">
                  Current entity codes: <code className="bg-gray-100 px-1 rounded">{entityCodesString}</code>
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Valid Extensions</Label>
                <div className="flex gap-2">
                  {extensions.map((ext) => (
                    <Badge key={ext} variant="outline" className="gap-1">
                      .{ext}
                      <button
                        onClick={() => setExtensions(extensions.filter(e => e !== ext))}
                        className="ml-1 hover:text-red-600"
                      >
                        <XCircle className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  <Input
                    placeholder="Add extension..."
                    className="w-32"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const value = (e.target as HTMLInputElement).value.replace('.', '').toLowerCase();
                        if (value && !extensions.includes(value)) {
                          setExtensions([...extensions, value]);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Test Tab */}
        <TabsContent value="test" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Test Filename Validation</CardTitle>
              <CardDescription>
                Test a filename against the current validation pattern
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label>Test Filename</Label>
                  <Input
                    value={testFilename}
                    onChange={(e) => setTestFilename(e.target.value)}
                    placeholder="Enter a filename to test, e.g., P_NC_CE_202601_01.txt"
                    className="font-mono mt-2"
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleTestFilename}>
                    <Play className="h-4 w-4 mr-2" />
                    Test
                  </Button>
                </div>
              </div>

              {testResult && (
                <Card className={testResult.isValid ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 mb-4">
                      {testResult.isValid ? (
                        <>
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          <span className="font-medium text-emerald-800">Valid Filename</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-5 w-5 text-red-600" />
                          <span className="font-medium text-red-800">Invalid Filename</span>
                        </>
                      )}
                    </div>

                    {testResult.isValid && testResult.components && (
                      <div className="grid grid-cols-4 gap-4">
                        <div>
                          <Label className="text-xs text-muted-foreground">Environment</Label>
                          <div className="font-mono">{testResult.components.environment}</div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">State</Label>
                          <div className="font-mono">{testResult.components.state}</div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Action</Label>
                          <div className="font-mono">{testResult.components.action}</div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Entity</Label>
                          <div className="font-mono">{testResult.components.entity}</div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Period</Label>
                          <div className="font-mono">{testResult.components.period}</div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Sequence</Label>
                          <div className="font-mono">{testResult.components.sequence}</div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Extension</Label>
                          <div className="font-mono">.{testResult.components.extension}</div>
                        </div>
                      </div>
                    )}

                    {testResult.error && (
                      <p className="text-red-700">{testResult.error}</p>
                    )}
                  </CardContent>
                </Card>
              )}

              <div className="text-sm text-muted-foreground">
                <p className="font-medium mb-2">Expected Format:</p>
                <code className="bg-gray-100 px-2 py-1 rounded">{pattern.formatDescription}</code>
                <p className="mt-2">Example: <code className="bg-gray-100 px-2 py-1 rounded">{pattern.example}</code></p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* File Type Edit Dialog */}
      <Dialog open={isFileTypeDialogOpen} onOpenChange={setIsFileTypeDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingFileType?.code ? 'Edit File Type' : 'Add File Type'}
            </DialogTitle>
            <DialogDescription>
              Configure the file type settings for T-MSIS validation
            </DialogDescription>
          </DialogHeader>

          {editingFileType && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Code (3 letters)</Label>
                  <Input
                    value={editingFileType.code}
                    onChange={(e) => setEditingFileType({
                      ...editingFileType,
                      code: e.target.value.toUpperCase().slice(0, 3)
                    })}
                    placeholder="ELG"
                    className="font-mono"
                    maxLength={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Entity Code (1 letter)</Label>
                  <Input
                    value={editingFileType.entityCode}
                    onChange={(e) => setEditingFileType({
                      ...editingFileType,
                      entityCode: e.target.value.toUpperCase().slice(0, 1)
                    })}
                    placeholder="E"
                    className="font-mono"
                    maxLength={1}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={editingFileType.name}
                  onChange={(e) => setEditingFileType({ ...editingFileType, name: e.target.value })}
                  placeholder="Eligibility"
                />
              </div>

              <div className="space-y-2">
                <Label>Header File Name</Label>
                <Input
                  value={editingFileType.headerFileName}
                  onChange={(e) => setEditingFileType({
                    ...editingFileType,
                    headerFileName: e.target.value.toUpperCase()
                  })}
                  placeholder="ELIGIBILITY"
                  className="font-mono"
                />
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={editingFileType.category}
                  onValueChange={(value) => setEditingFileType({ ...editingFileType, category: value })}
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

              <div className="flex items-center justify-between">
                <Label>Required for Full Submission</Label>
                <Switch
                  checked={editingFileType.required}
                  onCheckedChange={(checked) => setEditingFileType({ ...editingFileType, required: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label>Has FILE-SUBMISSION-METHOD Field</Label>
                <Switch
                  checked={editingFileType.hasSubmissionMethod}
                  onCheckedChange={(checked) => setEditingFileType({ ...editingFileType, hasSubmissionMethod: checked })}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFileTypeDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveFileType}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Header Field Edit Dialog */}
      <Dialog open={isHeaderFieldDialogOpen} onOpenChange={setIsHeaderFieldDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingHeaderField && headerFields.some(f => f.position === editingHeaderField.position && f.name === editingHeaderField.name)
                ? 'Edit Header Field'
                : 'Add Header Field'}
            </DialogTitle>
            <DialogDescription>
              Configure header field properties for T-MSIS file validation
            </DialogDescription>
          </DialogHeader>

          {editingHeaderField && (
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Position</Label>
                  <Input
                    type="number"
                    value={editingHeaderField.position}
                    onChange={(e) => setEditingHeaderField({
                      ...editingHeaderField,
                      position: parseInt(e.target.value) || 0
                    })}
                    min={0}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Data Type</Label>
                  <Select
                    value={editingHeaderField.dataType}
                    onValueChange={(value: 'string' | 'number' | 'date' | 'code') => setEditingHeaderField({
                      ...editingHeaderField,
                      dataType: value
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="string">String</SelectItem>
                      <SelectItem value="number">Number</SelectItem>
                      <SelectItem value="date">Date</SelectItem>
                      <SelectItem value="code">Code</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Field Name</Label>
                <Input
                  value={editingHeaderField.name}
                  onChange={(e) => setEditingHeaderField({
                    ...editingHeaderField,
                    name: e.target.value.toUpperCase().replace(/\s/g, '-')
                  })}
                  placeholder="FIELD-NAME"
                  className="font-mono"
                />
              </div>

              <div className="space-y-2">
                <Label>Data Element ID</Label>
                <Input
                  value={editingHeaderField.dataElement}
                  onChange={(e) => setEditingHeaderField({
                    ...editingHeaderField,
                    dataElement: e.target.value
                  })}
                  placeholder="DE xxx001"
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={editingHeaderField.description}
                  onChange={(e) => setEditingHeaderField({
                    ...editingHeaderField,
                    description: e.target.value
                  })}
                  placeholder="Describe what this field contains..."
                  rows={2}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label>Required Field</Label>
                <Switch
                  checked={editingHeaderField.isRequired}
                  onCheckedChange={(checked) => setEditingHeaderField({
                    ...editingHeaderField,
                    isRequired: checked
                  })}
                />
              </div>

              {/* Type-specific fields */}
              {editingHeaderField.dataType === 'string' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Max Length</Label>
                    <Input
                      type="number"
                      value={editingHeaderField.maxLength || ''}
                      onChange={(e) => setEditingHeaderField({
                        ...editingHeaderField,
                        maxLength: parseInt(e.target.value) || undefined
                      })}
                      placeholder="50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Pattern (Regex)</Label>
                    <Input
                      value={editingHeaderField.pattern || ''}
                      onChange={(e) => setEditingHeaderField({
                        ...editingHeaderField,
                        pattern: e.target.value || undefined
                      })}
                      placeholder="^[A-Z]+$"
                      className="font-mono text-sm"
                    />
                  </div>
                </div>
              )}

              {editingHeaderField.dataType === 'number' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Min Value</Label>
                    <Input
                      type="number"
                      value={editingHeaderField.minValue ?? ''}
                      onChange={(e) => setEditingHeaderField({
                        ...editingHeaderField,
                        minValue: e.target.value ? parseInt(e.target.value) : undefined
                      })}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Max Value</Label>
                    <Input
                      type="number"
                      value={editingHeaderField.maxValue ?? ''}
                      onChange={(e) => setEditingHeaderField({
                        ...editingHeaderField,
                        maxValue: e.target.value ? parseInt(e.target.value) : undefined
                      })}
                      placeholder="99"
                    />
                  </div>
                </div>
              )}

              {editingHeaderField.dataType === 'date' && (
                <div className="space-y-2">
                  <Label>Date Format</Label>
                  <Input
                    value={editingHeaderField.dateFormat || ''}
                    onChange={(e) => setEditingHeaderField({
                      ...editingHeaderField,
                      dateFormat: e.target.value || undefined
                    })}
                    placeholder="YYYY-MM-DD or YYYYMMDD"
                  />
                </div>
              )}

              {editingHeaderField.dataType === 'code' && (
                <div className="space-y-2">
                  <Label>Valid Values (comma-separated)</Label>
                  <Input
                    value={editingHeaderField.validValues?.join(', ') || ''}
                    onChange={(e) => setEditingHeaderField({
                      ...editingHeaderField,
                      validValues: e.target.value
                        ? e.target.value.split(',').map(v => v.trim()).filter(v => v)
                        : undefined
                    })}
                    placeholder="C, R, U"
                  />
                </div>
              )}

              {/* Conditional application */}
              <div className="space-y-2 border-t pt-4">
                <div className="flex items-center justify-between">
                  <Label>Conditional (only for specific file types)</Label>
                  <Switch
                    checked={!!editingHeaderField.conditional}
                    onCheckedChange={(checked) => setEditingHeaderField({
                      ...editingHeaderField,
                      conditional: checked
                        ? { appliesTo: ['ELG'], required: false }
                        : undefined
                    })}
                  />
                </div>
                {editingHeaderField.conditional && (
                  <div className="space-y-2 ml-4">
                    <Label className="text-sm">Applies To (comma-separated file types)</Label>
                    <Input
                      value={editingHeaderField.conditional.appliesTo.join(', ')}
                      onChange={(e) => setEditingHeaderField({
                        ...editingHeaderField,
                        conditional: {
                          ...editingHeaderField.conditional!,
                          appliesTo: e.target.value.split(',').map(v => v.trim().toUpperCase()).filter(v => v)
                        }
                      })}
                      placeholder="ELG, MCR, PRV, TPL"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsHeaderFieldDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveHeaderField}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Header Validation Rule Edit Dialog */}
      <Dialog open={isHeaderRuleDialogOpen} onOpenChange={setIsHeaderRuleDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingHeaderRule && headerRules.some(r => r.ruleCode === editingHeaderRule.ruleCode)
                ? 'Edit Validation Rule'
                : 'Add Validation Rule'}
            </DialogTitle>
            <DialogDescription>
              Configure header validation rule settings
            </DialogDescription>
          </DialogHeader>

          {editingHeaderRule && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Rule Code</Label>
                <Input
                  value={editingHeaderRule.ruleCode}
                  onChange={(e) => setEditingHeaderRule({
                    ...editingHeaderRule,
                    ruleCode: e.target.value.toLowerCase().replace(/\s/g, '_')
                  })}
                  placeholder="header.custom_rule"
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  Unique identifier for this rule (e.g., header.my_rule)
                </p>
              </div>

              <div className="space-y-2">
                <Label>Rule Name</Label>
                <Input
                  value={editingHeaderRule.ruleName}
                  onChange={(e) => setEditingHeaderRule({
                    ...editingHeaderRule,
                    ruleName: e.target.value
                  })}
                  placeholder="My Custom Rule"
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={editingHeaderRule.description}
                  onChange={(e) => setEditingHeaderRule({
                    ...editingHeaderRule,
                    description: e.target.value
                  })}
                  placeholder="Describe what this rule validates..."
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label>Target Field</Label>
                <Select
                  value={editingHeaderRule.fieldName}
                  onValueChange={(value) => setEditingHeaderRule({
                    ...editingHeaderRule,
                    fieldName: value
                  })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a header field" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="N/A">N/A (General)</SelectItem>
                    {headerFields.map(f => (
                      <SelectItem key={f.name} value={f.name}>
                        {f.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Severity</Label>
                <Select
                  value={editingHeaderRule.severity}
                  onValueChange={(value: 'error' | 'warning') => setEditingHeaderRule({
                    ...editingHeaderRule,
                    severity: value
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="error">
                      <div className="flex items-center gap-2">
                        <XCircle className="h-4 w-4 text-red-600" />
                        Error (blocks submission)
                      </div>
                    </SelectItem>
                    <SelectItem value="warning">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        Warning (informational)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Applies To</Label>
                <Select
                  value={editingHeaderRule.appliesTo === 'all' ? 'all' : 'specific'}
                  onValueChange={(value) => setEditingHeaderRule({
                    ...editingHeaderRule,
                    appliesTo: value === 'all' ? 'all' : ['ELG']
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All File Types</SelectItem>
                    <SelectItem value="specific">Specific File Types</SelectItem>
                  </SelectContent>
                </Select>
                {editingHeaderRule.appliesTo !== 'all' && (
                  <Input
                    value={(editingHeaderRule.appliesTo as string[]).join(', ')}
                    onChange={(e) => setEditingHeaderRule({
                      ...editingHeaderRule,
                      appliesTo: e.target.value.split(',').map(v => v.trim().toUpperCase()).filter(v => v)
                    })}
                    placeholder="ELG, MCR, PRV, TPL"
                    className="mt-2"
                  />
                )}
              </div>

              <div className="flex items-center justify-between">
                <Label>Enabled</Label>
                <Switch
                  checked={editingHeaderRule.isEnabled}
                  onCheckedChange={(checked) => setEditingHeaderRule({
                    ...editingHeaderRule,
                    isEnabled: checked
                  })}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsHeaderRuleDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveHeaderRule}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
