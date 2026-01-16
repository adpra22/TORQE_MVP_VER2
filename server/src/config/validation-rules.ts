/**
 * T-MSIS File Validation Configuration
 *
 * This configuration file defines all validation rules for T-MSIS file submissions.
 * Rules are easily maintainable without modifying core validation logic.
 *
 * To add/modify validation rules:
 * 1. File types: Add to FILE_TYPES object
 * 2. State codes: Add to STATE_FIPS_CODES object
 * 3. Filename patterns: Modify FILENAME_PATTERN
 * 4. Valid extensions: Modify VALID_EXTENSIONS
 * 5. Action codes: Modify ACTION_CODES
 * 6. Header field positions: Modify HEADER_FIELD_POSITIONS
 */

// ============================================================================
// FILE TYPE CONFIGURATION
// ============================================================================

/**
 * T-MSIS File Type definitions
 * Each file type has an entity code used in filenames and header configuration
 */
export interface FileTypeConfig {
  code: string;           // 3-letter file type code (e.g., "ELG")
  entityCode: string;     // Single letter entity code for filename (e.g., "E")
  name: string;           // Full name
  headerRecordId: string; // Header record ID format (e.g., "ELG00001")
  headerFileName: string; // FILE_NAME field value in header
  hasSubmissionMethod: boolean; // Whether this file type has FILE-SUBMISSION-METHOD field
  category: 'eligibility' | 'claims' | 'managed_care' | 'provider' | 'tpl' | 'financial';
  required: boolean;      // Whether required for full submission
  displayOrder: number;   // Order in UI
}

export const FILE_TYPES: Record<string, FileTypeConfig> = {
  ELG: {
    code: 'ELG',
    entityCode: 'E',
    name: 'Eligibility',
    headerRecordId: 'ELG00001',
    headerFileName: 'ELIGIBILITY',
    hasSubmissionMethod: true,  // DE ELG272
    category: 'eligibility',
    required: true,
    displayOrder: 1
  },
  CLT: {
    code: 'CLT',
    entityCode: 'L',
    name: 'Long-term Care Claims',
    headerRecordId: 'CLT00001',
    headerFileName: 'LONGTERM',
    hasSubmissionMethod: false, // Claims files don't have this field
    category: 'claims',
    required: true,
    displayOrder: 2
  },
  CIP: {
    code: 'CIP',
    entityCode: 'I',
    name: 'Inpatient Claims',
    headerRecordId: 'CIP00001',
    headerFileName: 'INPATIENT',
    hasSubmissionMethod: false,
    category: 'claims',
    required: true,
    displayOrder: 3
  },
  COT: {
    code: 'COT',
    entityCode: 'O',
    name: 'Outpatient Claims',
    headerRecordId: 'COT00001',
    headerFileName: 'OUTPATIENT',
    hasSubmissionMethod: false,
    category: 'claims',
    required: true,
    displayOrder: 4
  },
  CRX: {
    code: 'CRX',
    entityCode: 'R',
    name: 'Pharmacy Claims',
    headerRecordId: 'CRX00001',
    headerFileName: 'PHARMACY',
    hasSubmissionMethod: false,
    category: 'claims',
    required: true,
    displayOrder: 5
  },
  MCR: {
    code: 'MCR',
    entityCode: 'M',
    name: 'Managed Care',
    headerRecordId: 'MCR00001',
    headerFileName: 'MANAGEDCARE',
    hasSubmissionMethod: true,  // DE MCR113
    category: 'managed_care',
    required: true,
    displayOrder: 6
  },
  PRV: {
    code: 'PRV',
    entityCode: 'P',
    name: 'Provider',
    headerRecordId: 'PRV00001',
    headerFileName: 'PROVIDER',
    hasSubmissionMethod: true,  // DE PRV139
    category: 'provider',
    required: true,
    displayOrder: 7
  },
  TPL: {
    code: 'TPL',
    entityCode: 'T',
    name: 'Third Party Liability',
    headerRecordId: 'TPL00001',
    headerFileName: 'TPL',
    hasSubmissionMethod: true,  // DE TPL095
    category: 'tpl',
    required: false,
    displayOrder: 8
  },
  FTX: {
    code: 'FTX',
    entityCode: 'F',
    name: 'Financial Transactions',
    headerRecordId: 'FTX00001',
    headerFileName: 'FINANCIAL',
    hasSubmissionMethod: false, // Financial files don't have this field
    category: 'financial',
    required: true,
    displayOrder: 9
  }
};

