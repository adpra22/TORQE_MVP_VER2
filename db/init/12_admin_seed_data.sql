-- =====================================================
-- TORCH: T-MSIS Outcome Review & Compliance Hub
-- 12 - Admin Tabs Seed Data
-- Complete data to support all admin functionality
-- =====================================================

SET search_path TO core, config, audit, public;

-- =====================================================
-- 1. PERMISSIONS (for RBAC)
-- =====================================================

INSERT INTO core.permissions (id, code, name, description, category, created_by, updated_by) VALUES
-- Dashboard permissions
('p0000000-0000-0000-0000-000000000001', 'dashboard.view', 'View Dashboard', 'Access to main dashboard', 'dashboard', 'system', 'system'),
('p0000000-0000-0000-0000-000000000002', 'dashboard.export', 'Export Dashboard Data', 'Export dashboard metrics and reports', 'dashboard', 'system', 'system'),

-- Submission permissions
('p0000000-0000-0000-0000-000000000010', 'submissions.view', 'View Submissions', 'View submission list and details', 'submissions', 'system', 'system'),
('p0000000-0000-0000-0000-000000000011', 'submissions.create', 'Create Submissions', 'Create new submissions', 'submissions', 'system', 'system'),
('p0000000-0000-0000-0000-000000000012', 'submissions.edit', 'Edit Submissions', 'Edit existing submissions', 'submissions', 'system', 'system'),
('p0000000-0000-0000-0000-000000000013', 'submissions.delete', 'Delete Submissions', 'Delete submissions', 'submissions', 'system', 'system'),
('p0000000-0000-0000-0000-000000000014', 'submissions.submit', 'Submit for Processing', 'Submit files for validation and DQ', 'submissions', 'system', 'system'),
('p0000000-0000-0000-0000-000000000015', 'submissions.export', 'Export Submissions', 'Export submission reports', 'submissions', 'system', 'system'),

-- Analytics permissions
('p0000000-0000-0000-0000-000000000020', 'analytics.view', 'View Analytics', 'Access analytics dashboards', 'analytics', 'system', 'system'),
('p0000000-0000-0000-0000-000000000021', 'analytics.export', 'Export Analytics', 'Export analytics reports', 'analytics', 'system', 'system'),

-- Admin - Rules permissions
('p0000000-0000-0000-0000-000000000030', 'rules.view', 'View DQ Rules', 'View data quality rules', 'rules', 'system', 'system'),
('p0000000-0000-0000-0000-000000000031', 'rules.create', 'Create DQ Rules', 'Create new data quality rules', 'rules', 'system', 'system'),
('p0000000-0000-0000-0000-000000000032', 'rules.edit', 'Edit DQ Rules', 'Edit existing data quality rules', 'rules', 'system', 'system'),
('p0000000-0000-0000-0000-000000000033', 'rules.delete', 'Delete DQ Rules', 'Delete data quality rules', 'rules', 'system', 'system'),
('p0000000-0000-0000-0000-000000000034', 'rules.toggle', 'Toggle Rule Status', 'Enable/disable rules', 'rules', 'system', 'system'),

-- Admin - Thresholds permissions
('p0000000-0000-0000-0000-000000000040', 'thresholds.view', 'View Thresholds', 'View threshold configurations', 'thresholds', 'system', 'system'),
('p0000000-0000-0000-0000-000000000041', 'thresholds.edit', 'Edit Thresholds', 'Modify threshold values', 'thresholds', 'system', 'system'),

-- Admin - Users permissions
('p0000000-0000-0000-0000-000000000050', 'users.view', 'View Users', 'View user accounts', 'users', 'system', 'system'),
('p0000000-0000-0000-0000-000000000051', 'users.create', 'Create Users', 'Create new user accounts', 'users', 'system', 'system'),
('p0000000-0000-0000-0000-000000000052', 'users.edit', 'Edit Users', 'Edit user accounts', 'users', 'system', 'system'),
('p0000000-0000-0000-0000-000000000053', 'users.delete', 'Delete Users', 'Delete user accounts', 'users', 'system', 'system'),
('p0000000-0000-0000-0000-000000000054', 'users.manage_roles', 'Manage User Roles', 'Assign roles to users', 'users', 'system', 'system'),

-- Admin - Audit permissions
('p0000000-0000-0000-0000-000000000060', 'audit.view', 'View Audit Log', 'View audit log entries', 'audit', 'system', 'system'),
('p0000000-0000-0000-0000-000000000061', 'audit.export', 'Export Audit Log', 'Export audit log data', 'audit', 'system', 'system'),

-- Admin - Notifications permissions
('p0000000-0000-0000-0000-000000000070', 'notifications.view', 'View Notifications', 'View notification settings', 'notifications', 'system', 'system'),
('p0000000-0000-0000-0000-000000000071', 'notifications.edit', 'Edit Notifications', 'Configure notification settings', 'notifications', 'system', 'system'),

