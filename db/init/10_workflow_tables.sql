-- =====================================================
-- TORCH: T-MSIS Outcome Review & Compliance Hub
-- 10 - Workflow & Change Request Tables
-- =====================================================

SET search_path TO config, core, public;

-- -----------------------------------------------------
-- DROP EXISTING TABLES (reverse dependency order)
-- -----------------------------------------------------

DROP TABLE IF EXISTS config.config_versions CASCADE;
DROP TABLE IF EXISTS config.change_request_history CASCADE;
DROP TABLE IF EXISTS config.change_requests CASCADE;
DROP TABLE IF EXISTS config.config_owners CASCADE;

-- -----------------------------------------------------
-- CONFIGURATION OWNERS
-- Defines who approves changes for each config section
-- -----------------------------------------------------

CREATE TABLE config.config_owners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_section VARCHAR(100) NOT NULL,  -- 'measures', 'state_config', 'notifications', 'users'
    owner_user_id UUID NOT NULL REFERENCES core.users(id) ON DELETE CASCADE,
    is_primary BOOLEAN DEFAULT false,
    can_delegate BOOLEAN DEFAULT false,
    notification_email VARCHAR(255),
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(config_section, owner_user_id)
);

CREATE INDEX idx_config_owners_section ON config.config_owners(config_section);
CREATE INDEX idx_config_owners_user ON config.config_owners(owner_user_id);
CREATE INDEX idx_config_owners_primary ON config.config_owners(config_section, is_primary) WHERE is_primary = true;

COMMENT ON TABLE config.config_owners IS 'Defines who can approve configuration changes for each section';
COMMENT ON COLUMN config.config_owners.config_section IS 'Section identifier: measures, state_config, notifications, users';
COMMENT ON COLUMN config.config_owners.is_primary IS 'Primary owner receives notifications first and has final approval authority';
COMMENT ON COLUMN config.config_owners.can_delegate IS 'Whether this owner can delegate approval to others';

-- -----------------------------------------------------
-- CHANGE REQUESTS
-- Tracks proposed configuration changes awaiting approval
-- -----------------------------------------------------

CREATE TABLE config.change_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- What's being changed
    config_section VARCHAR(100) NOT NULL,
    config_key VARCHAR(255),  -- e.g., 'measure.ELG001.threshold' or 'state.NC.deadline'

    -- The change
    current_value JSONB,
    proposed_value JSONB NOT NULL,
    change_summary TEXT NOT NULL,  -- Human-readable description
    justification TEXT,  -- Why the change is needed

    -- Requester
    requested_by UUID NOT NULL REFERENCES core.users(id),
    requested_at TIMESTAMPTZ DEFAULT NOW(),

    -- Status: pending, approved, rejected, cancelled, applied
    status VARCHAR(50) DEFAULT 'pending',

    -- Approval
    reviewed_by UUID REFERENCES core.users(id),
    reviewed_at TIMESTAMPTZ,
    review_notes TEXT,

    -- Applied (after approval, when change is actually applied)
    applied_at TIMESTAMPTZ,
    applied_by UUID REFERENCES core.users(id),

    -- Metadata
    expires_at TIMESTAMPTZ,  -- Auto-expire if not reviewed
    priority VARCHAR(20) DEFAULT 'normal',  -- 'low', 'normal', 'high', 'urgent'

    -- Notification tracking
    owner_notified_at TIMESTAMPTZ,
    requester_notified_at TIMESTAMPTZ,

    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_change_requests_status ON config.change_requests(status);
CREATE INDEX idx_change_requests_section ON config.change_requests(config_section);
CREATE INDEX idx_change_requests_requester ON config.change_requests(requested_by);
CREATE INDEX idx_change_requests_reviewer ON config.change_requests(reviewed_by);
CREATE INDEX idx_change_requests_pending ON config.change_requests(status, config_section) WHERE status = 'pending';
CREATE INDEX idx_change_requests_created ON config.change_requests(created_at DESC);

COMMENT ON TABLE config.change_requests IS 'Tracks all configuration change requests and their approval status';
COMMENT ON COLUMN config.change_requests.config_key IS 'Specific config item being changed, e.g., measure.ELG001.threshold';
COMMENT ON COLUMN config.change_requests.status IS 'pending, approved, rejected, cancelled, applied';
COMMENT ON COLUMN config.change_requests.priority IS 'Request priority: low, normal, high, urgent';

-- -----------------------------------------------------
-- CHANGE REQUEST HISTORY
-- Audit trail for all actions on change requests
-- -----------------------------------------------------

