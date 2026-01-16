-- =====================================================
-- TORCH: T-MSIS Outcome Review & Compliance Hub
-- 08 - File Segments Seed Data
-- T-MSIS File Segments for all file types
-- =====================================================

SET search_path TO core, public;

-- First, ensure file_types exist (using IDs that match 07_seed_data.sql)
-- We'll use the file type codes to look up IDs

-- =====================================================
-- CIP - Claims IP (Inpatient) Segments
-- =====================================================
INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CIP00001', 1, 'FILE-HEADER-RECORD-IP', 'File header record for inpatient claims', 'header', TRUE, 1, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CIP'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CIP00002', 2, 'CLAIM-HEADER-RECORD-IP', 'Claim header record for inpatient claims', 'detail', TRUE, 2, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CIP'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CIP00003', 3, 'CLAIM-LINE-RECORD-IP', 'Claim line record for inpatient claims', 'detail', TRUE, 3, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CIP'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CIP00004', 4, 'CLAIM-DX-IP', 'Claim diagnosis record for inpatient claims', 'detail', FALSE, 4, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CIP'
ON CONFLICT (segment_code) DO NOTHING;

-- =====================================================
-- CLT - Claims LT (Long Term Care) Segments
-- =====================================================
INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CLT00001', 1, 'FILE-HEADER-RECORD-LT', 'File header record for long-term care claims', 'header', TRUE, 1, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CLT'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CLT00002', 2, 'CLAIM-HEADER-RECORD-LT', 'Claim header record for long-term care claims', 'detail', TRUE, 2, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CLT'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CLT00003', 3, 'CLAIM-LINE-RECORD-LT', 'Claim line record for long-term care claims', 'detail', TRUE, 3, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CLT'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CLT00004', 4, 'CLAIM-DX-LT', 'Claim diagnosis record for long-term care claims', 'detail', FALSE, 4, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CLT'
ON CONFLICT (segment_code) DO NOTHING;

-- =====================================================
-- COT - Claims OT (Other/Outpatient) Segments
-- =====================================================
INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'COT00001', 1, 'FILE-HEADER-RECORD-OT', 'File header record for other/outpatient claims', 'header', TRUE, 1, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'COT'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'COT00002', 2, 'CLAIM-HEADER-RECORD-OT', 'Claim header record for other/outpatient claims', 'detail', TRUE, 2, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'COT'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'COT00003', 3, 'CLAIM-LINE-RECORD-OT', 'Claim line record for other/outpatient claims', 'detail', TRUE, 3, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'COT'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'COT00004', 4, 'CLAIM-DX-OT', 'Claim diagnosis record for other/outpatient claims', 'detail', FALSE, 4, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'COT'
ON CONFLICT (segment_code) DO NOTHING;

-- =====================================================
-- CRX - Claims RX (Pharmacy) Segments
-- =====================================================
INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CRX00001', 1, 'FILE-HEADER-RECORD-RX', 'File header record for pharmacy claims', 'header', TRUE, 1, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CRX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CRX00002', 2, 'CLAIM-HEADER-RECORD-RX', 'Claim header record for pharmacy claims', 'detail', TRUE, 2, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CRX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CRX00003', 3, 'CLAIM-LINE-RECORD-RX', 'Claim line record for pharmacy claims', 'detail', TRUE, 3, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CRX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'CRX00004', 4, 'CLAIM-DX-RX', 'Claim diagnosis record for pharmacy claims', 'detail', FALSE, 4, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'CRX'
ON CONFLICT (segment_code) DO NOTHING;