-- Admin - Identity Providers permissions
('p0000000-0000-0000-0000-000000000080', 'idp.view', 'View Identity Providers', 'View identity provider configs', 'identity', 'system', 'system'),
('p0000000-0000-0000-0000-000000000081', 'idp.create', 'Create Identity Provider', 'Add new identity providers', 'identity', 'system', 'system'),
('p0000000-0000-0000-0000-000000000082', 'idp.edit', 'Edit Identity Provider', 'Edit identity provider configs', 'identity', 'system', 'system'),
('p0000000-0000-0000-0000-000000000083', 'idp.delete', 'Delete Identity Provider', 'Remove identity providers', 'identity', 'system', 'system'),
('p0000000-0000-0000-0000-000000000084', 'idp.sync', 'Sync Identity Provider', 'Trigger manual sync', 'identity', 'system', 'system'),

-- Admin - Integrations permissions
('p0000000-0000-0000-0000-000000000090', 'integrations.view', 'View Integrations', 'View external integrations', 'integrations', 'system', 'system'),
('p0000000-0000-0000-0000-000000000091', 'integrations.create', 'Create Integration', 'Add new integrations', 'integrations', 'system', 'system'),
('p0000000-0000-0000-0000-000000000092', 'integrations.edit', 'Edit Integration', 'Edit integration configs', 'integrations', 'system', 'system'),
('p0000000-0000-0000-0000-000000000093', 'integrations.delete', 'Delete Integration', 'Remove integrations', 'integrations', 'system', 'system'),
('p0000000-0000-0000-0000-000000000094', 'integrations.test', 'Test Integration', 'Test integration connectivity', 'integrations', 'system', 'system'),

-- Admin - System Settings permissions
('p0000000-0000-0000-0000-000000000100', 'settings.view', 'View System Settings', 'View system configuration', 'settings', 'system', 'system'),
('p0000000-0000-0000-0000-000000000101', 'settings.edit', 'Edit System Settings', 'Modify system configuration', 'settings', 'system', 'system'),

-- Incidents permissions
('p0000000-0000-0000-0000-000000000110', 'incidents.view', 'View Incidents', 'View incident tickets', 'incidents', 'system', 'system'),
('p0000000-0000-0000-0000-000000000111', 'incidents.create', 'Create Incidents', 'Create new incidents', 'incidents', 'system', 'system'),
('p0000000-0000-0000-0000-000000000112', 'incidents.edit', 'Edit Incidents', 'Edit incident details', 'incidents', 'system', 'system'),
('p0000000-0000-0000-0000-000000000113', 'incidents.assign', 'Assign Incidents', 'Assign incidents to users', 'incidents', 'system', 'system'),
('p0000000-0000-0000-0000-000000000114', 'incidents.resolve', 'Resolve Incidents', 'Resolve/close incidents', 'incidents', 'system', 'system')
ON CONFLICT (code) DO NOTHING;

-- =====================================================
-- 2. ROLE PERMISSIONS MAPPING
-- =====================================================

-- Admin - all permissions
INSERT INTO core.role_permissions (role_id, permission_id, access_level, created_by, updated_by)
SELECT '10000000-0000-0000-0000-000000000001', p.id, 'full', 'system', 'system'
FROM core.permissions p
ON CONFLICT DO NOTHING;

-- Analyst permissions
INSERT INTO core.role_permissions (role_id, permission_id, access_level, created_by, updated_by)
SELECT '10000000-0000-0000-0000-000000000003', p.id, 'edit', 'system', 'system'
FROM core.permissions p
WHERE p.code IN (
    'dashboard.view', 'dashboard.export',
    'submissions.view', 'submissions.create', 'submissions.edit', 'submissions.submit', 'submissions.export',
    'analytics.view', 'analytics.export',
    'rules.view', 'rules.create', 'rules.edit', 'rules.toggle',
    'thresholds.view',
    'audit.view',
    'incidents.view', 'incidents.create', 'incidents.edit', 'incidents.assign'
)
ON CONFLICT DO NOTHING;

-- Submitter permissions
INSERT INTO core.role_permissions (role_id, permission_id, access_level, created_by, updated_by)
SELECT '10000000-0000-0000-0000-000000000004', p.id, 'edit', 'system', 'system'
FROM core.permissions p
WHERE p.code IN (
    'dashboard.view',
    'submissions.view', 'submissions.create', 'submissions.edit', 'submissions.submit', 'submissions.export',
    'incidents.view'
)
ON CONFLICT DO NOTHING;

-- Viewer permissions
INSERT INTO core.role_permissions (role_id, permission_id, access_level, created_by, updated_by)
SELECT '10000000-0000-0000-0000-000000000005', p.id, 'view', 'system', 'system'
FROM core.permissions p
WHERE p.code IN (
    'dashboard.view', 'dashboard.export',
    'submissions.view', 'submissions.export',
    'analytics.view', 'analytics.export',
    'incidents.view'
)
ON CONFLICT DO NOTHING;

-- =====================================================
-- 3. ENTRA ID / IDENTITY PROVIDER CONFIG
-- =====================================================

INSERT INTO config.entra_tenant_config (
    id, tenant_id, tenant_name, authority_url, client_id,
    token_issuer, jwks_uri, default_scopes,
    auto_provision_users, auto_sync_groups, sync_interval_minutes,
    default_role_id, is_active, created_by, updated_by
) VALUES (
    'et000000-0000-0000-0000-000000000001',
    'e44317ef-401c-46f2-838e-7db2894f0568',
    'Amida Technology Solutions',
    'https://login.microsoftonline.com/e44317ef-401c-46f2-838e-7db2894f0568',
    '0622de83-0295-46ba-8b75-052d2f6f5a2f',
    'https://sts.windows.net/e44317ef-401c-46f2-838e-7db2894f0568/',
    'https://login.microsoftonline.com/e44317ef-401c-46f2-838e-7db2894f0568/discovery/v2.0/keys',
    ARRAY['openid', 'profile', 'email', 'User.Read'],
    TRUE,
    TRUE,
    60,
    '10000000-0000-0000-0000-000000000005', -- Default to Viewer
    TRUE,
    'system',
    'system'
) ON CONFLICT (tenant_id) DO NOTHING;

