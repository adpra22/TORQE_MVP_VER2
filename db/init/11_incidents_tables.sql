-- =====================================================
-- TORCH: T-MSIS Outcome Review & Compliance Hub
-- 11 - Incidents & External Integration Tables
-- =====================================================

SET search_path TO core, config, public;

-- -----------------------------------------------------
-- DROP EXISTING TABLES (reverse dependency order)
-- -----------------------------------------------------

DROP TABLE IF EXISTS core.incident_comments CASCADE;
DROP TABLE IF EXISTS core.incident_history CASCADE;
DROP TABLE IF EXISTS core.incident_attachments CASCADE;
DROP TABLE IF EXISTS core.incidents CASCADE;
DROP TABLE IF EXISTS config.integration_settings CASCADE;

-- -----------------------------------------------------
-- INTEGRATION SETTINGS
-- Store Jira/ServiceNow connection configs
-- -----------------------------------------------------

CREATE TABLE config.integration_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_type VARCHAR(50) NOT NULL,  -- 'jira', 'servicenow', 'azure_devops'
    display_name VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT false,

    -- Connection settings (encrypted in practice)
    base_url VARCHAR(500),
    api_version VARCHAR(20),

    -- Auth settings
    auth_type VARCHAR(50),  -- 'basic', 'oauth', 'api_key', 'service_account'
    auth_config JSONB,  -- Encrypted credentials

    -- Mapping settings
    project_key VARCHAR(100),  -- Jira project key or ServiceNow assignment group
    issue_type VARCHAR(100),   -- Jira issue type or ServiceNow category
    field_mappings JSONB,      -- Map TorQE fields to external fields

    -- Sync settings
    sync_enabled BOOLEAN DEFAULT false,
    sync_frequency_minutes INT DEFAULT 15,
    last_sync_at TIMESTAMPTZ,
    last_sync_status VARCHAR(50),
    last_sync_error TEXT,

    -- Metadata
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(integration_type)
);

COMMENT ON TABLE config.integration_settings IS 'External ticketing system integration configurations';

-- -----------------------------------------------------
-- INCIDENTS
-- Track DQ issues linked to measures/submissions
-- -----------------------------------------------------

CREATE TABLE core.incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_number VARCHAR(50) NOT NULL UNIQUE,  -- INC-2024-0001 format

    -- External system link
    external_id VARCHAR(255),           -- Jira ticket ID or ServiceNow sys_id
    external_key VARCHAR(100),          -- JIRA-123 or INC0012345
    external_url TEXT,                  -- Direct link to external ticket
    integration_id UUID REFERENCES config.integration_settings(id),

    -- Link to TorQE entities
    ticket_id UUID REFERENCES core.tickets(id),
    measure_result_id UUID REFERENCES core.dq_measure_results(id),
    rule_id UUID REFERENCES core.dq_rules(id),
    file_id UUID REFERENCES core.files(id),

    -- Incident details
    title VARCHAR(500) NOT NULL,
    description TEXT,
    category VARCHAR(100),              -- 'data_quality', 'system_error', 'etl_issue', 'source_system'
    subcategory VARCHAR(100),

    -- Classification
    severity VARCHAR(20) NOT NULL DEFAULT 'Medium',  -- Critical, High, Medium, Low
    priority VARCHAR(20) DEFAULT 'normal',           -- urgent, high, normal, low
    impact VARCHAR(20),                              -- high, medium, low

    -- Assignment
    assigned_to UUID REFERENCES core.users(id),
    assigned_group VARCHAR(255),
    reporter_id UUID REFERENCES core.users(id),

    -- Status workflow
    status VARCHAR(50) NOT NULL DEFAULT 'open',  -- open, in_progress, pending, resolved, closed, cancelled
    resolution VARCHAR(100),                      -- fixed, wont_fix, duplicate, invalid, workaround
    resolution_notes TEXT,

    -- Dates
    due_date TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,
    first_response_at TIMESTAMPTZ,

    -- SLA tracking
    sla_breach BOOLEAN DEFAULT false,
    sla_breach_at TIMESTAMPTZ,

    -- Metrics
    time_to_first_response_minutes INT,
    time_to_resolution_minutes INT,
    reopen_count INT DEFAULT 0,

    -- Measure context
    measure_id VARCHAR(50),             -- e.g., ELG001
    file_type VARCHAR(20),              -- e.g., ELG, CLM
    oba_category VARCHAR(255),
    measure_value DECIMAL(10,4),
    threshold_min DECIMAL(5,2),
    threshold_max DECIMAL(5,2),
    errant_record_count BIGINT,

    -- Tags and metadata
    tags TEXT[],
    custom_fields JSONB,

    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_incidents_number ON core.incidents(incident_number);
CREATE INDEX idx_incidents_status ON core.incidents(status);
CREATE INDEX idx_incidents_severity ON core.incidents(severity);
CREATE INDEX idx_incidents_assigned ON core.incidents(assigned_to);
CREATE INDEX idx_incidents_ticket ON core.incidents(ticket_id);
CREATE INDEX idx_incidents_measure_result ON core.incidents(measure_result_id);
CREATE INDEX idx_incidents_external ON core.incidents(external_id);
CREATE INDEX idx_incidents_created ON core.incidents(created_at DESC);
CREATE INDEX idx_incidents_due_date ON core.incidents(due_date);
CREATE INDEX idx_incidents_file_type ON core.incidents(file_type);
CREATE INDEX idx_incidents_category ON core.incidents(category);

COMMENT ON TABLE core.incidents IS 'DQ incidents linked to measures and external ticketing systems';

-- -----------------------------------------------------
-- INCIDENT HISTORY
-- Track all changes to incidents
-- -----------------------------------------------------