-- =====================================================
-- ELG - Eligibility Segments (22 segments)
-- =====================================================
INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00001', 1, 'FILE-HEADER-RECORD-ELIGIBILITY', 'File header record for eligibility', 'header', TRUE, 1, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00002', 2, 'PRIMARY-DEMOGRAPHICS-ELIGIBILITY', 'Primary demographic information', 'detail', TRUE, 2, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00003', 3, 'VARIABLE-DEMOGRAPHICS-ELIGIBILITY', 'Variable demographic information', 'detail', TRUE, 3, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00004', 4, 'ELIGIBLE-CONTACT-INFORMATION', 'Eligible contact information', 'detail', FALSE, 4, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00005', 5, 'ELIGIBILITY-DETERMINANTS', 'Eligibility determinants', 'detail', TRUE, 5, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00006', 6, 'HEALTH-HOME-SPA-PARTICIPATION-INFORMATION', 'Health home SPA participation', 'detail', FALSE, 6, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00007', 7, 'HEALTH-HOME-SPA-PROVIDERS', 'Health home SPA providers', 'detail', FALSE, 7, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00008', 8, 'HEALTH-HOME-CHRONIC-CONDITIONS', 'Health home chronic conditions', 'detail', FALSE, 8, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00009', 9, 'LOCK-IN-INFORMATION', 'Lock-in information', 'detail', FALSE, 9, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00010', 10, 'MFP-INFORMATION', 'Money Follows the Person information', 'detail', FALSE, 10, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00011', 11, 'STATE-PLAN-OPTION-PARTICIPATION', 'State plan option participation', 'detail', FALSE, 11, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00012', 12, 'WAIVER-PARTICIPATION', 'Waiver participation information', 'detail', FALSE, 12, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00013', 13, 'LTSS-PARTICIPATION', 'Long-term services and supports participation', 'detail', FALSE, 13, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00014', 14, 'MANAGED-CARE-PARTICIPATION', 'Managed care participation', 'detail', FALSE, 14, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00015', 15, 'ETHNICITY-INFORMATION', 'Ethnicity information', 'detail', FALSE, 15, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00016', 16, 'RACE-INFORMATION', 'Race information', 'detail', FALSE, 16, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00017', 17, 'DISABILITY-INFORMATION', 'Disability information', 'detail', FALSE, 17, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00018', 18, '1115A-DEMONSTRATION-INFORMATION', '1115A demonstration information', 'detail', FALSE, 18, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00020', 20, 'HCBS-CHRONIC-CONDITIONS-NON-HEALTH-HOME', 'HCBS chronic conditions (non-health home)', 'detail', FALSE, 20, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00021', 21, 'ENROLLMENT-TIME-SPAN-SEGMENT', 'Enrollment time span segment', 'detail', TRUE, 21, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'ELG00022', 22, 'ELG-IDENTIFIERS', 'Eligibility identifiers', 'detail', FALSE, 22, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'ELG'
ON CONFLICT (segment_code) DO NOTHING;

-- =====================================================
-- FTX - Financial Transactions Segments (10 segments)
-- =====================================================
INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'FTX00001', 1, 'FILE-HEADER-RECORD-FTX', 'File header record for financial transactions', 'header', TRUE, 1, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'FTX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'FTX00002', 2, 'INDIVIDUAL-CAPITATION-PMPM', 'Individual capitation PMPM', 'detail', FALSE, 2, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'FTX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'FTX00003', 3, 'INDIVIDUAL-HEALTH-INSURANCE-PREMIUM-PAYMENT', 'Individual health insurance premium payment', 'detail', FALSE, 3, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'FTX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'FTX00004', 4, 'GROUP-INSURANCE-PREMIUM-PAYMENT', 'Group insurance premium payment', 'detail', FALSE, 4, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'FTX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'FTX00005', 5, 'COST-SHARING-OFFSET', 'Cost sharing offset', 'detail', FALSE, 5, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'FTX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'FTX00006', 6, 'VALUE-BASED-PAYMENT', 'Value based payment', 'detail', FALSE, 6, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'FTX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'FTX00007', 7, 'STATE-DIRECTED-PAYMENT-SEPARATE-PAYMENT-TERM', 'State directed payment separate payment term', 'detail', FALSE, 7, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'FTX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'FTX00008', 8, 'COST-SETTLEMENT-PAYMENT', 'Cost settlement payment', 'detail', FALSE, 8, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'FTX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'FTX00009', 9, 'FQHC-WRAP-PAYMENT', 'FQHC wrap payment', 'detail', FALSE, 9, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'FTX'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'FTX00095', 95, 'MISCELLANEOUS-PAYMENT', 'Miscellaneous payment', 'detail', FALSE, 95, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'FTX'
ON CONFLICT (segment_code) DO NOTHING;