// Derived mappings for quick lookups
export const ENTITY_TO_FILE_TYPE: Record<string, string> = Object.fromEntries(
  Object.values(FILE_TYPES).map(ft => [ft.entityCode, ft.code])
);

export const FILE_TYPE_ENTITIES: Record<string, string> = Object.fromEntries(
  Object.values(FILE_TYPES).map(ft => [ft.code, ft.entityCode])
);

// List of all required file types for full submission
export const REQUIRED_FILE_TYPES = Object.values(FILE_TYPES)
  .filter(ft => ft.required)
  .map(ft => ft.code);

// File types grouped by whether they have FILE-SUBMISSION-METHOD field
export const FILE_TYPES_WITH_SUBMISSION_METHOD = Object.values(FILE_TYPES)
  .filter(ft => ft.hasSubmissionMethod)
  .map(ft => ft.code);

export const CLAIMS_FILE_TYPES = Object.values(FILE_TYPES)
  .filter(ft => ft.category === 'claims')
  .map(ft => ft.code);

export const FINANCIAL_FILE_TYPES = Object.values(FILE_TYPES)
  .filter(ft => ft.category === 'financial')
  .map(ft => ft.code);

// ============================================================================
// STATE CODES CONFIGURATION
// ============================================================================

/**
 * State FIPS codes mapping
 * Maps numeric FIPS codes to 2-letter state abbreviations
 *
 * To add a new state/territory:
 * 1. Add entry: 'XX': 'ST' where XX is FIPS code and ST is state abbreviation
 */
export const STATE_FIPS_CODES: Record<string, string> = {
  '01': 'AL', // Alabama
  '02': 'AK', // Alaska
  '04': 'AZ', // Arizona
  '05': 'AR', // Arkansas
  '06': 'CA', // California
  '08': 'CO', // Colorado
  '09': 'CT', // Connecticut
  '10': 'DE', // Delaware
  '11': 'DC', // District of Columbia
  '12': 'FL', // Florida
  '13': 'GA', // Georgia
  '15': 'HI', // Hawaii
  '16': 'ID', // Idaho
  '17': 'IL', // Illinois
  '18': 'IN', // Indiana
  '19': 'IA', // Iowa
  '20': 'KS', // Kansas
  '21': 'KY', // Kentucky
  '22': 'LA', // Louisiana
  '23': 'ME', // Maine
  '24': 'MD', // Maryland
  '25': 'MA', // Massachusetts
  '26': 'MI', // Michigan
  '27': 'MN', // Minnesota
  '28': 'MS', // Mississippi
  '29': 'MO', // Missouri
  '30': 'MT', // Montana
  '31': 'NE', // Nebraska
  '32': 'NV', // Nevada
  '33': 'NH', // New Hampshire
  '34': 'NJ', // New Jersey
  '35': 'NM', // New Mexico
  '36': 'NY', // New York
  '37': 'NC', // North Carolina
  '38': 'ND', // North Dakota
  '39': 'OH', // Ohio
  '40': 'OK', // Oklahoma
  '41': 'OR', // Oregon
  '42': 'PA', // Pennsylvania
  '44': 'RI', // Rhode Island
  '45': 'SC', // South Carolina
  '46': 'SD', // South Dakota
  '47': 'TN', // Tennessee
  '48': 'TX', // Texas
  '49': 'UT', // Utah
  '50': 'VT', // Vermont
  '51': 'VA', // Virginia
  '53': 'WA', // Washington
  '54': 'WV', // West Virginia
  '55': 'WI', // Wisconsin
  '56': 'WY', // Wyoming
  '72': 'PR', // Puerto Rico
  '78': 'VI', // Virgin Islands
};

// Reverse mapping: 2-letter state to FIPS code
export const STATE_TO_FIPS: Record<string, string> = Object.fromEntries(
  Object.entries(STATE_FIPS_CODES).map(([fips, state]) => [state, fips])
);

// ============================================================================
// FILENAME VALIDATION CONFIGURATION
// ============================================================================

/**
 * Filename pattern configuration
 * Format: {Env}_{State}_{Action}{Entity}_{YYYYMM}_{Seq}.{ext}
 * Example: P_NC_CE_202601_01.txt
 */
