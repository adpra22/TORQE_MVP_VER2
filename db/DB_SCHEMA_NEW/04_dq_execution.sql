-- ============================================================================
-- TorQE Database - DQ Execution Schema DDL
-- ============================================================================
-- Description: DQ measure definitions, execution results, runners, thresholds
-- Schema: dq_execution
-- Tables: oba_categories, measures, runners, runner_measures, thresholds,
--         runs, measure_results, errant_records
-- Version: 2.2
-- Author: pradeep.peddineni@amida.com
-- ============================================================================

-- ============================================================================
-- TABLE: dq_execution.oba_categories
-- ============================================================================
-- CMS OBA (Outcome-Based Assessment) categories for T-MSIS DQ measures

CREATE TABLE dq_execution.oba_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Category code matches CMS topic prefix
    code varchar(10) NOT NULL UNIQUE,
    name varchar(100) NOT NULL,
    description text,

    display_order integer DEFAULT 0,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL
);

COMMENT ON TABLE dq_execution.oba_categories IS
    'CMS OBA (Outcome-Based Assessment) categories for T-MSIS DQ measures. Maps to measure topic prefixes.';

COMMENT ON COLUMN dq_execution.oba_categories.code IS
    'Category code: EL (Eligibility), PRV (Provider), MCR (Managed Care), TPL (Third Party Liability), FFS (Fee-for-Service Claims), MCO (Managed Care Org), ALL (Cross-File).';

-- Indexes
CREATE INDEX oba_categories_code_idx ON dq_execution.oba_categories(code);
CREATE INDEX oba_categories_name_idx ON dq_execution.oba_categories(name);

-- ============================================================================
-- TABLE: dq_execution.measures
-- ============================================================================
-- CMS T-MSIS Data Quality Measures
-- Measure ID format: {TOPIC}{NUMBER}_{SUB} (e.g., EL1_5, FFS19_1, MCR28_1)

CREATE TABLE dq_execution.measures (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- CMS Measure Identification
    -- Format: {topic}{number}_{sub} (e.g., EL1_5, FFS19_1, MCR28_1, ALL18_1)
    measure_id varchar(20) NOT NULL UNIQUE,

    -- Parsed components for querying
    topic varchar(10) NOT NULL,           -- EL, PRV, MCR, TPL, FFS, MCO, ALL
    measure_number integer NOT NULL,      -- Numeric part (1, 19, 28, etc.)
    sub_measure varchar(10),              -- Sub-measure variant (_1, _5, _a, etc.)

    name varchar(255) NOT NULL,
    description text,

    -- Classification
    file_type_id uuid REFERENCES submissions.file_types(id),
    oba_category_id uuid REFERENCES dq_execution.oba_categories(id),

    -- CMS Severity: S0 (Critical), S1 (High), S2 (Medium), S3 (Low)
    severity varchar(10) DEFAULT 'S2' NOT NULL,

    -- TPI (Technical Proficiency Indicator)
    is_tpi boolean DEFAULT false NOT NULL,
    tpi_weight numeric(3,2),

    -- Thresholds (percentage 0-100)
    threshold_lower numeric(5,2) DEFAULT 0,
    threshold_upper numeric(5,2) DEFAULT 100,

    -- Valid values for categorical measures
    valid_values text[],

    -- Claim categories this measure applies to (for claims measures)
    -- Categories: A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y, Z, AA, AB, AC, AD, AE, AF, AG, AH, AI, AJ, AK, AL, AM, AN, AO, AP, AQ, AR, AS, AT, AU, AV, AW, AX, AY, AZ, BA, BB, BC
    claim_categories text[],

    -- Specifications as JSONB (from CMS Excel)
    -- [{step: 1, description: "...", sql_logic: "..."}, ...]
    specifications jsonb,

    -- Report types this measure appears in
    -- summary, plan, waiver
    report_types text[] DEFAULT ARRAY['summary'],

    -- Versioning
    version integer DEFAULT 1 NOT NULL,
    cms_spec_version varchar(20),         -- e.g., "V4.1.0"
    cms_effective_date date,

    is_active boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255),

    -- Constraints
    CONSTRAINT measures_severity_check CHECK (
        severity IN ('S0', 'S1', 'S2', 'S3')
    ),

    CONSTRAINT measures_topic_check CHECK (
        topic IN ('EL', 'PRV', 'MCR', 'TPL', 'FFS', 'MCO', 'ALL')
    )
);

