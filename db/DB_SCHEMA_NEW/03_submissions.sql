-- ============================================================================
-- TorQE Database - Submissions Schema DDL
-- ============================================================================
-- Description: Submission/ticket management, files, and workflows
-- Schema: submissions
-- Tables: file_types, file_segments, tickets, files
-- Version: 2.2
-- Author: pradeep.peddineni@amida.com
-- ============================================================================

-- ============================================================================
-- TABLE: submissions.file_types
-- ============================================================================
-- T-MSIS file types as defined by CMS for Medicaid data submissions

CREATE TABLE submissions.file_types (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- T-MSIS file type code (3-char)
    code varchar(10) NOT NULL UNIQUE,
    name varchar(100) NOT NULL,
    full_name varchar(255),
    description text,

    -- CMS file type group
    -- claim_types: CLT, CIP, COT, CRX (claims files)
    -- reference_types: ELG, PRV, TPL, MCR, FTX (reference files)
    file_group varchar(20),

    is_required boolean DEFAULT false NOT NULL,
    display_order integer DEFAULT 0,
    is_active boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),

    -- Constraints
    CONSTRAINT file_types_file_group_check CHECK (
        file_group IS NULL OR file_group IN ('claims', 'reference')
    )
);

COMMENT ON TABLE submissions.file_types IS
    'T-MSIS file types as defined by CMS: ELG (Eligibility), CLT (Claims LT), CIP (Claims IP), COT (Claims OT), CRX (Claims RX), PRV (Provider), MCR (Managed Care), TPL (Third Party Liability), FTX (Financial Transactions).';

COMMENT ON COLUMN submissions.file_types.code IS
    'CMS 3-character file type code: ELG, CLT, CIP, COT, CRX, PRV, MCR, TPL, FTX.';

COMMENT ON COLUMN submissions.file_types.file_group IS
    'File group: claims (CLT, CIP, COT, CRX) or reference (ELG, PRV, TPL, MCR, FTX).';

-- Indexes
CREATE INDEX file_types_code_idx ON submissions.file_types(code);
CREATE INDEX file_types_file_group_idx ON submissions.file_types(file_group);
CREATE INDEX file_types_is_active_idx ON submissions.file_types(is_active) WHERE is_active = true;

-- ============================================================================
-- TABLE: submissions.file_segments
-- ============================================================================
-- Segments within T-MSIS file types
-- Each file type can have multiple segments that states may submit

CREATE TABLE submissions.file_segments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    file_type_id uuid NOT NULL REFERENCES submissions.file_types(id) ON DELETE CASCADE,

    -- Segment identification
    segment_code varchar(20) NOT NULL,
    segment_name varchar(100) NOT NULL,
    description text,

    -- CMS segment identifier
    cms_segment_id varchar(50),

    -- Segment properties
    is_required boolean DEFAULT false NOT NULL,
    is_header boolean DEFAULT false NOT NULL,

    -- Record type for this segment (maps to T-MSIS record types)
    record_type varchar(50),

    -- Expected fields/columns count
    expected_field_count integer,

    -- Display order
    display_order integer DEFAULT 0,

    is_active boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),

    -- Unique segment code per file type
    CONSTRAINT file_segments_file_type_code_key UNIQUE (file_type_id, segment_code)
);

COMMENT ON TABLE submissions.file_segments IS
    'Segments within T-MSIS file types. Each file type has multiple segments (e.g., ELG has Medicaid, CHIP segments). States select which segments to submit.';

COMMENT ON COLUMN submissions.file_segments.segment_code IS
    'Segment code within the file type (e.g., ELG-MEDICAID, ELG-CHIP, CLT-HEADER, CLT-LINE).';

COMMENT ON COLUMN submissions.file_segments.cms_segment_id IS
    'CMS-defined segment identifier from T-MSIS specifications.';

COMMENT ON COLUMN submissions.file_segments.record_type IS
    'T-MSIS record type code for this segment.';

COMMENT ON COLUMN submissions.file_segments.is_header IS
    'True if this is a header segment (vs detail/line segment).';

-- Indexes
CREATE INDEX file_segments_file_type_id_idx ON submissions.file_segments(file_type_id);
CREATE INDEX file_segments_segment_code_idx ON submissions.file_segments(segment_code);
CREATE INDEX file_segments_is_active_idx ON submissions.file_segments(is_active) WHERE is_active = true;

-- ============================================================================
-- TABLE: submissions.tickets
-- ============================================================================