CREATE TABLE core.incident_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL REFERENCES core.incidents(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL,  -- created, updated, assigned, status_changed, commented, resolved, closed, reopened
    action_by UUID REFERENCES core.users(id),

    -- Change details
    field_name VARCHAR(100),
    old_value TEXT,
    new_value TEXT,

    -- For external sync
    synced_from_external BOOLEAN DEFAULT false,
    external_change_id VARCHAR(255),

    notes TEXT,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_incident_history_incident ON core.incident_history(incident_id);
CREATE INDEX idx_incident_history_created ON core.incident_history(created_at DESC);

COMMENT ON TABLE core.incident_history IS 'Audit trail for incident changes';

-- -----------------------------------------------------
-- INCIDENT COMMENTS
-- Discussion thread on incidents
-- -----------------------------------------------------

CREATE TABLE core.incident_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL REFERENCES core.incidents(id) ON DELETE CASCADE,

    -- Comment content
    content TEXT NOT NULL,
    content_html TEXT,
    is_internal BOOLEAN DEFAULT false,  -- Internal notes vs public comments

    -- Author
    author_id UUID REFERENCES core.users(id),
    author_name VARCHAR(255),           -- For external sync where user doesn't exist
    author_email VARCHAR(255),

    -- External sync
    external_id VARCHAR(255),
    synced_from_external BOOLEAN DEFAULT false,

    -- Edit tracking
    is_edited BOOLEAN DEFAULT false,
    edited_at TIMESTAMPTZ,
    edited_by UUID REFERENCES core.users(id),

    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_incident_comments_incident ON core.incident_comments(incident_id);
CREATE INDEX idx_incident_comments_created ON core.incident_comments(created_at);

COMMENT ON TABLE core.incident_comments IS 'Comments and discussion on incidents';

-- -----------------------------------------------------
-- INCIDENT ATTACHMENTS
-- Files attached to incidents
-- -----------------------------------------------------

CREATE TABLE core.incident_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id UUID NOT NULL REFERENCES core.incidents(id) ON DELETE CASCADE,
    comment_id UUID REFERENCES core.incident_comments(id) ON DELETE CASCADE,

    filename VARCHAR(500) NOT NULL,
    file_size BIGINT,
    content_type VARCHAR(100),
    storage_path TEXT,

    uploaded_by UUID REFERENCES core.users(id),
    external_id VARCHAR(255),

    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_incident_attachments_incident ON core.incident_attachments(incident_id);

-- -----------------------------------------------------
-- HELPER FUNCTIONS
-- -----------------------------------------------------

-- Generate next incident number
CREATE OR REPLACE FUNCTION core.generate_incident_number()
RETURNS VARCHAR AS $$
DECLARE
    v_year VARCHAR(4);
    v_seq INT;
    v_number VARCHAR(50);
BEGIN
    v_year := TO_CHAR(NOW(), 'YYYY');

    SELECT COALESCE(MAX(
        CAST(SUBSTRING(incident_number FROM 'INC-' || v_year || '-(\d+)') AS INT)
    ), 0) + 1
    INTO v_seq
    FROM core.incidents
    WHERE incident_number LIKE 'INC-' || v_year || '-%';

    v_number := 'INC-' || v_year || '-' || LPAD(v_seq::TEXT, 4, '0');
    RETURN v_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate incident number
CREATE OR REPLACE FUNCTION core.set_incident_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.incident_number IS NULL OR NEW.incident_number = '' THEN
        NEW.incident_number := core.generate_incident_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_incidents_set_number
    BEFORE INSERT ON core.incidents
    FOR EACH ROW EXECUTE FUNCTION core.set_incident_number();

-- Trigger to track incident history on update
CREATE OR REPLACE FUNCTION core.track_incident_changes()
RETURNS TRIGGER AS $$
BEGIN
    -- Track status changes
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO core.incident_history (incident_id, action, field_name, old_value, new_value, created_by)
        VALUES (NEW.id, 'status_changed', 'status', OLD.status, NEW.status, NEW.updated_by);
    END IF;

    -- Track assignment changes
    IF OLD.assigned_to IS DISTINCT FROM NEW.assigned_to THEN
        INSERT INTO core.incident_history (incident_id, action, field_name, old_value, new_value, created_by)
        VALUES (NEW.id, 'assigned', 'assigned_to', OLD.assigned_to::TEXT, NEW.assigned_to::TEXT, NEW.updated_by);
    END IF;

    -- Track severity changes
    IF OLD.severity IS DISTINCT FROM NEW.severity THEN
        INSERT INTO core.incident_history (incident_id, action, field_name, old_value, new_value, created_by)
        VALUES (NEW.id, 'updated', 'severity', OLD.severity, NEW.severity, NEW.updated_by);
    END IF;

    -- Track resolution
    IF OLD.resolved_at IS NULL AND NEW.resolved_at IS NOT NULL THEN
        NEW.time_to_resolution_minutes := EXTRACT(EPOCH FROM (NEW.resolved_at - NEW.created_at)) / 60;
        INSERT INTO core.incident_history (incident_id, action, field_name, new_value, created_by)
        VALUES (NEW.id, 'resolved', 'resolution', NEW.resolution, NEW.updated_by);
    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_incidents_track_changes
    BEFORE UPDATE ON core.incidents
    FOR EACH ROW EXECUTE FUNCTION core.track_incident_changes();

-- Update timestamp trigger for comments
CREATE TRIGGER tr_incident_comments_timestamp
    BEFORE UPDATE ON core.incident_comments
    FOR EACH ROW EXECUTE FUNCTION config.update_timestamp();

-- Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA core TO torch_admin;
GRANT ALL ON ALL TABLES IN SCHEMA config TO torch_admin;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA core TO torch_admin;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA core TO torch_admin;