COMMENT ON TABLE dq_execution.measures IS
    'CMS T-MSIS Data Quality Measures. Each measure defines a data quality check with thresholds per CMS specifications.';

COMMENT ON COLUMN dq_execution.measures.measure_id IS
    'CMS measure identifier in format {TOPIC}{NUMBER}_{SUB} (e.g., EL1_5, FFS19_1, MCR28_1, ALL18_1).';

COMMENT ON COLUMN dq_execution.measures.topic IS
    'Measure topic/domain: EL (Eligibility), PRV (Provider), MCR (Managed Care), TPL (Third Party Liability), FFS (Fee-for-Service), MCO (Managed Care Org), ALL (Cross-File).';

COMMENT ON COLUMN dq_execution.measures.severity IS
    'CMS severity level: S0 (Critical - blocking), S1 (High), S2 (Medium), S3 (Low/Informational).';

COMMENT ON COLUMN dq_execution.measures.is_tpi IS
    'True if this measure is a Technical Proficiency Indicator used in state assessments.';

COMMENT ON COLUMN dq_execution.measures.valid_values IS
    'Array of valid values for categorical/enumeration measures.';

COMMENT ON COLUMN dq_execution.measures.claim_categories IS
    'Claim categories this measure applies to (A through BC as defined by CMS).';

COMMENT ON COLUMN dq_execution.measures.specifications IS
    'JSONB array of measure specification steps from CMS documentation.';

COMMENT ON COLUMN dq_execution.measures.report_types IS
    'Report types: summary (state summary), plan (managed care plan), waiver (waiver program).';

-- Indexes
CREATE INDEX measures_measure_id_idx ON dq_execution.measures(measure_id);
CREATE INDEX measures_topic_idx ON dq_execution.measures(topic);
CREATE INDEX measures_file_type_id_idx ON dq_execution.measures(file_type_id);
CREATE INDEX measures_oba_category_id_idx ON dq_execution.measures(oba_category_id);
CREATE INDEX measures_severity_idx ON dq_execution.measures(severity);
CREATE INDEX measures_is_tpi_idx ON dq_execution.measures(is_tpi) WHERE is_tpi = true;
CREATE INDEX measures_is_active_idx ON dq_execution.measures(is_active) WHERE is_active = true;

-- GIN index for array searches
CREATE INDEX measures_claim_categories_gin_idx ON dq_execution.measures USING gin(claim_categories);
CREATE INDEX measures_report_types_gin_idx ON dq_execution.measures USING gin(report_types);

-- ============================================================================
-- TABLE: dq_execution.runners
-- ============================================================================
-- Databricks runner files that execute batches of DQ measures
-- Each runner typically contains 20-30 measures grouped by topic/priority

CREATE TABLE dq_execution.runners (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Runner identification
    runner_code varchar(50) NOT NULL UNIQUE,
    name varchar(255) NOT NULL,
    description text,

    -- Runner file reference (Databricks notebook path)
    notebook_path varchar(500),

    -- Grouping/classification
    topic varchar(10),                    -- Primary topic: EL, PRV, MCR, etc.
    priority integer DEFAULT 1,           -- Execution priority (1=highest)
    execution_group varchar(50),          -- Group for parallel execution

    -- Dependencies
    depends_on_runners text[],            -- Runner codes this depends on

    -- Execution settings
    timeout_minutes integer DEFAULT 60,
    max_retries integer DEFAULT 3,
    is_parallel boolean DEFAULT true NOT NULL,

    is_active boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255)
);

COMMENT ON TABLE dq_execution.runners IS
    'Databricks runner files that execute batches of DQ measures. Each runner contains 20-30 related measures.';

COMMENT ON COLUMN dq_execution.runners.runner_code IS
    'Unique runner identifier (e.g., runner_el_demographics, runner_ffs_claims_01).';

COMMENT ON COLUMN dq_execution.runners.notebook_path IS
    'Full path to Databricks notebook (e.g., /Repos/dq/runners/runner_el_demographics).';