-- Entra App Roles
INSERT INTO config.entra_app_roles (id, entra_role_id, tenant_id, display_name, description, value, mapped_role_id, is_enabled, created_by, updated_by) VALUES
('ear00000-0000-0000-0000-000000000001', 'a1b2c3d4-e5f6-7890-abcd-ef1234567001', 'e44317ef-401c-46f2-838e-7db2894f0568',
 'TorQE Admin', 'Full administrative access', 'Admin', '10000000-0000-0000-0000-000000000001', TRUE, 'system', 'system'),
('ear00000-0000-0000-0000-000000000002', 'a1b2c3d4-e5f6-7890-abcd-ef1234567002', 'e44317ef-401c-46f2-838e-7db2894f0568',
 'TorQE Analyst', 'Data quality analyst access', 'Analyst', '10000000-0000-0000-0000-000000000003', TRUE, 'system', 'system'),
('ear00000-0000-0000-0000-000000000003', 'a1b2c3d4-e5f6-7890-abcd-ef1234567003', 'e44317ef-401c-46f2-838e-7db2894f0568',
 'TorQE Submitter', 'State submitter access', 'Submitter', '10000000-0000-0000-0000-000000000004', TRUE, 'system', 'system'),
('ear00000-0000-0000-0000-000000000004', 'a1b2c3d4-e5f6-7890-abcd-ef1234567004', 'e44317ef-401c-46f2-838e-7db2894f0568',
 'TorQE Viewer', 'Read-only viewer access', 'Viewer', '10000000-0000-0000-0000-000000000005', TRUE, 'system', 'system')
ON CONFLICT (entra_role_id) DO NOTHING;

-- Entra Groups
INSERT INTO core.entra_groups (id, entra_group_id, entra_tenant_id, display_name, description, group_type, is_synced, created_by, updated_by) VALUES
('eg000000-0000-0000-0000-000000000001', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'e44317ef-401c-46f2-838e-7db2894f0568',
 'TorQE_ADMIN', 'TorQE Administrators', 'Security', TRUE, 'system', 'system'),
('eg000000-0000-0000-0000-000000000002', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'e44317ef-401c-46f2-838e-7db2894f0568',
 'TorQE_ANALYST', 'TorQE Analysts', 'Security', TRUE, 'system', 'system'),
('eg000000-0000-0000-0000-000000000003', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'e44317ef-401c-46f2-838e-7db2894f0568',
 'TorQE_SUBMITTER', 'TorQE Submitters', 'Security', TRUE, 'system', 'system'),
('eg000000-0000-0000-0000-000000000004', 'd4e5f6a7-b8c9-0123-def0-234567890123', 'e44317ef-401c-46f2-838e-7db2894f0568',
 'TorQE_VIEWER', 'TorQE Viewers', 'Security', TRUE, 'system', 'system')
ON CONFLICT (entra_group_id) DO NOTHING;

-- Entra Group Role Mappings
INSERT INTO core.entra_group_role_mappings (id, entra_group_id, role_id, priority, is_active, created_by, updated_by) VALUES
('egrm0000-0000-0000-0000-000000000001', 'eg000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 1, TRUE, 'system', 'system'),
('egrm0000-0000-0000-0000-000000000002', 'eg000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', 2, TRUE, 'system', 'system'),
('egrm0000-0000-0000-0000-000000000003', 'eg000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004', 3, TRUE, 'system', 'system'),
('egrm0000-0000-0000-0000-000000000004', 'eg000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000005', 4, TRUE, 'system', 'system')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 4. INTEGRATION SETTINGS (Jira/ServiceNow)
-- =====================================================

INSERT INTO config.integration_settings (
    id, integration_type, display_name, is_active, base_url, api_version,
    auth_type, auth_config, project_key, issue_type, field_mappings,
    sync_enabled, sync_frequency_minutes, last_sync_status, created_by, updated_by
) VALUES
-- Jira Integration
('int00000-0000-0000-0000-000000000001', 'jira', 'Jira Cloud', TRUE,
 'https://amida-torqe.atlassian.net', '3',
 'api_token',
 '{"username": "service@amida.com", "api_token_encrypted": "***"}'::jsonb,
 'TMSIS', 'Bug',
 '{
    "title": "summary",
    "description": "description",
    "severity": "priority",
    "category": "labels",
    "measure_id": "customfield_10001",
    "file_type": "customfield_10002",
    "errant_count": "customfield_10003"
 }'::jsonb,
 TRUE, 15, 'success', 'system', 'system'),

