-- ============================================================================
-- TorQE Database Schema Creation
-- ============================================================================
-- Description: Creates all database schemas for TorQE MVP
-- Version: 2.1
-- Author: pradeep.peddineni@amida.com
-- Standards: See docs/SCHEMA_DESIGN_V2.md
-- ============================================================================

-- Drop schemas if they exist (for clean rebuild)
-- WARNING: This will delete all data! Comment out in production.
-- DROP SCHEMA IF EXISTS audit CASCADE;
-- DROP SCHEMA IF EXISTS config CASCADE;
-- DROP SCHEMA IF EXISTS incidents CASCADE;
-- DROP SCHEMA IF EXISTS dq_execution CASCADE;
-- DROP SCHEMA IF EXISTS submissions CASCADE;
-- DROP SCHEMA IF EXISTS auth CASCADE;

-- ============================================================================
-- CREATE SCHEMAS
-- ============================================================================

-- Core authentication entities (minimal - Entra ID handles most auth)
CREATE SCHEMA IF NOT EXISTS auth;
COMMENT ON SCHEMA auth IS 'Core authentication entities: users, roles, permissions. Minimal - MSAL/Entra handles tokens and sessions.';

-- Submission management: tickets, files, workflows
CREATE SCHEMA IF NOT EXISTS submissions;
COMMENT ON SCHEMA submissions IS 'Submission/ticket management, files, and workflows for T-MSIS data submissions.';

-- DQ execution: measures, results, errant records
CREATE SCHEMA IF NOT EXISTS dq_execution;
COMMENT ON SCHEMA dq_execution IS 'DQ measure definitions, execution results, runners, thresholds, and errant records.';

-- Incident tracking: external system integration
CREATE SCHEMA IF NOT EXISTS incidents;
COMMENT ON SCHEMA incidents IS 'Incident tracking with external system integration (Jira, ServiceNow, Azure DevOps).';

-- UI/App configuration: pages, tabs, actions, permissions, notifications
CREATE SCHEMA IF NOT EXISTS config;
COMMENT ON SCHEMA config IS 'UI and application configuration: modules, pages, actions, settings, notifications, change requests.';

-- Audit and logging
CREATE SCHEMA IF NOT EXISTS audit;
COMMENT ON SCHEMA audit IS 'Centralized audit logging for all application actions.';

-- ============================================================================
-- EXTENSIONS
-- ============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enable citext for case-insensitive text (optional)
-- CREATE EXTENSION IF NOT EXISTS "citext";

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- List all schemas created
SELECT
    schema_name,
    obj_description(oid, 'pg_namespace') as description
FROM information_schema.schemata s
JOIN pg_namespace n ON s.schema_name = n.nspname
WHERE schema_name IN ('auth', 'submissions', 'dq_execution', 'incidents', 'config', 'audit')
ORDER BY schema_name;
