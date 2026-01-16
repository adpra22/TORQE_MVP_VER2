import pandas as pd

xl = pd.ExcelFile(r'C:\Users\pradeep\TMSIS\T-MSIS-Data-Quality-Measures-Generation-Code\DQ Measures Specifications_V4.1.0.xlsx')

# Count measures in V4.1.0 sheets
v41_sheets = [s for s in xl.sheet_names if s.startswith('V4.1.0') and 'Measure Specs' in s]
total = 0
print("=== DQ Measures Specifications V4.1.0 ===")
for sheet in v41_sheets:
    df = pd.read_excel(xl, sheet_name=sheet)
    count = len(df)
    print(f'{sheet}: {count} rows')
    total += count
print(f'\nTotal V4.1.0 measures in Excel: {total}')

# Compare with thresholds.csv
print("\n=== Thresholdscsv.csv ===")
csv_df = pd.read_csv(r'C:\Users\pradeep\TMSIS\T-MSIS-Data-Quality-Measures-Generation-Code\Thresholdscsv.csv')
print(f'Total rows in CSV: {len(csv_df)}')
print(f'Active measures (Active Ind = Y): {len(csv_df[csv_df["Active Ind"] == "Y"])}')

# Check TA-Comprehensive values
print("\n=== For TA - Comprehensive values ===")
ta_col = csv_df['For TA - Comprehensive']
print(ta_col.value_counts())

# Check version info
print("\n=== Version info ===")
print(f"Unique Version Created: {csv_df['Version Created '].unique()[:10]}")
print(f"Unique Version Last Modified: {csv_df['Version Last Modified'].unique()[:10]}")