-- ServiceNow Integration (inactive)
('int00000-0000-0000-0000-000000000002', 'servicenow', 'ServiceNow ITSM', FALSE,
 'https://amida.service-now.com', 'v1',
 'oauth2',
 '{"client_id": "xxx", "client_secret_encrypted": "***"}'::jsonb,
 'incident', 'incident',
 '{
    "title": "short_description",
    "description": "description",
    "severity": "priority",
    "assigned_to": "assigned_to"
 }'::jsonb,
 FALSE, 30, NULL, 'system', 'system'),

-- Azure DevOps Integration (inactive)
('int00000-0000-0000-0000-000000000003', 'azure_devops', 'Azure DevOps', FALSE,
 'https://dev.azure.com/amida', '7.0',
 'pat',
 '{"pat_encrypted": "***"}'::jsonb,
 'TMSIS', 'Bug',
 '{
    "title": "System.Title",
    "description": "System.Description",
    "severity": "Microsoft.VSTS.Common.Priority"
 }'::jsonb,
 FALSE, 30, NULL, 'system', 'system')
ON CONFLICT (integration_type) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    base_url = EXCLUDED.base_url;

-- =====================================================
-- 5. SYSTEM SETTINGS
-- =====================================================

INSERT INTO config.system_settings (setting_key, setting_value, value_type, category, description, created_by, updated_by) VALUES
-- General settings
('app.name', 'TORCH', 'string', 'general', 'Application display name', 'system', 'system'),
('app.version', '1.0.0', 'string', 'general', 'Current application version', 'system', 'system'),
('app.environment', 'development', 'string', 'general', 'Current environment', 'system', 'system'),
('app.maintenance_mode', 'false', 'boolean', 'general', 'Enable maintenance mode', 'system', 'system'),

-- Security settings
('security.session_timeout_minutes', '480', 'number', 'security', 'Session timeout in minutes', 'system', 'system'),
('security.max_login_attempts', '5', 'number', 'security', 'Max failed login attempts before lockout', 'system', 'system'),
('security.lockout_duration_minutes', '30', 'number', 'security', 'Account lockout duration', 'system', 'system'),
('security.password_min_length', '12', 'number', 'security', 'Minimum password length', 'system', 'system'),
('security.require_mfa', 'false', 'boolean', 'security', 'Require MFA for all users', 'system', 'system'),

-- File upload settings
('upload.max_file_size_mb', '500', 'number', 'upload', 'Maximum file size in MB', 'system', 'system'),
('upload.allowed_extensions', '.txt,.dat,.csv', 'string', 'upload', 'Allowed file extensions', 'system', 'system'),
('upload.chunk_size_mb', '10', 'number', 'upload', 'Upload chunk size for large files', 'system', 'system'),

-- Processing settings
('processing.dq_timeout_minutes', '120', 'number', 'processing', 'DQ job timeout', 'system', 'system'),
('processing.max_parallel_jobs', '4', 'number', 'processing', 'Max concurrent DQ jobs', 'system', 'system'),
('processing.retry_attempts', '3', 'number', 'processing', 'Number of retry attempts', 'system', 'system'),

-- Notification settings
('notifications.email_enabled', 'true', 'boolean', 'notifications', 'Enable email notifications', 'system', 'system'),
('notifications.slack_enabled', 'false', 'boolean', 'notifications', 'Enable Slack notifications', 'system', 'system'),
('notifications.digest_frequency', 'daily', 'string', 'notifications', 'Digest email frequency', 'system', 'system'),

-- Data retention settings
('retention.audit_log_days', '365', 'number', 'retention', 'Days to retain audit logs', 'system', 'system'),
('retention.api_log_days', '90', 'number', 'retention', 'Days to retain API logs', 'system', 'system'),
('retention.file_storage_days', '730', 'number', 'retention', 'Days to retain uploaded files', 'system', 'system')
ON CONFLICT (setting_key) DO UPDATE SET
    setting_value = EXCLUDED.setting_value,
    description = EXCLUDED.description;

-- =====================================================
-- 6. FEATURE FLAGS
-- =====================================================

INSERT INTO config.feature_flags (flag_key, is_enabled, description, rollout_percentage, created_by, updated_by) VALUES
('feature.incidents_module', TRUE, 'Enable incidents management module', 100, 'system', 'system'),
('feature.external_integrations', TRUE, 'Enable external ticketing integrations', 100, 'system', 'system'),
('feature.batch_upload', TRUE, 'Enable batch file upload', 100, 'system', 'system'),
('feature.advanced_analytics', TRUE, 'Enable advanced analytics dashboards', 100, 'system', 'system'),
('feature.auto_incident_creation', FALSE, 'Auto-create incidents for failed measures', 0, 'system', 'system'),
('feature.ai_root_cause', FALSE, 'AI-powered root cause analysis', 0, 'system', 'system'),
('feature.realtime_notifications', FALSE, 'Real-time push notifications', 50, 'system', 'system'),
('feature.dark_mode', TRUE, 'Enable dark mode UI theme', 100, 'system', 'system')
ON CONFLICT (flag_key) DO UPDATE SET
    is_enabled = EXCLUDED.is_enabled,
    rollout_percentage = EXCLUDED.rollout_percentage;

-- =====================================================
-- 7. SCHEDULED JOBS
-- =====================================================