COMMENT ON COLUMN dq_execution.runners.execution_group IS
    'Runners in same group can execute in parallel.';

COMMENT ON COLUMN dq_execution.runners.depends_on_runners IS
    'Array of runner_codes that must complete before this runner can start.';

-- Indexes
CREATE INDEX runners_runner_code_idx ON dq_execution.runners(runner_code);
CREATE INDEX runners_topic_idx ON dq_execution.runners(topic);
CREATE INDEX runners_priority_idx ON dq_execution.runners(priority);
CREATE INDEX runners_execution_group_idx ON dq_execution.runners(execution_group);
CREATE INDEX runners_is_active_idx ON dq_execution.runners(is_active) WHERE is_active = true;

-- ============================================================================
-- TABLE: dq_execution.runner_measures
-- ============================================================================
-- Junction table mapping runners to measures (crosswalk)
-- Defines which measures are executed by which runner

CREATE TABLE dq_execution.runner_measures (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    runner_id uuid NOT NULL REFERENCES dq_execution.runners(id) ON DELETE CASCADE,
    measure_id uuid NOT NULL REFERENCES dq_execution.measures(id) ON DELETE CASCADE,

    -- Execution order within the runner
    execution_order integer DEFAULT 0,

    -- Override settings for this measure in this runner
    is_enabled boolean DEFAULT true NOT NULL,
    timeout_override_minutes integer,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,

    -- Unique constraint
    CONSTRAINT runner_measures_runner_measure_key UNIQUE (runner_id, measure_id)
);

COMMENT ON TABLE dq_execution.runner_measures IS
    'Crosswalk mapping runners to measures. Defines which measures are executed by each runner.';

COMMENT ON COLUMN dq_execution.runner_measures.execution_order IS
    'Order of measure execution within the runner (lower = earlier).';

-- Indexes
CREATE INDEX runner_measures_runner_id_idx ON dq_execution.runner_measures(runner_id);
CREATE INDEX runner_measures_measure_id_idx ON dq_execution.runner_measures(measure_id);
CREATE INDEX runner_measures_execution_order_idx ON dq_execution.runner_measures(runner_id, execution_order);

-- ============================================================================
-- TABLE: dq_execution.thresholds
-- ============================================================================
-- Versioned thresholds for DQ measures
-- Tracks threshold changes over time per CMS specification versions

CREATE TABLE dq_execution.thresholds (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    measure_id uuid NOT NULL REFERENCES dq_execution.measures(id) ON DELETE CASCADE,

    -- Version tracking
    version integer NOT NULL DEFAULT 1,
    cms_spec_version varchar(20),         -- e.g., "V4.1.0", "V4.2.0"

    -- Threshold values
    threshold_lower numeric(5,2) NOT NULL DEFAULT 0,
    threshold_upper numeric(5,2) NOT NULL DEFAULT 100,

    -- Effective dates
    effective_from date NOT NULL,
    effective_to date,                    -- NULL = currently active

    -- Change tracking
    change_reason text,
    cms_update_reference varchar(255),    -- Reference to CMS change notice

    is_active boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    created_by varchar(255),

    -- Constraints
    CONSTRAINT thresholds_version_positive CHECK (version > 0),
    CONSTRAINT thresholds_lower_upper CHECK (threshold_lower <= threshold_upper)
);

COMMENT ON TABLE dq_execution.thresholds IS
    'Versioned thresholds for DQ measures. Tracks threshold changes over time per CMS specification updates.';

COMMENT ON COLUMN dq_execution.thresholds.version IS
    'Threshold version number (increments with each change for a measure).';

COMMENT ON COLUMN dq_execution.thresholds.cms_spec_version IS
    'CMS specification version this threshold is based on (e.g., V4.1.0).';

COMMENT ON COLUMN dq_execution.thresholds.effective_from IS
    'Date this threshold becomes effective.';

COMMENT ON COLUMN dq_execution.thresholds.effective_to IS
    'Date this threshold expires. NULL indicates currently active threshold.';

COMMENT ON COLUMN dq_execution.thresholds.change_reason IS
    'Reason for threshold change (e.g., "CMS quarterly update", "State-specific adjustment").';