CREATE TABLE config.change_request_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    change_request_id UUID NOT NULL REFERENCES config.change_requests(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL,  -- 'created', 'updated', 'approved', 'rejected', 'cancelled', 'applied'
    action_by UUID REFERENCES core.users(id),
    old_status VARCHAR(50),
    new_status VARCHAR(50),
    notes TEXT,
    metadata JSONB,  -- Additional context for the action
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_change_request_history_request ON config.change_request_history(change_request_id);
CREATE INDEX idx_change_request_history_action ON config.change_request_history(action);
CREATE INDEX idx_change_request_history_created ON config.change_request_history(created_at DESC);

COMMENT ON TABLE config.change_request_history IS 'Audit trail of all actions taken on change requests';
COMMENT ON COLUMN config.change_request_history.action IS 'Action type: created, updated, approved, rejected, cancelled, applied';

-- -----------------------------------------------------
-- CONFIG VERSIONS
-- Tracks all applied configuration values over time
-- -----------------------------------------------------

CREATE TABLE config.config_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_section VARCHAR(100) NOT NULL,
    config_key VARCHAR(255) NOT NULL,
    value JSONB NOT NULL,
    version_number INTEGER NOT NULL,
    change_request_id UUID REFERENCES config.change_requests(id),
    notes TEXT,
    is_current BOOLEAN DEFAULT true,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(config_section, config_key, version_number)
);

CREATE INDEX idx_config_versions_key ON config.config_versions(config_section, config_key);
CREATE INDEX idx_config_versions_current ON config.config_versions(config_section, config_key, is_current) WHERE is_current = true;
CREATE INDEX idx_config_versions_request ON config.config_versions(change_request_id);
CREATE INDEX idx_config_versions_created ON config.config_versions(created_at DESC);

COMMENT ON TABLE config.config_versions IS 'Version history of all applied configuration changes';
COMMENT ON COLUMN config.config_versions.is_current IS 'Indicates if this is the currently active version';

-- -----------------------------------------------------
-- HELPER FUNCTIONS
-- -----------------------------------------------------

-- Function to get the next version number for a config key
CREATE OR REPLACE FUNCTION config.get_next_version(
    p_section VARCHAR,
    p_key VARCHAR
) RETURNS INTEGER AS $$
DECLARE
    v_max INTEGER;
BEGIN
    SELECT COALESCE(MAX(version_number), 0) + 1
    INTO v_max
    FROM config.config_versions
    WHERE config_section = p_section AND config_key = p_key;

    RETURN v_max;
END;
$$ LANGUAGE plpgsql;

-- Function to get current config value
CREATE OR REPLACE FUNCTION config.get_current_value(
    p_section VARCHAR,
    p_key VARCHAR
) RETURNS JSONB AS $$
DECLARE
    v_value JSONB;
BEGIN
    SELECT value
    INTO v_value
    FROM config.config_versions
    WHERE config_section = p_section
      AND config_key = p_key
      AND is_current = true
    ORDER BY version_number DESC
    LIMIT 1;

    RETURN v_value;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update timestamps
CREATE OR REPLACE FUNCTION config.update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_change_requests_timestamp
    BEFORE UPDATE ON config.change_requests
    FOR EACH ROW EXECUTE FUNCTION config.update_timestamp();

CREATE TRIGGER tr_config_owners_timestamp
    BEFORE UPDATE ON config.config_owners
    FOR EACH ROW EXECUTE FUNCTION config.update_timestamp();

-- -----------------------------------------------------
-- SEED DATA - Default config owners (admin user)
-- -----------------------------------------------------

-- Insert default owners (will be updated with real users)
-- Using a CTE to get admin user ID
DO $$
DECLARE
    v_admin_id UUID;
BEGIN
    -- Get admin user ID
    SELECT id INTO v_admin_id
    FROM core.users
    WHERE email = 'admin@amida.com'
    LIMIT 1;

    IF v_admin_id IS NOT NULL THEN
        -- Insert default owners for each section
        INSERT INTO config.config_owners (config_section, owner_user_id, is_primary, can_delegate, created_by, updated_by)
        VALUES
            ('measures', v_admin_id, true, true, 'system', 'system'),
            ('state_config', v_admin_id, true, true, 'system', 'system'),
            ('notifications', v_admin_id, true, true, 'system', 'system'),
            ('users', v_admin_id, true, true, 'system', 'system')
        ON CONFLICT (config_section, owner_user_id) DO NOTHING;
    END IF;
END $$;

-- Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA config TO torch_admin;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA config TO torch_admin;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA config TO torch_admin;