export const FILENAME_CONFIG = {
  // Main pattern with named capture groups
  pattern: /^([PT])_([A-Z]{2})_([CRU])([ELIORMPTF])_(\d{6})_(\d{2})\.(\w+)$/i,

  // Human-readable format description
  formatDescription: '{Env}_{State}_{Action}{Entity}_{YYYYMM}_{Seq}.txt',

  // Example filename
  example: 'P_NC_CE_202601_01.txt',

  // Component positions in regex match (0 = full match)
  components: {
    environment: 1,  // P or T
    state: 2,        // 2-letter state code
    action: 3,       // C, R, or U
    entity: 4,       // Single letter entity code
    period: 5,       // YYYYMM
    sequence: 6,     // 01-99
    extension: 7     // File extension
  }
};

/**
 * Valid file extensions for T-MSIS files
 */
export const VALID_EXTENSIONS = ['txt', 'psv'];

/**
 * Valid environment codes
 */
export const ENVIRONMENT_CODES = {
  P: { code: 'P', name: 'Production', description: 'Production environment submission' },
  T: { code: 'T', name: 'Test', description: 'Test environment submission' }
};

/**
 * Action codes and their validation rules
 */
export const ACTION_CODES = {
  C: {
    code: 'C',
    name: 'Create',
    description: 'Initial submission for the period',
    validForSequence: [1], // Only valid for sequence 01
  },
  R: {
    code: 'R',
    name: 'Replace',
    description: 'Replace entire previous submission',
    validForSequence: 'resubmission', // Valid for sequence 02+
  },
  U: {
    code: 'U',
    name: 'Update',
    description: 'Update/correct specific records',
    validForSequence: 'resubmission', // Valid for sequence 02+
  }
};

/**
 * Sequence number validation rules
 */
export const SEQUENCE_CONFIG = {
  min: 1,
  max: 99,
  format: '2-digit zero-padded', // e.g., "01", "02"
  rules: {
    firstSubmission: {
      sequenceNumber: 1,
      allowedActions: ['C'],
      description: 'First submission must use sequence 01 with action C (Create)'
    },
    resubmission: {
      sequenceNumberMin: 2,
      allowedActions: ['R', 'U'],
      description: 'Resubmissions use sequence 02+ with action R (Replace) or U (Update)'
    }
  }
};

// ============================================================================
// HEADER VALIDATION CONFIGURATION
// ============================================================================

/**
 * Header field definition for configuration
 * Used to define each field in the T-MSIS header record
 */
export interface HeaderFieldConfig {
  position: number;        // 0-indexed position in pipe-delimited header
  name: string;            // Field name for display
  dataElement: string;     // T-MSIS data element ID (e.g., "DE ELG001")
  description: string;     // Human-readable description
  dataType: 'string' | 'number' | 'date' | 'code';
  isRequired: boolean;     // Whether field is required for validation
  validValues?: string[];  // For code fields, list of valid values
  pattern?: string;        // Regex pattern for validation (as string for config)
  maxLength?: number;      // Maximum length for string fields
  minValue?: number;       // Minimum value for number fields
  maxValue?: number;       // Maximum value for number fields
  dateFormat?: string;     // Format for date fields (e.g., "YYYY-MM-DD")
  conditional?: {          // Conditional requirement based on file type
    appliesTo: string[];   // File types this field applies to
    required: boolean;     // Required for these file types
  };
}

/**
 * Header field configurations
 * Defines all fields in the T-MSIS header record with their validation rules
 *
 * To add a new header field:
 * 1. Add entry to HEADER_FIELDS array with position, name, and validation rules
 * 2. Update HEADER_FIELD_POSITIONS if needed
 * 3. Update validation logic in validation.ts if special handling is needed
 */