-- Indexes
CREATE INDEX thresholds_measure_id_idx ON dq_execution.thresholds(measure_id);
CREATE INDEX thresholds_version_idx ON dq_execution.thresholds(measure_id, version DESC);
CREATE INDEX thresholds_effective_idx ON dq_execution.thresholds(effective_from, effective_to);
CREATE INDEX thresholds_cms_spec_version_idx ON dq_execution.thresholds(cms_spec_version);

-- Partial index for active thresholds
CREATE INDEX thresholds_active_idx ON dq_execution.thresholds(measure_id)
    WHERE effective_to IS NULL AND is_active = true;

-- ============================================================================
-- TABLE: dq_execution.runs
-- ============================================================================
-- Tracks individual DQ execution runs
-- Groups measure_results by run for tracking reprocessing, debugging

CREATE TABLE dq_execution.runs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Run identification
    run_code varchar(100) UNIQUE,

    -- Link to submission
    ticket_id uuid NOT NULL REFERENCES submissions.tickets(id) ON DELETE CASCADE,

    -- Run context
    run_type varchar(30) NOT NULL DEFAULT 'full',
    triggered_by varchar(30) NOT NULL DEFAULT 'manual',
    triggered_by_user_id uuid REFERENCES auth.users(id),

    -- State (denormalized)
    submtg_state_cd varchar(2) NOT NULL,

    -- Execution status
    status varchar(20) NOT NULL DEFAULT 'pending',

    -- Timing
    scheduled_at timestamptz,
    started_at timestamptz,
    completed_at timestamptz,
    duration_ms integer,

    -- Execution scope
    runners_total integer DEFAULT 0,
    runners_completed integer DEFAULT 0,
    runners_failed integer DEFAULT 0,

    measures_total integer DEFAULT 0,
    measures_passed integer DEFAULT 0,
    measures_failed integer DEFAULT 0,
    measures_flagged integer DEFAULT 0,
    measures_skipped integer DEFAULT 0,

    -- Quality score (computed after run completes)
    quality_score numeric(5,2),

    -- Error tracking
    error_count integer DEFAULT 0,
    last_error text,
    error_details jsonb,

    -- Databricks job reference
    databricks_job_id varchar(100),
    databricks_run_id varchar(100),
    databricks_cluster_id varchar(100),

    -- Run configuration (snapshot of settings used)
    run_config jsonb,

    -- Notes
    notes text,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),

    -- Constraints
    CONSTRAINT runs_run_type_check CHECK (
        run_type IN ('full', 'incremental', 'rerun', 'partial', 'validation_only')
    ),

    CONSTRAINT runs_triggered_by_check CHECK (
        triggered_by IN ('manual', 'scheduled', 'resubmission', 'api', 'correction', 'system')
    ),

    CONSTRAINT runs_status_check CHECK (
        status IN ('pending', 'queued', 'running', 'completed', 'failed', 'cancelled', 'timeout')
    )
);

COMMENT ON TABLE dq_execution.runs IS
    'Tracks individual DQ execution runs. Groups measure_results for tracking reprocessing, debugging, and audit trail.';

COMMENT ON COLUMN dq_execution.runs.run_code IS
    'Unique run identifier (e.g., RUN-NC-202501-001).';

COMMENT ON COLUMN dq_execution.runs.run_type IS
    'Type of run: full (all measures), incremental (changed data), rerun (retry failed), partial (subset), validation_only.';

COMMENT ON COLUMN dq_execution.runs.triggered_by IS
    'What initiated the run: manual (user), scheduled (cron), resubmission, api, correction, system.';

COMMENT ON COLUMN dq_execution.runs.databricks_job_id IS
    'Databricks job ID for tracking in Azure/Databricks console.';

COMMENT ON COLUMN dq_execution.runs.databricks_run_id IS
    'Databricks run ID for this specific execution.';

COMMENT ON COLUMN dq_execution.runs.run_config IS
    'JSONB snapshot of configuration used for this run (thresholds, enabled measures, etc.).';