INSERT INTO config.scheduled_jobs (job_name, job_type, cron_expression, is_enabled, configuration, created_by, updated_by) VALUES
('entra_sync', 'sync', '0 */15 * * * *', TRUE, '{"sync_users": true, "sync_groups": true}'::jsonb, 'system', 'system'),
('audit_cleanup', 'cleanup', '0 0 2 * * *', TRUE, '{"retain_days": 365}'::jsonb, 'system', 'system'),
('dq_metrics_rollup', 'aggregation', '0 0 1 * * *', TRUE, '{"rollup_type": "daily"}'::jsonb, 'system', 'system'),
('notification_digest', 'notification', '0 0 8 * * 1', TRUE, '{"digest_type": "weekly"}'::jsonb, 'system', 'system'),
('integration_sync', 'sync', '0 */15 * * * *', TRUE, '{"sync_incidents": true}'::jsonb, 'system', 'system'),
('file_cleanup', 'cleanup', '0 0 3 * * 0', TRUE, '{"retain_days": 730}'::jsonb, 'system', 'system')
ON CONFLICT (job_name) DO UPDATE SET
    cron_expression = EXCLUDED.cron_expression,
    configuration = EXCLUDED.configuration;

-- =====================================================
-- 8. NOTIFICATION CHANNELS
-- =====================================================

INSERT INTO core.notification_channels (id, channel_type, name, configuration, is_enabled, created_by, updated_by) VALUES
('nc000000-0000-0000-0000-000000000001', 'email', 'Primary Email',
 '{"smtp_host": "smtp.office365.com", "smtp_port": 587, "use_tls": true, "from_address": "torqe@amida.com"}'::jsonb,
 TRUE, 'system', 'system'),
('nc000000-0000-0000-0000-000000000002', 'slack', 'Team Slack',
 '{"webhook_url": "https://hooks.slack.com/services/xxx/yyy/zzz", "channel": "#tmsis-alerts"}'::jsonb,
 FALSE, 'system', 'system'),
('nc000000-0000-0000-0000-000000000003', 'teams', 'MS Teams',
 '{"webhook_url": "https://outlook.office.com/webhook/xxx"}'::jsonb,
 FALSE, 'system', 'system'),
('nc000000-0000-0000-0000-000000000004', 'sms', 'SMS Alerts',
 '{"provider": "twilio", "from_number": "+15551234567"}'::jsonb,
 FALSE, 'system', 'system')
ON CONFLICT DO NOTHING;

-- User Notification Preferences
INSERT INTO core.user_notification_preferences (user_id, channel_id, on_critical, on_high, on_completed, on_failed, contact_info, is_enabled, created_by, updated_by) VALUES
('a0000000-0000-0000-0000-000000000001', 'nc000000-0000-0000-0000-000000000001', TRUE, TRUE, TRUE, TRUE, 'sarah.johnson@state.gov', TRUE, 'system', 'system'),
('a0000000-0000-0000-0000-000000000002', 'nc000000-0000-0000-0000-000000000001', TRUE, TRUE, FALSE, TRUE, 'mike.chen@state.gov', TRUE, 'system', 'system'),
('a0000000-0000-0000-0000-000000000003', 'nc000000-0000-0000-0000-000000000001', TRUE, FALSE, TRUE, TRUE, 'emily.davis@state.gov', TRUE, 'system', 'system')
ON CONFLICT (user_id, channel_id) DO NOTHING;

-- =====================================================
-- 9. AUDIT LOG SAMPLE DATA
-- =====================================================

INSERT INTO audit.audit_log (id, user_id, user_email, action, entity_type, entity_id, old_values, new_values, details, ip_address, created_by, updated_by, created_at) VALUES
('al000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'sarah.johnson@state.gov',
 'UPDATE', 'dq_rule', '60000000-0000-0000-0000-000000000001',
 '{"threshold_max": 3}'::jsonb, '{"threshold_max": 5}'::jsonb,
 'Updated SSN Validity threshold from 3% to 5%', '10.0.0.1', 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '15 minutes'),

('al000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'sarah.johnson@state.gov',
 'CREATE', 'user', 'a0000000-0000-0000-0000-000000000003',
 NULL, '{"email": "emily.davis@state.gov", "role": "Submitter"}'::jsonb,
 'Added new user emily.davis@state.gov with Submitter role', '10.0.0.1', 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '2 hours'),

('al000000-0000-0000-0000-000000000003', NULL, 'system',
 'SEND', 'notification', 'nc000000-0000-0000-0000-000000000001',
 NULL, '{"recipients": 3, "alert_type": "critical_threshold"}'::jsonb,
 'Critical threshold breach alert sent to 3 recipients', NULL, 'system', 'system', NOW() - INTERVAL '4 hours'),

('al000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', 'mike.chen@state.gov',
 'UPDATE', 'dq_rule', '60000000-0000-0000-0000-000000000009',
 '{"is_active": true}'::jsonb, '{"is_active": false}'::jsonb,
 'Disabled legacy NDC format check CRX-LEGACY-001', '10.0.0.2', 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '1 day'),

('al000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'sarah.johnson@state.gov',
 'UPDATE', 'threshold', '60000000-0000-0000-0000-000000000007',
 '{"threshold_max": 8}'::jsonb, '{"threshold_max": 10}'::jsonb,
 'Increased COT threshold to 10% per CMS guidance', '10.0.0.1', 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '2 days')
ON CONFLICT DO NOTHING;