export const HEADER_FIELDS: HeaderFieldConfig[] = [
  {
    position: 0,
    name: 'RECORD-ID',
    dataElement: 'N/A',
    description: 'Header record identifier (e.g., ELG00001)',
    dataType: 'string',
    isRequired: true,
    pattern: '^[A-Z]{3}00001$',
    maxLength: 8
  },
  {
    position: 1,
    name: 'DATA-DICTIONARY-VERSION',
    dataElement: 'DE xxx001',
    description: 'T-MSIS Data Dictionary version used',
    dataType: 'string',
    isRequired: true,
    pattern: '^V\\d+\\.\\d+\\.\\d+$',
    maxLength: 10
  },
  {
    position: 2,
    name: 'SUBMISSION-TYPE',
    dataElement: 'DE xxx002',
    description: 'Type of submission (Create, Replace, Update)',
    dataType: 'code',
    isRequired: true,
    validValues: ['C', 'R', 'U'],
    maxLength: 1
  },
  {
    position: 3,
    name: 'FILE-ENCODING-SPECIFICATION',
    dataElement: 'DE xxx003',
    description: 'File encoding format (typically PSV)',
    dataType: 'code',
    isRequired: true,
    validValues: ['PSV', 'CSV', 'TXT'],
    maxLength: 3
  },
  {
    position: 4,
    name: 'DATA-MAPPING-DOCUMENT-VERSION',
    dataElement: 'DE xxx004',
    description: 'Data mapping document version',
    dataType: 'string',
    isRequired: true,
    pattern: '^V\\d+\\.\\d+\\.\\d+$',
    maxLength: 10
  },
  {
    position: 5,
    name: 'FILE-NAME',
    dataElement: 'DE xxx005',
    description: 'Name identifying the file type (e.g., ELIGIBILITY)',
    dataType: 'string',
    isRequired: true,
    maxLength: 50
  },
  {
    position: 6,
    name: 'SUBMITTING-STATE',
    dataElement: 'DE xxx006',
    description: 'State FIPS code submitting the file',
    dataType: 'number',
    isRequired: true,
    minValue: 1,
    maxValue: 78
  },
  {
    position: 7,
    name: 'DATE-FILE-CREATED',
    dataElement: 'DE xxx007',
    description: 'Date when the file was created',
    dataType: 'date',
    isRequired: true,
    dateFormat: 'YYYYMMDD'
  },
  {
    position: 8,
    name: 'REPORTING-PERIOD-START',
    dataElement: 'DE xxx008',
    description: 'Start date of the reporting period',
    dataType: 'date',
    isRequired: true,
    dateFormat: 'YYYY-MM-DD'
  },
  {
    position: 9,
    name: 'REPORTING-PERIOD-END',
    dataElement: 'DE xxx009',
    description: 'End date of the reporting period',
    dataType: 'date',
    isRequired: true,
    dateFormat: 'YYYY-MM-DD'
  },
  {
    position: 10,
    name: 'FILE-STATUS-INDICATOR',
    dataElement: 'DE xxx010',
    description: 'Production or Test file indicator',
    dataType: 'code',
    isRequired: true,
    validValues: ['P', 'T'],
    maxLength: 1
  },
  {
    position: 11,
    name: 'SSN-INDICATOR',
    dataElement: 'DE xxx011',
    description: 'Indicates if SSNs are included in the file',
    dataType: 'code',
    isRequired: false,
    validValues: ['0', '1'],
    maxLength: 1
  },
  {
    position: 12,
    name: 'TOT-REC-CNT',
    dataElement: 'DE xxx012',
    description: 'Total count of data records in the file',
    dataType: 'number',
    isRequired: true,
    minValue: 0,
    maxValue: 999999999
  },
  {
    position: 13,
    name: 'FILE-SUBMISSION-METHOD',
    dataElement: 'DE ELG272 / MCR113 / PRV139 / TPL095',
    description: 'Method used for file submission (only for ELG, MCR, PRV, TPL)',
    dataType: 'code',
    isRequired: false,
    validValues: ['1', '2', '3'],
    maxLength: 1,
    conditional: {
      appliesTo: ['ELG', 'MCR', 'PRV', 'TPL'],
      required: false
    }
  },
  {
    position: 14,
    name: 'SEQUENCE-NUMBER',
    dataElement: 'DE xxx014',
    description: 'Sequence number for submission versioning',
    dataType: 'number',
    isRequired: true,
    minValue: 1,
    maxValue: 99
  }
];

/**
 * Header record field positions (derived from HEADER_FIELDS for quick access)
 * T-MSIS files use pipe-delimited header records
 *
 * Note: Claims/Financial files (CLT, CIP, COT, CRX, FTX) have a different structure
 * where FILE-SUBMISSION-METHOD field is absent, shifting SEQUENCE-NUMBER position
 */
