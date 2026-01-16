# T-MSIS File Validation Configuration Maintenance Guide

This document provides step-by-step instructions for maintaining the file validation configuration in TORQE.

## Overview

The validation system is now configuration-driven, with rules defined in:
- **Server**: `server/src/config/validation-rules.ts`
- **Client**: `client/src/lib/mockData.ts` (for UI file type list)

---

## Scenario 1: Adding a New File Type

### Option A: Via Admin UI (Recommended)

1. Navigate to **Settings → Validation Config**
2. Click the **File Types** tab
3. Click **"Add File Type"** button
4. Fill in the required fields:
   - **Code**: 3-letter code (e.g., "NEW")
   - **Entity Code**: Single letter for filename (e.g., "N") - must be unique
   - **Name**: Display name
   - **Header File Name**: Value for FILE_NAME header field
   - **Category**: Select appropriate category
   - **Required for Full Submission**: Toggle if required
   - **Has FILE-SUBMISSION-METHOD Field**: Toggle if applicable
5. Click **Save**
6. The filename pattern regex is **automatically updated** to include the new entity code when the file type is active

**Note**: The Active/Inactive toggle controls whether the file type's entity code is included in filename validation. When a file type is **Inactive**, files with that entity code will fail validation.

### Option B: Via Server Configuration

#### Step 1: Update Server Configuration

Edit `server/src/config/validation-rules.ts`:

```typescript
// Add to FILE_TYPES object
NEW: {
  code: 'NEW',
  entityCode: 'N',           // Single letter, must be unique
  name: 'New File Type',
  headerRecordId: 'NEW00001',
  headerFileName: 'NEWFILE',
  hasSubmissionMethod: true, // true for ELG/MCR/PRV/TPL types, false for claims/financial
  category: 'eligibility',   // eligibility | claims | managed_care | provider | tpl | financial
  required: true,            // true if required for full submission
  displayOrder: 10           // UI display order
}
```

#### Step 2: Update Filename Pattern (if new entity code)

In the same file, update the regex pattern to include the new entity code:

```typescript
// In FILENAME_CONFIG
pattern: /^([PT])_([A-Z]{2})_([CRU])([ELIORMPTFN])_(\d{6})_(\d{2})\.(\w+)$/i
//                                            ^ Add new letter here
```

#### Step 3: Update Client File Types

Edit `client/src/lib/mockData.ts`:

```typescript
// Add to TMSIS_FILE_TYPES array
{ code: "NEW", entityCode: "N", name: "New Type", fullName: "New File Type" },
```

### Step 4: Update Database

Run SQL to add the new file type:

```sql
INSERT INTO core.file_types (code, name, entity_code, display_order, description)
VALUES ('NEW', 'New File Type', 'N', 10, 'Description of new file type');
```

### Step 5: Add File Segments (if applicable)

Edit `client/src/pages/admin/state-configuration.tsx`:

```typescript
// Add to FILE_SEGMENTS object
NEW: [
  { code: "NEW00001", name: "FILE-HEADER-RECORD-NEW", recordType: "header", isRequired: true },
  { code: "NEW00002", name: "DATA-RECORD-NEW", recordType: "detail", isRequired: true },
],
```

---

## Scenario 2: Adding a New State/Territory

### Step 1: Update Server Configuration

Edit `server/src/config/validation-rules.ts`:

```typescript
// Add to STATE_FIPS_CODES object
'XX': 'ST', // State Name (where XX is FIPS code, ST is 2-letter abbreviation)
```

Example:
```typescript
'60': 'AS', // American Samoa
'66': 'GU', // Guam
```

No other changes required - the reverse mapping is auto-generated.

---

## Scenario 3: Modifying Filename Pattern

### Step 1: Update Pattern

Edit `server/src/config/validation-rules.ts`:

```typescript
export const FILENAME_CONFIG = {
  // Update the regex pattern
  pattern: /^([PT])_([A-Z]{2})_([CRU])([ELIORMPTF])_(\d{6})_(\d{2})\.(\w+)$/i,

  // Update the format description (shown in error messages)
  formatDescription: '{Env}_{State}_{Action}{Entity}_{YYYYMM}_{Seq}.txt',

  // Update example
  example: 'P_NC_CE_202601_01.txt',

  // Update component positions if changed
  components: {
    environment: 1,
    state: 2,
    action: 3,
    entity: 4,
    period: 5,
    sequence: 6,
    extension: 7
  }
};
```

---

## Scenario 4: Adding Valid File Extensions

### Step 1: Update Extensions Array

Edit `server/src/config/validation-rules.ts`:

```typescript
export const VALID_EXTENSIONS = ['txt', 'dat', 'csv', 'xml']; // Add 'xml' or other extensions
```

---

## Scenario 5: Modifying Action Code Rules

### Step 1: Update Action Codes

Edit `server/src/config/validation-rules.ts`:

```typescript
export const ACTION_CODES = {
  C: {
    code: 'C',
    name: 'Create',
    description: 'Initial submission for the period',
    validForSequence: [1], // Array of valid sequence numbers
  },
  R: {
    code: 'R',
    name: 'Replace',
    description: 'Replace entire previous submission',
    validForSequence: 'resubmission', // 'resubmission' means sequence >= 2
  },
  // Add new action code
  D: {
    code: 'D',
    name: 'Delete',
    description: 'Delete specific records',
    validForSequence: 'resubmission',
  }
};
```

### Step 2: Update Pattern

Update the filename pattern regex to include the new action code:

```typescript
pattern: /^([PT])_([A-Z]{2})_([CRUD])([ELIORMPTF])_(\d{6})_(\d{2})\.(\w+)$/i
//                            ^ Add D here
```

---

## Scenario 6: Modifying Header Field Positions

### Step 1: Update Field Positions

Edit `server/src/config/validation-rules.ts`:

```typescript
export const HEADER_FIELD_POSITIONS = {
  RECORD_ID: 0,
  DATA_DICT_VERSION: 1,
  // ... update positions as needed
  NEW_FIELD: 15, // Add new field position
  MIN_FIELDS: 16 // Update minimum field count if needed
};
```

### Step 2: Update Header Parsing

If adding a new field to parse, update `parseHeader()` in `server/src/services/validation.ts`.

---

## Scenario 7: Adding a New Header Field

### Option A: Via Admin UI (Recommended)

1. Navigate to **Settings → Validation Config**
2. Click the **Header Validation** tab
3. In the "Header Record Fields" section, click **"Add Field"**
4. Fill in the field properties:
   - **Position**: 0-indexed position in the pipe-delimited header
   - **Data Type**: string | number | date | code
   - **Field Name**: Use uppercase with hyphens (e.g., "NEW-FIELD-NAME")
   - **Data Element ID**: T-MSIS data element reference
   - **Description**: Human-readable description
   - **Required**: Toggle if field is mandatory
   - **Type-specific settings**:
     - String: Max length, regex pattern
     - Number: Min/Max values
     - Date: Date format (e.g., "YYYY-MM-DD")
     - Code: Valid values (comma-separated)
   - **Conditional**: Toggle if field only applies to specific file types
5. Click **Save**

### Option B: Via Server Configuration

#### Step 1: Add Field to HEADER_FIELDS Array

Edit `server/src/config/validation-rules.ts`:

```typescript
// Add to HEADER_FIELDS array
{
  position: 15,
  name: 'NEW-FIELD-NAME',
  dataElement: 'DE xxx015',
  description: 'Description of the new field',
  dataType: 'string',  // 'string' | 'number' | 'date' | 'code'
  isRequired: true,
  validValues: ['A', 'B', 'C'],  // For code types
  pattern: '^[A-Z]+$',           // For string types (optional)
  maxLength: 10,                 // For string types
  minValue: 0,                   // For number types
  maxValue: 100,                 // For number types
  dateFormat: 'YYYY-MM-DD',      // For date types
  conditional: {                 // Optional: only for certain file types
    appliesTo: ['ELG', 'MCR'],
    required: false
  }
}
```