CREATE TABLE submissions.tickets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    ticket_number varchar(50) NOT NULL UNIQUE,

    -- State and period
    state_code varchar(2) NOT NULL,
    period_year integer NOT NULL,
    period_month integer NOT NULL,
    period_display varchar(50),

    -- Environment: T=Test, P=Production
    environment char(1) NOT NULL DEFAULT 'T',

    -- Submission tracking
    submission_type varchar(20) DEFAULT 'full',
    sequence_number integer DEFAULT 1,
    version varchar(10),

    -- Status
    status varchar(20) NOT NULL DEFAULT 'draft',

    -- File counts
    expected_file_count integer,
    actual_file_count integer DEFAULT 0,
    total_records bigint DEFAULT 0,

    -- Quality metrics (computed after DQ run)
    quality_score numeric(5,2),
    total_measures integer DEFAULT 0,
    passed_measures integer DEFAULT 0,
    flagged_measures integer DEFAULT 0,
    failed_measures integer DEFAULT 0,

    -- Timestamps
    submitted_at timestamptz,
    validation_started_at timestamptz,
    validation_completed_at timestamptz,
    dq_started_at timestamptz,
    dq_completed_at timestamptz,

    -- User references
    submitted_by uuid REFERENCES auth.users(id),

    notes text,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255),

    -- Constraints
    CONSTRAINT tickets_environment_check CHECK (
        environment IN ('T', 'P')
    ),

    CONSTRAINT tickets_status_check CHECK (
        status IN ('draft', 'uploading', 'validating', 'processing', 'completed', 'failed', 'cancelled')
    ),

    CONSTRAINT tickets_submission_type_check CHECK (
        submission_type IN ('full', 'incremental', 'correction')
    )
);

COMMENT ON TABLE submissions.tickets IS
    'T-MSIS submission tickets. Each ticket represents a submission for a state/period.';

COMMENT ON COLUMN submissions.tickets.ticket_number IS
    'Unique submission number (e.g., T-NC-202511-01, P-NC-202511-01).';

COMMENT ON COLUMN submissions.tickets.environment IS
    'T=Test environment, P=Production environment.';

COMMENT ON COLUMN submissions.tickets.quality_score IS
    'Overall DQ score 0-100. Computed from measure results.';

-- Indexes
CREATE INDEX tickets_ticket_number_idx ON submissions.tickets(ticket_number);
CREATE INDEX tickets_state_code_idx ON submissions.tickets(state_code);
CREATE INDEX tickets_period_idx ON submissions.tickets(period_year, period_month);
CREATE INDEX tickets_environment_idx ON submissions.tickets(environment);
CREATE INDEX tickets_status_idx ON submissions.tickets(status);
CREATE INDEX tickets_submitted_at_idx ON submissions.tickets(submitted_at DESC);
CREATE INDEX tickets_submitted_by_idx ON submissions.tickets(submitted_by);

-- Composite indexes
CREATE INDEX tickets_state_period_idx ON submissions.tickets(state_code, period_year, period_month);

-- Partial indexes
CREATE INDEX tickets_active_idx ON submissions.tickets(created_at DESC)
    WHERE status NOT IN ('completed', 'cancelled');

-- ============================================================================
-- TABLE: submissions.files
-- ============================================================================

CREATE TABLE submissions.files (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    ticket_id uuid NOT NULL REFERENCES submissions.tickets(id) ON DELETE CASCADE,
    file_type_id uuid NOT NULL REFERENCES submissions.file_types(id),

    -- File info
    original_filename varchar(255) NOT NULL,
    tmsis_filename varchar(255),

    -- Storage
    blob_uri text NOT NULL,
    blob_container varchar(255),
    blob_path varchar(500),

    file_size bigint NOT NULL,
    checksum_sha256 varchar(64),
    content_type varchar(100),

    -- Processing status
    status varchar(20) DEFAULT 'uploaded' NOT NULL,
    record_count bigint,

    -- Error counts by severity
    errors_critical integer DEFAULT 0,
    errors_high integer DEFAULT 0,
    errors_medium integer DEFAULT 0,
    errors_low integer DEFAULT 0,

    -- Timestamps
    uploaded_at timestamptz DEFAULT now(),
    validation_started_at timestamptz,
    validation_completed_at timestamptz,
    processed_at timestamptz,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255),

    -- Constraints
    CONSTRAINT files_status_check CHECK (
        status IN ('uploaded', 'validating', 'validated', 'processing', 'processed', 'failed')
    )
);

COMMENT ON TABLE submissions.files IS
    'Files uploaded as part of a submission. References Azure Blob storage.';

-- Indexes
CREATE INDEX files_ticket_id_idx ON submissions.files(ticket_id);
CREATE INDEX files_file_type_id_idx ON submissions.files(file_type_id);
CREATE INDEX files_status_idx ON submissions.files(status);
CREATE INDEX files_uploaded_at_idx ON submissions.files(uploaded_at DESC);