export const HEADER_FIELD_POSITIONS = {
  // Standard positions (0-indexed) - derived from HEADER_FIELDS
  RECORD_ID: 0,           // e.g., "ELG00001"
  DATA_DICT_VERSION: 1,   // e.g., "V4.0.0"
  SUBMISSION_TYPE: 2,     // C=Create, R=Replace, U=Update
  FILE_ENCODING: 3,       // e.g., "PSV"
  MAPPING_VERSION: 4,     // e.g., "V4.0.0"
  FILE_NAME: 5,           // e.g., "ELIGIBILITY"
  SUBMITTING_STATE: 6,    // Numeric FIPS code, e.g., "37.0"
  DATE_CREATED: 7,        // e.g., "20240515.0"
  START_PERIOD: 8,        // e.g., "2024-04-01"
  END_PERIOD: 9,          // e.g., "2024-04-30"
  FILE_STATUS: 10,        // P=Production, T=Test
  SSN_INDICATOR: 11,      // SSN inclusion indicator
  TOT_REC_CNT: 12,        // Total record count

  // Variable positions based on file type
  // For ELG, MCR, PRV, TPL:
  FILE_SUBMISSION_METHOD: 13,  // Only for files with submission method
  SEQUENCE_NUMBER_WITH_METHOD: 14,

  // For CLT, CIP, COT, CRX, FTX (no submission method):
  SEQUENCE_NUMBER_NO_METHOD: 13,

  // Minimum required fields
  MIN_FIELDS: 15
};

/**
 * Header validation rules configuration
 * Defines which validations to perform on header records
 */
export interface HeaderValidationRuleConfig {
  ruleCode: string;       // Unique rule code
  ruleName: string;       // Display name
  description: string;    // Rule description
  fieldName: string;      // Header field this rule validates
  isEnabled: boolean;     // Whether rule is active
  severity: 'error' | 'warning'; // Severity if validation fails
  appliesTo: 'all' | string[];   // File types this rule applies to
}

export const HEADER_VALIDATION_RULES: HeaderValidationRuleConfig[] = [
  {
    ruleCode: 'header.present',
    ruleName: 'Header Record Present',
    description: 'Verify the file has a valid header record',
    fieldName: 'RECORD-ID',
    isEnabled: true,
    severity: 'error',
    appliesTo: 'all'
  },
  {
    ruleCode: 'header.field_count',
    ruleName: 'Header Field Count',
    description: 'Verify header has minimum required pipe-delimited fields',
    fieldName: 'N/A',
    isEnabled: true,
    severity: 'error',
    appliesTo: 'all'
  },
  {
    ruleCode: 'header.state',
    ruleName: 'Header State Match',
    description: 'Verify state code in header matches submission',
    fieldName: 'SUBMITTING-STATE',
    isEnabled: true,
    severity: 'error',
    appliesTo: 'all'
  },
  {
    ruleCode: 'header.period',
    ruleName: 'Header Period Match',
    description: 'Verify reporting period in header matches submission',
    fieldName: 'REPORTING-PERIOD-START',
    isEnabled: true,
    severity: 'error',
    appliesTo: 'all'
  },
  {
    ruleCode: 'header.file_type',
    ruleName: 'Header File Type Match',
    description: 'Verify file type in header matches expected type',
    fieldName: 'RECORD-ID',
    isEnabled: true,
    severity: 'error',
    appliesTo: 'all'
  },
  {
    ruleCode: 'header.environment',
    ruleName: 'Header Environment Match',
    description: 'Verify environment indicator (P/T) matches submission',
    fieldName: 'FILE-STATUS-INDICATOR',
    isEnabled: true,
    severity: 'error',
    appliesTo: 'all'
  },
  {
    ruleCode: 'header.record_count',
    ruleName: 'Record Count Declared',
    description: 'Verify header declares a valid record count',
    fieldName: 'TOT-REC-CNT',
    isEnabled: true,
    severity: 'warning',
    appliesTo: 'all'
  },
  {
    ruleCode: 'header.sequence',
    ruleName: 'Header Sequence Match',
    description: 'Verify sequence number in header matches ticket',
    fieldName: 'SEQUENCE-NUMBER',
    isEnabled: true,
    severity: 'error',
    appliesTo: 'all'
  },
  {
    ruleCode: 'header.action',
    ruleName: 'Header Action Code Valid',
    description: 'Verify submission type (C/R/U) matches sequence rules',
    fieldName: 'SUBMISSION-TYPE',
    isEnabled: true,
    severity: 'error',
    appliesTo: 'all'
  },
  {
    ruleCode: 'header.submission_method',
    ruleName: 'File Submission Method',
    description: 'Verify FILE-SUBMISSION-METHOD field for applicable file types',
    fieldName: 'FILE-SUBMISSION-METHOD',
    isEnabled: true,
    severity: 'warning',
    appliesTo: ['ELG', 'MCR', 'PRV', 'TPL']
  },
  {
    ruleCode: 'header.data_dict_version',
    ruleName: 'Data Dictionary Version',
    description: 'Verify data dictionary version format is valid',
    fieldName: 'DATA-DICTIONARY-VERSION',
    isEnabled: true,
    severity: 'warning',
    appliesTo: 'all'
  },
  {
    ruleCode: 'header.file_encoding',
    ruleName: 'File Encoding Valid',
    description: 'Verify file encoding specification is valid (PSV/CSV)',
    fieldName: 'FILE-ENCODING-SPECIFICATION',
    isEnabled: true,
    severity: 'warning',
    appliesTo: 'all'
  }
];

