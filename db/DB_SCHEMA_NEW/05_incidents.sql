-- ============================================================================
-- TorQE Database - Incidents Schema DDL
-- ============================================================================
-- Description: Incident tracking with external system integration
-- Schema: incidents
-- Tables: incidents, comments, history
-- Version: 2.1
-- Author: pradeep.peddineni@amida.com
-- ============================================================================

-- ============================================================================
-- TABLE: incidents.incidents
-- ============================================================================
-- Tracks incidents/tickets created in external systems (Jira, ServiceNow, Azure DevOps)
-- Pattern: Based on lighthouse/database/ddl/dq_execution_incidents.sql

CREATE TABLE incidents.incidents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Our internal reference
    incident_number varchar(50) NOT NULL UNIQUE,

    -- Link to DQ (what triggered this incident)
    measure_result_id uuid REFERENCES dq_execution.measure_results(id),
    measure_id uuid REFERENCES dq_execution.measures(id),
    ticket_id uuid REFERENCES submissions.tickets(id),

    -- External system reference
    external_system varchar(50) NOT NULL DEFAULT 'manual',
    external_id varchar(255),
    external_url varchar(1000),
    external_project varchar(255),

    -- Incident details
    title varchar(500) NOT NULL,
    description text,
    category varchar(50),

    -- Synced fields (normalized across systems)
    status varchar(50) DEFAULT 'open' NOT NULL,
    status_external varchar(100),
    priority varchar(50),
    priority_external varchar(100),
    severity varchar(20),

    -- Assignment
    assignee varchar(255),
    assignee_email varchar(255),
    assigned_to uuid REFERENCES auth.users(id),
    reporter varchar(255),
    reporter_email varchar(255),
    reporter_id uuid REFERENCES auth.users(id),

    -- Timestamps (synced from external system)
    external_created_at timestamptz,
    external_updated_at timestamptz,
    external_resolved_at timestamptz,
    external_closed_at timestamptz,

    -- Comment summary (denormalized for quick display)
    comment_count integer NOT NULL DEFAULT 0,
    last_comment_at timestamptz,

    -- Resolution
    resolution varchar(100),
    resolution_notes text,

    -- SLA tracking
    due_date date,
    is_sla_breach boolean DEFAULT false NOT NULL,

    -- Sync tracking
    last_synced_at timestamptz,
    sync_status varchar(20) NOT NULL DEFAULT 'pending',
    sync_error text,

    -- Raw external data (for flexibility/debugging)
    external_data jsonb,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255),

    -- Constraints
    CONSTRAINT incidents_external_system_check CHECK (
        external_system IN ('jira', 'servicenow', 'azure_devops', 'manual')
    ),

    CONSTRAINT incidents_status_check CHECK (
        status IN ('open', 'in_progress', 'pending', 'resolved', 'closed', 'cancelled')
    ),

    CONSTRAINT incidents_priority_check CHECK (
        priority IS NULL OR priority IN ('critical', 'high', 'medium', 'low')
    ),

    CONSTRAINT incidents_severity_check CHECK (
        severity IS NULL OR severity IN ('S0', 'S1', 'S2', 'S3')
    ),

    CONSTRAINT incidents_sync_status_check CHECK (
        sync_status IN ('pending', 'syncing', 'synced', 'error')
    )
);

COMMENT ON TABLE incidents.incidents IS
    'Tracks incidents/tickets created in external systems (Jira, ServiceNow, Azure DevOps) when DQ rules fail. Stores synced status, assignee, timestamps.';

COMMENT ON COLUMN incidents.incidents.incident_number IS
    'Our internal incident number (e.g., INC-2026-0001).';

COMMENT ON COLUMN incidents.incidents.external_system IS
    'External ticketing system: jira, servicenow, azure_devops, manual.';

COMMENT ON COLUMN incidents.incidents.external_id IS
    'Ticket ID in external system. Jira: PROJ-123, ServiceNow: INC0010001, ADO: 12345.';

COMMENT ON COLUMN incidents.incidents.status IS
    'Normalized status: open, in_progress, pending, resolved, closed, cancelled.';

COMMENT ON COLUMN incidents.incidents.status_external IS
    'Original status value from external system (e.g., "In Progress", "Awaiting Customer").';