-- Login Audit Log
INSERT INTO audit.login_audit_log (id, user_id, email, event_type, auth_provider, ip_address, user_agent, mfa_completed, created_by, updated_by, created_at) VALUES
('ll000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'sarah.johnson@state.gov',
 'login_success', 'entra_id', '10.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', TRUE, 'system', 'system', NOW() - INTERVAL '30 minutes'),
('ll000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', 'mike.chen@state.gov',
 'login_success', 'entra_id', '10.0.0.2', 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', TRUE, 'system', 'system', NOW() - INTERVAL '1 hour'),
('ll000000-0000-0000-0000-000000000003', NULL, 'unknown@example.com',
 'login_failed', 'local', '192.168.1.100', 'Mozilla/5.0', FALSE, 'system', 'system', NOW() - INTERVAL '3 hours'),
('ll000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000003', 'emily.davis@state.gov',
 'login_success', 'entra_id', '10.0.0.3', 'Mozilla/5.0 (Windows NT 10.0)', TRUE, 'system', 'system', NOW() - INTERVAL '5 hours'),
('ll000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'sarah.johnson@state.gov',
 'logout', 'entra_id', '10.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', NULL, 'system', 'system', NOW() - INTERVAL '12 hours')
ON CONFLICT DO NOTHING;

-- API Access Log
INSERT INTO audit.api_access_log (id, user_id, endpoint, method, response_status, response_time_ms, ip_address, created_by, updated_by, created_at) VALUES
('aa000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '/api/submissions', 'GET', 200, 145, '10.0.0.1', 'system', 'system', NOW() - INTERVAL '10 minutes'),
('aa000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', '/api/submissions/c0000000-0000-0000-0000-000000000001', 'GET', 200, 89, '10.0.0.1', 'system', 'system', NOW() - INTERVAL '15 minutes'),
('aa000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', '/api/analytics/dashboard', 'GET', 200, 234, '10.0.0.2', 'system', 'system', NOW() - INTERVAL '30 minutes'),
('aa000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000003', '/api/submissions', 'POST', 201, 567, '10.0.0.3', 'system', 'system', NOW() - INTERVAL '1 hour'),
('aa000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', '/api/incidents', 'GET', 200, 112, '10.0.0.1', 'system', 'system', NOW() - INTERVAL '2 hours')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 10. CHANGE REQUESTS (Workflow)
-- =====================================================

INSERT INTO config.change_requests (
    id, config_section, config_key, current_value, proposed_value,
    change_summary, justification, requested_by, status, priority, created_by, updated_by, created_at
) VALUES
('cr000000-0000-0000-0000-000000000001', 'measures', 'measure.ELG001.threshold',
 '{"threshold_min": 0, "threshold_max": 5}'::jsonb,
 '{"threshold_min": 0, "threshold_max": 7}'::jsonb,
 'Increase SSN Validity threshold from 5% to 7%',
 'CMS updated guidance allows higher threshold for SSN validation due to data migration issues',
 'a0000000-0000-0000-0000-000000000002', 'pending', 'normal', 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '2 days'),

('cr000000-0000-0000-0000-000000000002', 'measures', 'measure.COT012.threshold',
 '{"threshold_min": 0, "threshold_max": 10}'::jsonb,
 '{"threshold_min": 0, "threshold_max": 15}'::jsonb,
 'Increase Service Date Range threshold to 15%',
 'Historical data cleanup causing temporary increase in flagged records',
 'a0000000-0000-0000-0000-000000000002', 'approved', 'high', 'mike.chen@state.gov', 'sarah.johnson@state.gov',
 NOW() - INTERVAL '5 days'),

('cr000000-0000-0000-0000-000000000003', 'notifications', 'channel.slack.enabled',
 '{"enabled": false}'::jsonb,
 '{"enabled": true, "channel": "#tmsis-alerts"}'::jsonb,
 'Enable Slack notifications for critical alerts',
 'Team requested real-time alerts via Slack in addition to email',
 'a0000000-0000-0000-0000-000000000001', 'approved', 'normal', 'sarah.johnson@state.gov', 'sarah.johnson@state.gov',
 NOW() - INTERVAL '7 days')
ON CONFLICT DO NOTHING;

-- Change Request History
INSERT INTO config.change_request_history (change_request_id, action, action_by, old_status, new_status, notes, created_by, updated_by, created_at) VALUES
('cr000000-0000-0000-0000-000000000001', 'created', 'a0000000-0000-0000-0000-000000000002', NULL, 'pending', 'Change request submitted', 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '2 days'),
('cr000000-0000-0000-0000-000000000002', 'created', 'a0000000-0000-0000-0000-000000000002', NULL, 'pending', 'Change request submitted', 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '5 days'),
('cr000000-0000-0000-0000-000000000002', 'approved', 'a0000000-0000-0000-0000-000000000001', 'pending', 'approved', 'Approved per CMS guidance update', 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '4 days'),
('cr000000-0000-0000-0000-000000000003', 'created', 'a0000000-0000-0000-0000-000000000001', NULL, 'pending', 'Change request submitted', 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '7 days'),
('cr000000-0000-0000-0000-000000000003', 'approved', 'a0000000-0000-0000-0000-000000000001', 'pending', 'approved', 'Self-approved - admin action', 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '6 days')
ON CONFLICT DO NOTHING;

-- =====================================================
-- 11. STATE CONFIGURATION
-- =====================================================

-- Store state-specific configuration in config_versions
INSERT INTO config.config_versions (config_section, config_key, value, version_number, notes, is_current, created_by, updated_by) VALUES
('state_config', 'NC.deadlines',
 '{"submission_deadline_day": 15, "grace_period_days": 5, "reminder_days_before": [7, 3, 1]}'::jsonb,
 1, 'Initial NC deadline configuration', TRUE, 'system', 'system'),
('state_config', 'NC.contacts',
 '{"primary": "medicaid-data@nc.gov", "secondary": "tmsis-support@nc.gov", "escalation": "medicaid-director@nc.gov"}'::jsonb,
 1, 'NC contact configuration', TRUE, 'system', 'system'),
('state_config', 'NC.file_requirements',
 '{"required_files": ["ELG", "CLT", "CIP", "COT", "CRX", "PRV"], "optional_files": ["MCR", "TPL"]}'::jsonb,
 1, 'NC file requirements', TRUE, 'system', 'system'),
('state_config', 'TX.deadlines',
 '{"submission_deadline_day": 20, "grace_period_days": 3, "reminder_days_before": [5, 2, 1]}'::jsonb,
 1, 'Initial TX deadline configuration', TRUE, 'system', 'system')
ON CONFLICT (config_section, config_key, version_number) DO NOTHING;

-- =====================================================
-- 12. SAMPLE INCIDENTS (with full data)
-- =====================================================

INSERT INTO core.incidents (
    id, incident_number, external_id, external_key, external_url, integration_id,
    ticket_id, measure_result_id, rule_id,
    title, description, category, subcategory, severity, priority, impact,
    assigned_to, reporter_id, status, resolution, resolution_notes,
    due_date, sla_breach,
    measure_id, file_type, oba_category, measure_value, threshold_min, threshold_max, errant_record_count,
    tags, created_by, updated_by, created_at, updated_at
) VALUES
('inc00000-0000-0000-0000-000000000001', 'INC-2026-0001', 'JIRA-1234', 'TMSIS-1234',
 'https://amida-torqe.atlassian.net/browse/TMSIS-1234', 'int00000-0000-0000-0000-000000000001',
 'c0000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000004', '60000000-0000-0000-0000-000000000005',
 'High error rate on ELG file validation',
 'Eligibility file showing 15% error rate on DOB validation rule ELG001. Multiple records have future dates.',
 'data_quality', 'validation_error', 'Critical', 'urgent', 'high',
 NULL, 'a0000000-0000-0000-0000-000000000001', 'open', NULL, NULL,
 NOW() + INTERVAL '2 days', FALSE,
 'EL-1-001-1', 'ELG', 'Beneficiary Demographics', 5.31, 0, 5, 15420,
 ARRAY['eligibility', 'dob', 'critical'], 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),

('inc00000-0000-0000-0000-000000000002', 'INC-2026-0002', 'JIRA-1235', 'TMSIS-1235',
 'https://amida-torqe.atlassian.net/browse/TMSIS-1235', 'int00000-0000-0000-0000-000000000001',
 'c0000000-0000-0000-0000-000000000001', NULL, '60000000-0000-0000-0000-000000000011',
 'Missing provider NPI numbers',
 'Provider file has 8% of records with blank or invalid NPI numbers. Affects claims linkage.',
 'data_quality', 'missing_data', 'High', 'high', 'medium',
 'a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'in_progress', NULL, NULL,
 NOW() + INTERVAL '5 days', FALSE,
 'PRV-6-001-1', 'PRV', 'Provider Identifiers', 1.76, 0, 2, 8500,
 ARRAY['provider', 'npi', 'linkage'], 'sarah.johnson@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 days'),

('inc00000-0000-0000-0000-000000000003', 'INC-2026-0003', NULL, NULL, NULL, NULL,
 'c0000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000006', '60000000-0000-0000-0000-000000000007',
 'Claims OT date format inconsistency',
 'Service dates in COT file using mixed formats. Some MM/DD/YYYY, others YYYY-MM-DD.',
 'etl_issue', 'data_format', 'Medium', 'normal', 'low',
 'a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', 'pending', NULL, NULL,
 NOW() + INTERVAL '10 days', FALSE,
 'COT-4-001-1', 'COT', 'Utilization', 8.59, 0, 10, 3200,
 ARRAY['claims', 'date_format'], 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '4 days', NOW() - INTERVAL '1 day'),

('inc00000-0000-0000-0000-000000000004', 'INC-2025-0089', 'JIRA-1189', 'TMSIS-1189',
 'https://amida-torqe.atlassian.net/browse/TMSIS-1189', 'int00000-0000-0000-0000-000000000001',
 'c0000000-0000-0000-0000-000000000002', NULL, '60000000-0000-0000-0000-000000000013',
 'MCR enrollment gaps resolved',
 'Fixed managed care enrollment gaps in December submission. Issue was source system timing.',
 'source_system', 'timing_issue', 'High', 'high', 'medium',
 'a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'resolved', 'fixed',
 'Coordinated with MCO to fix enrollment timing. Re-ran ETL with corrected dates.',
 NOW() - INTERVAL '10 days', FALSE,
 'MCR-7-001-1', 'MCR', 'Managed Care File', 4.75, 0, 5, 450,
 ARRAY['managed_care', 'enrollment'], 'sarah.johnson@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '20 days', NOW() - INTERVAL '10 days'),

('inc00000-0000-0000-0000-000000000005', 'INC-2025-0088', NULL, NULL, NULL, NULL,
 'c0000000-0000-0000-0000-000000000002', NULL, '60000000-0000-0000-0000-000000000009',
 'RX file NDC code validation failure',
 'Pharmacy claims with invalid NDC codes. 5% failure rate on CRX validation.',
 'data_quality', 'invalid_code', 'Medium', 'normal', 'low',
 'a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', 'closed', 'fixed',
 'Updated NDC reference table and re-validated. Working with PBM on data quality.',
 NOW() - INTERVAL '15 days', FALSE,
 'CRX-5-001-1', 'CRX', 'Expenditures', 3.73, 0, 5, 2100,
 ARRAY['pharmacy', 'ndc'], 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '25 days', NOW() - INTERVAL '15 days'),

('inc00000-0000-0000-0000-000000000006', 'INC-2026-0004', NULL, NULL, NULL, NULL,
 'c0000000-0000-0000-0000-000000000003', NULL, '60000000-0000-0000-0000-000000000015',
 'TPL coverage dates overlapping',
 'Third party liability records showing coverage date overlaps for same beneficiaries.',
 'data_quality', 'data_conflict', 'Low', 'low', 'low',
 NULL, 'a0000000-0000-0000-0000-000000000002', 'open', NULL, NULL,
 NOW() + INTERVAL '15 days', FALSE,
 'TPL-8-001-1', 'TPL', 'Provider Enrollment', 8.92, 0, 10, 890,
 ARRAY['tpl', 'coverage'], 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day')
ON CONFLICT (incident_number) DO NOTHING;

-- Incident Comments
INSERT INTO core.incident_comments (id, incident_id, content, is_internal, author_id, created_by, updated_by, created_at) VALUES
('ic000000-0000-0000-0000-000000000001', 'inc00000-0000-0000-0000-000000000001',
 'Initial triage complete. Identified source system sending future dates for minors.',
 FALSE, 'a0000000-0000-0000-0000-000000000001', 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '2 days 23 hours'),
('ic000000-0000-0000-0000-000000000002', 'inc00000-0000-0000-0000-000000000001',
 'Escalating to state team for source system coordination.',
 TRUE, 'a0000000-0000-0000-0000-000000000002', 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '2 days 21 hours'),
('ic000000-0000-0000-0000-000000000003', 'inc00000-0000-0000-0000-000000000002',
 'Working with provider enrollment team to backfill NPI data.',
 FALSE, 'a0000000-0000-0000-0000-000000000002', 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '3 days'),
('ic000000-0000-0000-0000-000000000004', 'inc00000-0000-0000-0000-000000000004',
 'Root cause identified - MCO enrollment file was sent before end-of-month processing completed.',
 FALSE, 'a0000000-0000-0000-0000-000000000002', 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '15 days'),
('ic000000-0000-0000-0000-000000000005', 'inc00000-0000-0000-0000-000000000004',
 'Implemented fix: Added 24-hour delay to enrollment file transmission.',
 FALSE, 'a0000000-0000-0000-0000-000000000002', 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '12 days')
ON CONFLICT DO NOTHING;

-- Incident History
INSERT INTO core.incident_history (id, incident_id, action, action_by, field_name, old_value, new_value, created_by, updated_by, created_at) VALUES
('ih000000-0000-0000-0000-000000000001', 'inc00000-0000-0000-0000-000000000001', 'created', 'a0000000-0000-0000-0000-000000000001', NULL, NULL, NULL, 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '3 days'),
('ih000000-0000-0000-0000-000000000002', 'inc00000-0000-0000-0000-000000000002', 'created', 'a0000000-0000-0000-0000-000000000001', NULL, NULL, NULL, 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '5 days'),
('ih000000-0000-0000-0000-000000000003', 'inc00000-0000-0000-0000-000000000002', 'status_changed', 'a0000000-0000-0000-0000-000000000002', 'status', 'open', 'in_progress', 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '4 days'),
('ih000000-0000-0000-0000-000000000004', 'inc00000-0000-0000-0000-000000000002', 'assigned', 'a0000000-0000-0000-0000-000000000001', 'assigned_to', NULL, 'Mike Chen', 'sarah.johnson@state.gov', 'sarah.johnson@state.gov', NOW() - INTERVAL '4 days 12 hours'),
('ih000000-0000-0000-0000-000000000005', 'inc00000-0000-0000-0000-000000000004', 'status_changed', 'a0000000-0000-0000-0000-000000000002', 'status', 'in_progress', 'resolved', 'mike.chen@state.gov', 'mike.chen@state.gov', NOW() - INTERVAL '10 days')
ON CONFLICT DO NOTHING;

-- =====================================================
-- GRANT PERMISSIONS
-- =====================================================

GRANT ALL ON ALL TABLES IN SCHEMA core TO torch_admin;
GRANT ALL ON ALL TABLES IN SCHEMA config TO torch_admin;
GRANT ALL ON ALL TABLES IN SCHEMA audit TO torch_admin;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA core TO torch_admin;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA config TO torch_admin;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA audit TO torch_admin;