/**
 * Header record ID pattern
 * Format: {FILE_TYPE}00001 (e.g., ELG00001)
 */
export const HEADER_RECORD_ID_PATTERN = /^([A-Z]{3})00001$/i;

/**
 * Valid submission type codes for header
 */
export const HEADER_SUBMISSION_TYPES = {
  C: { code: 'C', name: 'Create', description: 'Initial submission' },
  R: { code: 'R', name: 'Replace', description: 'Replace entire submission' },
  U: { code: 'U', name: 'Update', description: 'Update specific records' }
};

/**
 * Valid file status indicators
 */
export const HEADER_FILE_STATUS = {
  P: { code: 'P', name: 'Production', description: 'Production environment file' },
  T: { code: 'T', name: 'Test', description: 'Test environment file' }
};

/**
 * Valid file encoding specifications
 */
export const HEADER_FILE_ENCODINGS = ['PSV', 'CSV', 'TXT'];

/**
 * Valid file submission methods (for ELG, MCR, PRV, TPL)
 */
export const FILE_SUBMISSION_METHODS = {
  '1': { code: '1', name: 'Full File', description: 'Complete file submission' },
  '2': { code: '2', name: 'Incremental', description: 'Incremental update' },
  '3': { code: '3', name: 'Correction', description: 'Correction submission' }
};

// ============================================================================
// VALIDATION RULE CODES
// ============================================================================

/**
 * Standard validation rule codes
 * Used for consistent identification of validation checks
 */