COMMENT ON COLUMN incidents.incidents.sync_status IS
    'Sync status: pending (needs sync), syncing (in progress), synced (up to date), error (sync failed).';

COMMENT ON COLUMN incidents.incidents.external_data IS
    'Full raw JSON response from external API. Stored for debugging and accessing fields not explicitly mapped.';

-- Indexes
CREATE INDEX incidents_incident_number_idx ON incidents.incidents(incident_number);
CREATE INDEX incidents_measure_result_id_idx ON incidents.incidents(measure_result_id);
CREATE INDEX incidents_measure_id_idx ON incidents.incidents(measure_id);
CREATE INDEX incidents_ticket_id_idx ON incidents.incidents(ticket_id);
CREATE INDEX incidents_external_system_idx ON incidents.incidents(external_system);
CREATE INDEX incidents_external_id_idx ON incidents.incidents(external_id);
CREATE INDEX incidents_status_idx ON incidents.incidents(status);
CREATE INDEX incidents_priority_idx ON incidents.incidents(priority);
CREATE INDEX incidents_severity_idx ON incidents.incidents(severity);
CREATE INDEX incidents_assigned_to_idx ON incidents.incidents(assigned_to);
CREATE INDEX incidents_sync_status_idx ON incidents.incidents(sync_status);
CREATE INDEX incidents_created_at_idx ON incidents.incidents(created_at DESC);

-- Composite indexes
CREATE INDEX incidents_system_external_id_idx ON incidents.incidents(external_system, external_id);
CREATE INDEX incidents_status_severity_idx ON incidents.incidents(status, severity);

-- Partial indexes
CREATE INDEX incidents_open_idx ON incidents.incidents(created_at DESC)
    WHERE status IN ('open', 'in_progress', 'pending');

CREATE INDEX incidents_needs_sync_idx ON incidents.incidents(last_synced_at)
    WHERE sync_status IN ('pending', 'error');

-- ============================================================================
-- TABLE: incidents.comments
-- ============================================================================

CREATE TABLE incidents.comments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    incident_id uuid NOT NULL REFERENCES incidents.incidents(id) ON DELETE CASCADE,

    -- Author
    author_id uuid REFERENCES auth.users(id),
    author_name varchar(255),
    author_email varchar(255),

    content text NOT NULL,

    -- Internal comments not synced to external system
    is_internal boolean DEFAULT false NOT NULL,

    -- External sync tracking
    external_id varchar(255),
    external_created_at timestamptz,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255)
);

COMMENT ON TABLE incidents.comments IS
    'Comments on incidents. Can be internal (not synced) or external (synced to Jira/ServiceNow).';

-- Indexes
CREATE INDEX incident_comments_incident_id_idx ON incidents.comments(incident_id);
CREATE INDEX incident_comments_author_id_idx ON incidents.comments(author_id);
CREATE INDEX incident_comments_created_at_idx ON incidents.comments(created_at DESC);

-- ============================================================================
-- TABLE: incidents.history
-- ============================================================================

CREATE TABLE incidents.history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    incident_id uuid NOT NULL REFERENCES incidents.incidents(id) ON DELETE CASCADE,

    -- Actor
    actor_id uuid REFERENCES auth.users(id),
    actor_name varchar(255),

    -- Change details
    action varchar(50) NOT NULL,
    field_name varchar(100),
    old_value text,
    new_value text,

    -- Source of change
    source varchar(20) DEFAULT 'app',

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,

    -- Constraints
    CONSTRAINT incident_history_action_check CHECK (
        action IN ('created', 'updated', 'status_changed', 'assigned', 'commented', 'resolved', 'closed', 'synced')
    ),

    CONSTRAINT incident_history_source_check CHECK (
        source IN ('app', 'sync', 'external')
    )
);

COMMENT ON TABLE incidents.history IS
    'Audit trail of all changes to an incident.';

-- Indexes
CREATE INDEX incident_history_incident_id_idx ON incidents.history(incident_id);
CREATE INDEX incident_history_created_at_idx ON incidents.history(created_at DESC);
CREATE INDEX incident_history_action_idx ON incidents.history(action);
