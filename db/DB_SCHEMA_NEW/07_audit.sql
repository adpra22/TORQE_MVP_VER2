-- ============================================================================
-- TorQE Database - Audit Schema DDL
-- ============================================================================
-- Description: Centralized audit logging
-- Schema: audit
-- Tables: logs
-- Version: 2.1
-- Author: pradeep.peddineni@amida.com
-- ============================================================================

-- ============================================================================
-- TABLE: audit.logs
-- ============================================================================
-- Centralized audit log for all application actions
-- Consolidates what was previously 11 separate audit tables

CREATE TABLE audit.logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Actor
    user_id uuid,
    user_email varchar(255),

    -- Action details
    action varchar(100) NOT NULL,
    entity_type varchar(50),
    entity_id uuid,

    -- Change details
    old_values jsonb,
    new_values jsonb,

    -- Request context
    ip_address inet,
    user_agent text,
    request_id varchar(100),

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL
);

COMMENT ON TABLE audit.logs IS
    'Centralized audit log for all application actions. Consolidates login, API, file access, security, and notification audit logs.';

COMMENT ON COLUMN audit.logs.action IS
    'Action performed: login, logout, create, update, delete, view, export, download, etc.';

COMMENT ON COLUMN audit.logs.entity_type IS
    'Type of entity affected: user, submission, file, incident, measure, etc.';

COMMENT ON COLUMN audit.logs.entity_id IS
    'UUID of the affected entity.';

COMMENT ON COLUMN audit.logs.old_values IS
    'JSONB snapshot of entity state before change (for updates/deletes).';

COMMENT ON COLUMN audit.logs.new_values IS
    'JSONB snapshot of entity state after change (for creates/updates).';

COMMENT ON COLUMN audit.logs.request_id IS
    'Correlation ID for tracking requests across services.';

-- Indexes
CREATE INDEX audit_logs_user_id_idx ON audit.logs(user_id);
CREATE INDEX audit_logs_action_idx ON audit.logs(action);
CREATE INDEX audit_logs_entity_idx ON audit.logs(entity_type, entity_id);
CREATE INDEX audit_logs_created_at_idx ON audit.logs(created_at DESC);

-- Composite indexes for common queries
CREATE INDEX audit_logs_user_action_idx ON audit.logs(user_id, action);
CREATE INDEX audit_logs_entity_time_idx ON audit.logs(entity_type, entity_id, created_at DESC);

-- Partial indexes for specific audit types
CREATE INDEX audit_logs_login_idx ON audit.logs(user_email, created_at DESC)
    WHERE action IN ('login', 'logout', 'login_failed');

CREATE INDEX audit_logs_security_idx ON audit.logs(created_at DESC)
    WHERE action IN ('permission_denied', 'invalid_token', 'session_expired', 'rate_limited');

-- ============================================================================
-- PARTITIONING (Optional - for high-volume deployments)
-- ============================================================================
-- Uncomment below to enable monthly partitioning for better performance
-- on large audit tables. Requires PostgreSQL 10+.
--
-- Note: If you enable partitioning, you'll need to:
-- 1. Create the partitioned table instead of the regular table above
-- 2. Create partitions for each month
-- 3. Set up a job to create future partitions
--
-- CREATE TABLE audit.logs (
--     id uuid DEFAULT gen_random_uuid(),
--     user_id uuid,
--     user_email varchar(255),
--     action varchar(100) NOT NULL,
--     entity_type varchar(50),
--     entity_id uuid,
--     old_values jsonb,
--     new_values jsonb,
--     ip_address inet,
--     user_agent text,
--     request_id varchar(100),
--     created_at timestamptz DEFAULT now() NOT NULL,
--     PRIMARY KEY (id, created_at)
-- ) PARTITION BY RANGE (created_at);
--
-- -- Create partitions for 2026
-- CREATE TABLE audit.logs_2026_01 PARTITION OF audit.logs
--     FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
-- CREATE TABLE audit.logs_2026_02 PARTITION OF audit.logs
--     FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');
-- -- ... etc for each month

-- ============================================================================
-- RETENTION POLICY (Optional)
-- ============================================================================
-- Function to delete old audit logs (e.g., > 2 years)
-- Schedule this via pg_cron or external scheduler

-- CREATE OR REPLACE FUNCTION audit.cleanup_old_logs(retention_days integer DEFAULT 730)
-- RETURNS integer AS $$
-- DECLARE
--     deleted_count integer;
-- BEGIN
--     DELETE FROM audit.logs
--     WHERE created_at < now() - (retention_days || ' days')::interval;
--     GET DIAGNOSTICS deleted_count = ROW_COUNT;
--     RETURN deleted_count;
-- END;
-- $$ LANGUAGE plpgsql;
--
-- COMMENT ON FUNCTION audit.cleanup_old_logs IS
--     'Deletes audit logs older than specified retention period (default 2 years).';