export const VALIDATION_RULE_CODES = {
  // Filename validation rules
  filename: {
    format: 'filename.format',
    environment: 'filename.environment',
    state: 'filename.state',
    period: 'filename.period',
    entity: 'filename.entity',
    action: 'filename.action',
    sequence: 'filename.sequence',
    sequence_range: 'filename.sequence_range',
    extension: 'filename.extension'
  },

  // Header validation rules
  header: {
    present: 'header.present',
    field_count: 'header.field_count',
    state: 'header.state',
    period: 'header.period',
    file_type: 'header.file_type',
    environment: 'header.environment',
    record_count: 'header.record_count',
    sequence: 'header.sequence',
    action: 'header.action',
    submission_method: 'header.submission_method'
  },

  // Completeness rules
  completeness: {
    file_count: 'completeness.file_count',
    required_files: 'completeness.required_files'
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get file type configuration by code
 */
export function getFileTypeConfig(code: string): FileTypeConfig | undefined {
  return FILE_TYPES[code.toUpperCase()];
}

/**
 * Get file type code from entity code
 */
export function getFileTypeFromEntity(entityCode: string): string | undefined {
  return ENTITY_TO_FILE_TYPE[entityCode.toUpperCase()];
}

/**
 * Get entity code from file type code
 */
export function getEntityFromFileType(fileTypeCode: string): string | undefined {
  return FILE_TYPE_ENTITIES[fileTypeCode.toUpperCase()];
}

/**
 * Get state abbreviation from FIPS code
 */
export function getStateFromFips(fipsCode: string): string | undefined {
  // Normalize FIPS code (remove decimal, pad to 2 digits)
  const normalized = fipsCode.replace(/\.0$/, '').padStart(2, '0');
  return STATE_FIPS_CODES[normalized];
}

/**
 * Get FIPS code from state abbreviation
 */
export function getFipsFromState(stateCode: string): string | undefined {
  return STATE_TO_FIPS[stateCode.toUpperCase()];
}

/**
 * Check if a file type requires FILE-SUBMISSION-METHOD field
 */
export function hasSubmissionMethodField(fileTypeCode: string): boolean {
  const config = FILE_TYPES[fileTypeCode.toUpperCase()];
  return config?.hasSubmissionMethod ?? false;
}

/**
 * Validate action code for a given sequence number
 */
export function isValidActionForSequence(actionCode: string, sequenceNumber: number): boolean {
  const action = ACTION_CODES[actionCode.toUpperCase() as keyof typeof ACTION_CODES];
  if (!action) return false;

  if (Array.isArray(action.validForSequence)) {
    return action.validForSequence.includes(sequenceNumber);
  }

  if (action.validForSequence === 'resubmission') {
    return sequenceNumber >= 2;
  }

  return false;
}

/**
 * Get all valid entity codes for filename regex
 */
export function getValidEntityCodes(): string {
  return Object.values(FILE_TYPES).map(ft => ft.entityCode).join('');
}

/**
 * Check if extension is valid
 */
export function isValidExtension(ext: string): boolean {
  return VALID_EXTENSIONS.includes(ext.toLowerCase());
}

/**
 * Get header field configuration by name
 */
export function getHeaderFieldConfig(fieldName: string): HeaderFieldConfig | undefined {
  return HEADER_FIELDS.find(f => f.name === fieldName);
}

/**
 * Get header field configuration by position
 */
export function getHeaderFieldByPosition(position: number): HeaderFieldConfig | undefined {
  return HEADER_FIELDS.find(f => f.position === position);
}

/**
 * Get all enabled header validation rules
 */
export function getEnabledHeaderRules(): HeaderValidationRuleConfig[] {
  return HEADER_VALIDATION_RULES.filter(r => r.isEnabled);
}

/**
 * Get header validation rules for a specific file type
 */
export function getHeaderRulesForFileType(fileTypeCode: string): HeaderValidationRuleConfig[] {
  return HEADER_VALIDATION_RULES.filter(rule => {
    if (!rule.isEnabled) return false;
    if (rule.appliesTo === 'all') return true;
    if (Array.isArray(rule.appliesTo)) {
      return rule.appliesTo.includes(fileTypeCode.toUpperCase());
    }
    return false;
  });
}

/**
 * Check if a header field applies to a specific file type
 */
export function headerFieldAppliesToFileType(field: HeaderFieldConfig, fileTypeCode: string): boolean {
  if (!field.conditional) return true;
  return field.conditional.appliesTo.includes(fileTypeCode.toUpperCase());
}

/**
 * Get valid values for a header code field
 */
export function getHeaderFieldValidValues(fieldName: string): string[] | undefined {
  const field = getHeaderFieldConfig(fieldName);
  return field?.validValues;
}

// ============================================================================
// EXPORTS SUMMARY
// ============================================================================
//
// FILE_TYPES - Complete file type configurations
// FILE_TYPE_ENTITIES - Code to entity mapping
// ENTITY_TO_FILE_TYPE - Entity to code mapping
// REQUIRED_FILE_TYPES - List of required file types
// FILE_TYPES_WITH_SUBMISSION_METHOD - File types with submission method field
// CLAIMS_FILE_TYPES - Claims file types
// FINANCIAL_FILE_TYPES - Financial file types
// STATE_FIPS_CODES - FIPS to state mapping
// STATE_TO_FIPS - State to FIPS mapping
// FILENAME_CONFIG - Filename pattern configuration
// VALID_EXTENSIONS - Valid file extensions
// ENVIRONMENT_CODES - Environment code definitions
// ACTION_CODES - Action code definitions
// SEQUENCE_CONFIG - Sequence number rules
//
// HEADER VALIDATION:
// HEADER_FIELDS - Complete header field definitions
// HEADER_FIELD_POSITIONS - Header field positions
// HEADER_VALIDATION_RULES - Header validation rule configs
// HEADER_RECORD_ID_PATTERN - Header record ID regex
// HEADER_SUBMISSION_TYPES - Valid submission types
// HEADER_FILE_STATUS - Valid file status codes
// HEADER_FILE_ENCODINGS - Valid file encodings
// FILE_SUBMISSION_METHODS - Valid submission methods
//
// VALIDATION_RULE_CODES - Standard rule codes
//
// Helper functions for lookups and validation