-- Indexes
CREATE INDEX runs_run_code_idx ON dq_execution.runs(run_code);
CREATE INDEX runs_ticket_id_idx ON dq_execution.runs(ticket_id);
CREATE INDEX runs_status_idx ON dq_execution.runs(status);
CREATE INDEX runs_submtg_state_cd_idx ON dq_execution.runs(submtg_state_cd);
CREATE INDEX runs_started_at_idx ON dq_execution.runs(started_at DESC);
CREATE INDEX runs_created_at_idx ON dq_execution.runs(created_at DESC);
CREATE INDEX runs_triggered_by_idx ON dq_execution.runs(triggered_by);
CREATE INDEX runs_databricks_run_id_idx ON dq_execution.runs(databricks_run_id);

-- Composite indexes
CREATE INDEX runs_ticket_status_idx ON dq_execution.runs(ticket_id, status);
CREATE INDEX runs_state_period_idx ON dq_execution.runs(submtg_state_cd, created_at DESC);

-- Partial indexes
CREATE INDEX runs_active_idx ON dq_execution.runs(started_at DESC)
    WHERE status IN ('pending', 'queued', 'running');

CREATE INDEX runs_failed_idx ON dq_execution.runs(created_at DESC)
    WHERE status = 'failed';

-- ============================================================================
-- TABLE: dq_execution.measure_results
-- ============================================================================
-- Results of DQ measure execution using CMS T-MSIS terminology
-- Uses numer/denom/mvalue field names per CMS specifications

CREATE TABLE dq_execution.measure_results (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Links
    run_id uuid NOT NULL REFERENCES dq_execution.runs(id) ON DELETE CASCADE,
    ticket_id uuid NOT NULL REFERENCES submissions.tickets(id) ON DELETE CASCADE,
    measure_id uuid NOT NULL REFERENCES dq_execution.measures(id),
    file_id uuid REFERENCES submissions.files(id),

    -- State (denormalized for querying)
    submtg_state_cd varchar(2) NOT NULL,

    -- Measure calculation (CMS field names)
    numer bigint NOT NULL DEFAULT 0,      -- Numerator count
    denom bigint NOT NULL DEFAULT 0,      -- Denominator count
    mvalue numeric(10,4),                 -- Measure value (typically numer/denom * 100)

    -- Thresholds applied (snapshot at execution time)
    threshold_lower_applied numeric(5,2),
    threshold_upper_applied numeric(5,2),

    -- Result status
    status varchar(20) NOT NULL,

    -- Errant record count
    errant_count bigint DEFAULT 0,

    -- For plan/waiver level results
    plan_id varchar(50),
    waiver_id varchar(50),

    -- Execution timing
    executed_at timestamptz,
    duration_ms integer,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,

    -- Constraints
    CONSTRAINT measure_results_status_check CHECK (
        status IN ('passed', 'failed', 'flagged', 'error', 'skipped')
    )
);

COMMENT ON TABLE dq_execution.measure_results IS
    'Results of DQ measure execution for a submission. One row per measure per submission (or per plan/waiver for plan-level measures).';

COMMENT ON COLUMN dq_execution.measure_results.submtg_state_cd IS
    'Submitting state code (2-char FIPS). Denormalized from ticket for efficient querying.';

COMMENT ON COLUMN dq_execution.measure_results.numer IS
    'Numerator count per CMS specification (number of records meeting criteria).';

COMMENT ON COLUMN dq_execution.measure_results.denom IS
    'Denominator count per CMS specification (total applicable records).';

COMMENT ON COLUMN dq_execution.measure_results.mvalue IS
    'Calculated measure value, typically (numer/denom) * 100 as percentage.';

COMMENT ON COLUMN dq_execution.measure_results.status IS
    'Result status: passed (within threshold), failed (outside threshold), flagged (warning), error (execution failed), skipped (not applicable).';

COMMENT ON COLUMN dq_execution.measure_results.plan_id IS
    'For plan-level measures, the managed care plan identifier.';

COMMENT ON COLUMN dq_execution.measure_results.waiver_id IS
    'For waiver-level measures, the waiver program identifier.';

-- Indexes
CREATE INDEX measure_results_run_id_idx ON dq_execution.measure_results(run_id);
CREATE INDEX measure_results_ticket_id_idx ON dq_execution.measure_results(ticket_id);
CREATE INDEX measure_results_measure_id_idx ON dq_execution.measure_results(measure_id);
CREATE INDEX measure_results_file_id_idx ON dq_execution.measure_results(file_id);
CREATE INDEX measure_results_submtg_state_cd_idx ON dq_execution.measure_results(submtg_state_cd);
CREATE INDEX measure_results_status_idx ON dq_execution.measure_results(status);
CREATE INDEX measure_results_executed_at_idx ON dq_execution.measure_results(executed_at DESC);
CREATE INDEX measure_results_plan_id_idx ON dq_execution.measure_results(plan_id) WHERE plan_id IS NOT NULL;