### Step 2: Update HEADER_FIELD_POSITIONS

```typescript
export const HEADER_FIELD_POSITIONS = {
  // ... existing positions
  NEW_FIELD: 15,
  MIN_FIELDS: 16  // Update if new field is required
};
```

### Step 3: Update Admin UI (Optional)

The Admin UI at `/admin/validation-config` will automatically reflect new fields in the Header Validation tab.

---

## Scenario 8: Adding/Modifying Header Validation Rules

### Option A: Via Admin UI (Recommended)

1. Navigate to **Settings → Validation Config**
2. Click the **Header Validation** tab
3. In the "Header Validation Rules" section, click **"Add Rule"**
4. Fill in the rule properties:
   - **Rule Code**: Unique identifier (e.g., "header.my_custom_rule")
   - **Rule Name**: Display name for the rule
   - **Description**: What this rule validates
   - **Target Field**: Select a header field or "N/A" for general rules
   - **Severity**: Error (blocks submission) or Warning (informational)
   - **Applies To**: All file types or specific ones (comma-separated)
   - **Enabled**: Toggle to enable/disable the rule
5. Click **Save**

To edit an existing rule, click the **Edit** (pencil) icon next to it.
To delete a rule, click the **Delete** (trash) icon.

### Option B: Via Server Configuration

#### Step 1: Add New Validation Rule

Edit `server/src/config/validation-rules.ts`:

```typescript
// Add to HEADER_VALIDATION_RULES array
{
  ruleCode: 'header.new_rule',
  ruleName: 'New Validation Rule',
  description: 'Description of what this rule validates',
  fieldName: 'FIELD-NAME',
  isEnabled: true,
  severity: 'error',  // 'error' or 'warning'
  appliesTo: 'all'    // 'all' or array like ['ELG', 'MCR', 'PRV']
}
```

### Step 2: Update VALIDATION_RULE_CODES (if needed)

```typescript
export const VALIDATION_RULE_CODES = {
  header: {
    // ... existing rules
    new_rule: 'header.new_rule'
  }
};
```

### Step 3: Implement Validation Logic

Update `validateHeader()` in `server/src/services/validation.ts` to perform the actual validation.

---

## Scenario 9: Disabling a Header Validation Rule

### Option A: Via Admin UI

1. Navigate to Settings → Validation Config
2. Click the "Header Validation" tab
3. Toggle the switch next to the rule you want to disable
4. Click "Save Changes"

### Option B: Via Configuration

Edit `server/src/config/validation-rules.ts`:

```typescript
// Find the rule and set isEnabled to false
{
  ruleCode: 'header.some_rule',
  ruleName: 'Some Rule',
  // ...
  isEnabled: false,  // Disable this rule
  // ...
}
```

---

## Configuration File Structure Reference

### FILE_TYPES Properties

| Property | Type | Description |
|----------|------|-------------|
| code | string | 3-letter file type code (e.g., "ELG") |
| entityCode | string | Single letter for filename (e.g., "E") |
| name | string | Display name |
| headerRecordId | string | Expected header record ID (e.g., "ELG00001") |
| headerFileName | string | FILE_NAME field value in header |
| hasSubmissionMethod | boolean | Whether file has FILE-SUBMISSION-METHOD field |
| category | string | File category for grouping |
| required | boolean | Required for full submission |
| displayOrder | number | UI display order |

### STATE_FIPS_CODES Structure

```typescript
{
  'FIPS_CODE': 'STATE_ABBREV', // e.g., '37': 'NC'
}
```

### HEADER_FIELDS Properties