-- =====================================================
-- MCR - Managed Care Segments (8 segments)
-- =====================================================
INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'MCR00001', 1, 'FILE-HEADER-RECORD-MANAGED-CARE', 'File header record for managed care', 'header', TRUE, 1, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'MCR'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'MCR00002', 2, 'MANAGED-CARE-MAIN', 'Managed care main record', 'detail', TRUE, 2, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'MCR'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'MCR00003', 3, 'MANAGED-CARE-LOCATION-AND-CONTACT-INFO', 'Managed care location and contact info', 'detail', FALSE, 3, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'MCR'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'MCR00004', 4, 'MANAGED-CARE-SERVICE-AREA', 'Managed care service area', 'detail', FALSE, 4, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'MCR'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'MCR00005', 5, 'MANAGED-CARE-OPERATING-AUTHORITY', 'Managed care operating authority', 'detail', FALSE, 5, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'MCR'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'MCR00006', 6, 'MANAGED-CARE-PLAN-POPULATION-ENROLLED', 'Managed care plan population enrolled', 'detail', FALSE, 6, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'MCR'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'MCR00007', 7, 'MANAGED-CARE-ACCREDITATION-ORGANIZATION', 'Managed care accreditation organization', 'detail', FALSE, 7, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'MCR'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'MCR00010', 10, 'MANAGED-CARE-ID', 'Managed care identifier', 'detail', FALSE, 10, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'MCR'
ON CONFLICT (segment_code) DO NOTHING;

-- =====================================================
-- PRV - Provider Segments (10 segments)
-- =====================================================
INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'PRV00001', 1, 'FILE-HEADER-RECORD-PROVIDER', 'File header record for provider', 'header', TRUE, 1, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'PRV'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'PRV00002', 2, 'PROV-ATTRIBUTES-MAIN', 'Provider attributes main record', 'detail', TRUE, 2, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'PRV'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'PRV00003', 3, 'PROV-LOCATION-AND-CONTACT-INFO', 'Provider location and contact info', 'detail', TRUE, 3, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'PRV'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'PRV00004', 4, 'PROV-LICENSING-INFO', 'Provider licensing info', 'detail', FALSE, 4, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'PRV'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'PRV00005', 5, 'PROV-IDENTIFIERS', 'Provider identifiers', 'detail', TRUE, 5, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'PRV'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'PRV00006', 6, 'PROV-TAXONOMY-CLASSIFICATION', 'Provider taxonomy classification', 'detail', FALSE, 6, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'PRV'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'PRV00007', 7, 'PROV-MEDICAID-ENROLLMENT', 'Provider Medicaid enrollment', 'detail', TRUE, 7, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'PRV'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'PRV00008', 8, 'PROV-AFFILIATED-GROUPS', 'Provider affiliated groups', 'detail', FALSE, 8, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'PRV'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'PRV00009', 9, 'PROV-AFFILIATED-PROGRAMS', 'Provider affiliated programs', 'detail', FALSE, 9, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'PRV'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'PRV00010', 10, 'PROV-BED-TYPE-INFO', 'Provider bed type info', 'detail', FALSE, 10, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'PRV'
ON CONFLICT (segment_code) DO NOTHING;

-- =====================================================
-- TPL - Third Party Liability Segments (6 segments)
-- =====================================================
INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'TPL00001', 1, 'FILE-HEADER-RECORD-TPL', 'File header record for third party liability', 'header', TRUE, 1, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'TPL'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'TPL00002', 2, 'TPL-MEDICAID-ELIGIBLE-PERSON-MAIN', 'TPL Medicaid eligible person main record', 'detail', TRUE, 2, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'TPL'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'TPL00003', 3, 'TPL-MEDICAID-ELIGIBLE-PERSON-HEALTH-INSURANCE-COVERAGE-INFO', 'TPL health insurance coverage info', 'detail', FALSE, 3, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'TPL'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'TPL00004', 4, 'TPL-MEDICAID-ELIGIBLE-PERSON-HEALTH-INSURANCE-COVERAGE-CATEGORIES', 'TPL health insurance coverage categories', 'detail', FALSE, 4, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'TPL'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'TPL00005', 5, 'TPL-MEDICAID-ELIGIBLE-OTHER-THIRD-PARTY-COVERAGE-INFORMATION', 'TPL other third party coverage information', 'detail', FALSE, 5, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'TPL'
ON CONFLICT (segment_code) DO NOTHING;

INSERT INTO core.file_segments (file_type_id, segment_code, segment_number, name, description, record_type, is_required, display_order, created_by, updated_by)
SELECT ft.id, 'TPL00006', 6, 'TPL-ENTITY-CONTACT-INFORMATION', 'TPL entity contact information', 'detail', FALSE, 6, 'system', 'system'
FROM core.file_types ft WHERE ft.code = 'TPL'
ON CONFLICT (segment_code) DO NOTHING;

-- =====================================================
-- Grant permissions
-- =====================================================
GRANT ALL ON core.file_segments TO torch_admin;