-- Composite indexes
CREATE INDEX measure_results_run_status_idx ON dq_execution.measure_results(run_id, status);
CREATE INDEX measure_results_ticket_status_idx ON dq_execution.measure_results(ticket_id, status);
CREATE INDEX measure_results_state_measure_idx ON dq_execution.measure_results(submtg_state_cd, measure_id);

-- ============================================================================
-- TABLE: dq_execution.errant_records
-- ============================================================================
-- Individual records that failed a DQ measure
-- Uses T-MSIS field naming conventions (msis_ident_num, submtg_state_cd, etc.)

CREATE TABLE dq_execution.errant_records (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    measure_result_id uuid NOT NULL REFERENCES dq_execution.measure_results(id) ON DELETE CASCADE,

    -- Record identification (T-MSIS field names)
    record_key varchar(100) NOT NULL,
    line_number bigint,

    -- Error details
    failed_field varchar(100),
    failed_value text,
    expected_value text,
    failure_reason text,
    error_code varchar(50),

    -- T-MSIS context fields (denormalized for drill-down)
    submtg_state_cd varchar(2),
    msis_ident_num varchar(32),           -- MSIS Identification Number
    clm_id varchar(50),                   -- Claim ID (adjdctn_dt + orgnl_clm_num)
    prvdr_id varchar(50),                 -- Provider ID
    srvc_bgn_dt date,                     -- Service begin date
    srvc_end_dt date,                     -- Service end date
    clm_type_cd varchar(10),              -- Claim type code

    -- Severity of this specific error (CMS format)
    severity varchar(10) DEFAULT 'S2',

    -- Additional context as JSON
    context_data jsonb,

    -- Sample ordering (for limiting display)
    sample_order integer,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,

    -- Constraints
    CONSTRAINT errant_records_severity_check CHECK (
        severity IN ('S0', 'S1', 'S2', 'S3')
    )
);

COMMENT ON TABLE dq_execution.errant_records IS
    'Individual records that failed a DQ measure. Limited sample stored for drill-down analysis.';

COMMENT ON COLUMN dq_execution.errant_records.record_key IS
    'Unique identifier for the errant record (composite key or MSIS_IDENT_NUM).';

COMMENT ON COLUMN dq_execution.errant_records.msis_ident_num IS
    'MSIS Identification Number - unique beneficiary identifier within state.';

COMMENT ON COLUMN dq_execution.errant_records.clm_id IS
    'Claim identifier (typically adjdctn_dt + orgnl_clm_num combination).';

COMMENT ON COLUMN dq_execution.errant_records.prvdr_id IS
    'Provider identifier (servicing or billing provider).';

COMMENT ON COLUMN dq_execution.errant_records.clm_type_cd IS
    'Claim type code per T-MSIS specifications.';

COMMENT ON COLUMN dq_execution.errant_records.context_data IS
    'Additional T-MSIS fields as JSONB for flexible drill-down.';

-- Indexes
CREATE INDEX errant_records_measure_result_id_idx ON dq_execution.errant_records(measure_result_id);
CREATE INDEX errant_records_msis_ident_num_idx ON dq_execution.errant_records(msis_ident_num);
CREATE INDEX errant_records_clm_id_idx ON dq_execution.errant_records(clm_id);
CREATE INDEX errant_records_prvdr_id_idx ON dq_execution.errant_records(prvdr_id);
CREATE INDEX errant_records_failed_field_idx ON dq_execution.errant_records(failed_field);
CREATE INDEX errant_records_severity_idx ON dq_execution.errant_records(severity);
CREATE INDEX errant_records_submtg_state_cd_idx ON dq_execution.errant_records(submtg_state_cd);

-- Partial index for sample display
CREATE INDEX errant_records_sample_idx ON dq_execution.errant_records(measure_result_id, sample_order)
    WHERE sample_order IS NOT NULL;