| Property | Type | Description |
|----------|------|-------------|
| position | number | 0-indexed position in pipe-delimited header |
| name | string | Field name (e.g., "RECORD-ID") |
| dataElement | string | T-MSIS data element ID |
| description | string | Human-readable description |
| dataType | string | 'string' \| 'number' \| 'date' \| 'code' |
| isRequired | boolean | Whether field is required |
| validValues | string[] | For code fields, list of valid values |
| pattern | string | Regex pattern for validation |
| maxLength | number | Max length for string fields |
| minValue | number | Min value for number fields |
| maxValue | number | Max value for number fields |
| dateFormat | string | Format for date fields |
| conditional | object | File types this field applies to |

### HEADER_VALIDATION_RULES Properties

| Property | Type | Description |
|----------|------|-------------|
| ruleCode | string | Unique rule identifier |
| ruleName | string | Display name |
| description | string | What the rule validates |
| fieldName | string | Header field this rule validates |
| isEnabled | boolean | Whether rule is active |
| severity | string | 'error' or 'warning' |
| appliesTo | string \| string[] | 'all' or array of file type codes |

---

## Testing Changes

After making configuration changes:

1. **Restart the server** to pick up new configuration
2. **Clear browser cache** if client-side changes were made
3. **Test file upload** with a file matching the new configuration
4. **Verify validation messages** show correct expected values

---

## Troubleshooting

### Issue: New file type not recognized
- Verify the entity code is added to the filename pattern regex
- Verify the file type is added to both server config AND client mockData

### Issue: State code validation failing
- Verify the FIPS code is correct (2-digit, zero-padded)
- Check if state abbreviation is uppercase

### Issue: Filename pattern not matching
- Test the regex pattern at https://regex101.com
- Verify all component positions are correct

---

## Admin UI

The Validation Configuration Admin UI is available at **Settings → Validation Config** (`/admin/validation-config`).

### Features

| Tab | Description |
|-----|-------------|
| **File Types** | View, add, edit, and toggle T-MSIS file types (ELG, CLT, CIP, etc.) |
| **Header Validation** | Add, edit, delete header fields and validation rules |
| **State Codes** | View configured state (synced with State Configuration) |
| **Filename Pattern** | View and test the filename validation pattern |
| **Test Validation** | Test filenames against the current pattern |

### Using the Admin UI

1. **View Configuration**: All tabs show the current configuration
2. **Add New File Types**: Click "Add File Type" in the File Types tab
3. **Toggle Active/Inactive**: Use the switch to enable/disable file types for validation
4. **Manage Header Fields**:
   - Click "Add Field" to add a new header field
   - Click the Edit icon to modify an existing field
   - Click the Trash icon to delete a field
5. **Manage Validation Rules**:
   - Click "Add Rule" to add a new validation rule
   - Click the Edit icon to modify an existing rule
   - Click the Trash icon to delete a rule
   - Toggle the switch to enable/disable rules
6. **Test Validation**: Enter a filename in the Test Validation tab to verify
7. **Save Changes**: Click "Save Changes" to persist modifications

### File Type Active/Inactive Behavior

The **Active** toggle in the File Types tab controls whether a file type's entity code is included in filename validation:

- **Active (ON)**: The file type's entity code is included in the filename pattern regex. Files with this entity code will be validated.
- **Inactive (OFF)**: The file type's entity code is excluded from the filename pattern regex. Files with this entity code will fail validation with an "invalid entity code" error.

**Example**: If you set TPL (entity code "T") to Inactive:
- Before: Pattern includes `[ELIORMPTF]` (T is included)
- After: Pattern includes `[ELIORMF]` (T is excluded)
- A file named `P_NC_CT_202601_01.txt` would now fail validation

This is useful for:
- Temporarily disabling acceptance of certain file types
- Testing validation with a subset of file types
- Phasing out deprecated file types

### Note

Currently, changes made in the Admin UI require a server restart to take full effect. Future enhancements may include:

- Database-stored configuration loaded at runtime
- Hot-reload of validation rules without restart
- API for programmatic configuration updates
