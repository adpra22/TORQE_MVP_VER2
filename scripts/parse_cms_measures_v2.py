import pandas as pd
import json
import math

# Read the CSV
df = pd.read_csv(r'C:\Users\pradeep\TMSIS\T-MSIS-Data-Quality-Measures-Generation-Code\Thresholdscsv.csv')

# Map file codes
file_map = {
    'EL': 'ELG',
    'IP': 'CIP',
    'LT': 'CLT',
    'OT': 'COT',
    'RX': 'CRX',
    'MCR': 'MCR',
    'PRV': 'PRV',
    'TPL': 'TPL'
}

def safe_float(val, default=None):
    """Convert to float, return default if not possible"""
    if pd.isna(val) or val == '' or val == 'N/A':
        return default
    try:
        return float(val)
    except:
        return default

def safe_str(val, default=''):
    """Convert to string, return default if NA"""
    if pd.isna(val):
        return default
    return str(val).strip()

def derive_severity(row):
    """Derive severity from Priority and TA-Comprehensive fields"""
    priority = safe_str(row.get('Priority', ''))
    ta_comp = safe_str(row.get('For TA - Comprehensive', ''))
    oba = safe_str(row.get('OBA Category', ''))

    # If Priority is specified, use it
    if priority:
        priority_lower = priority.lower()
        if 'high' in priority_lower or priority == '1':
            return 'Critical'
        elif 'medium' in priority_lower or priority == '2':
            return 'High'
        elif 'low' in priority_lower or priority == '3':
            return 'Medium'

    # If added to TA report, it's more important
    if ta_comp and ta_comp != 'No' and ta_comp != 'N/A':
        return 'High'

    # Default based on OBA category
    if 'Missing' in oba or 'Invalid' in oba:
        return 'High'
    elif 'Outlier' in oba:
        return 'Medium'
    return 'Low'

measures = []

for idx, row in df.iterrows():
    file1 = safe_str(row.get('File Name 1', ''))
    file2 = safe_str(row.get('File Name 2', ''))
    measure_id = safe_str(row.get('Measure ID', ''))

    if not measure_id:
        continue

    # Map file type
    file_type = file_map.get(file1, file1) if file1 else 'ALL'
    file_type_2 = file_map.get(file2, file2) if file2 else None

    # Parse thresholds
    inf_lower = safe_float(row.get('Inferential: Lower Acceptable range (if applicable)'))
    inf_upper = safe_float(row.get('Inferential: Upper Acceptable range (if applicable)'))
    comp_lower = safe_float(row.get('Compliance Inferential Range- Lower Bound'))
    comp_upper = safe_float(row.get('Compliance Inferential Range- Upper Bound'))
    longitudinal_change = safe_float(row.get('Longitudinal: Acceptable change (for "%" measures, difference in %)'))

    # Use compliance range if available, otherwise inferential
    threshold_min = comp_lower if comp_lower is not None else inf_lower
    threshold_max = comp_upper if comp_upper is not None else inf_upper

    # Active indicator
    active_ind = safe_str(row.get('Active Ind', 'N'))
    is_active = active_ind.upper() == 'Y'

    measure = {
        'id': f'cms-{idx + 1}',
        'ruleId': measure_id,
        'displayId': safe_str(row.get('Content Area Measure ID with Display Order', '')),
        'name': safe_str(row.get('Measure Name', '')),
        'description': safe_str(row.get('Measure Name', '')),
        'measureType': safe_str(row.get('Measure Type', '')),
        'validationType': safe_str(row.get('Validation Type', '')),
        'claimCategory': safe_str(row.get('Claim Category', '')),
        'fileType': file_type,
        'fileType2': file_type_2,
        'category': safe_str(row.get('OBA Category', 'Other')) or 'Other',
        'isActive': is_active,
        'severity': derive_severity(row),

        # Thresholds
        'thresholdMin': threshold_min,
        'thresholdMax': threshold_max,
        'inferentialLower': inf_lower,
        'inferentialUpper': inf_upper,
        'complianceLower': comp_lower,
        'complianceUpper': comp_upper,
        'longitudinalChange': longitudinal_change,

        # TA and Priority info
        'forTAComprehensive': safe_str(row.get('For TA - Comprehensive', '')),
        'priority': safe_str(row.get('Priority', '')),

        # TPI (T-MSIS Priority Item)
        'tpiCategory': safe_str(row.get('TPI Category', '')),
        'tpiCategoryName': safe_str(row.get('TPI Category Name (Formula)', '')),

        # Metadata
        'decimalPlaces': safe_float(row.get('Decimal Places'), 2),
        'calculationSource': safe_str(row.get('Calculation Source', '')),
        'versionCreated': safe_str(row.get('Version Created ', '')),
        'versionLastModified': safe_str(row.get('Version Last Modified', '')),
        'focusArea': safe_str(row.get('Focus Area', '')),
        'migrationStatus': safe_str(row.get('V3 to V4 Migration Status', '')),
        'gracePeriod': safe_str(row.get('Grace Period', ''))
    }

    measures.append(measure)

# Write to JSON
output_path = r'C:\Users\pradeep\TMSIS\amida-torqe-mvp\client\src\data\cmsMeasures.json'
with open(output_path, 'w') as f:
    json.dump(measures, f, indent=2)

print(f'Generated {len(measures)} measures')

# Print summary statistics
active_count = sum(1 for m in measures if m['isActive'])
ta_count = sum(1 for m in measures if m['forTAComprehensive'] and m['forTAComprehensive'] not in ['No', 'N/A', ''])
print(f'Active measures: {active_count}')
print(f'TA-Comprehensive measures: {ta_count}')

# Unique validation types
val_types = set(m['validationType'] for m in measures if m['validationType'])
print(f'Validation types: {val_types}')

# Unique calculation sources
calc_sources = set(m['calculationSource'] for m in measures if m['calculationSource'])
print(f'Calculation sources: {calc_sources}')

# File type distribution
file_counts = {}
for m in measures:
    ft = m['fileType']
    file_counts[ft] = file_counts.get(ft, 0) + 1
print(f'File type distribution: {file_counts}')
