-- ============================================================================
-- TorQE Database - Config Schema DDL
-- ============================================================================
-- Description: UI and application configuration
-- Schema: config
-- Tables: modules, pages, page_tabs, actions, role_page_access, role_action_access,
--         system_settings, valid_values, integrations, alerts, state_configs,
--         state_file_types, state_contacts, notification_templates, notifications,
--         notification_preferences, change_requests, change_request_approvals,
--         change_request_comments
-- Version: 2.2
-- Author: pradeep.peddineni@amida.com
-- ============================================================================

-- ============================================================================
-- TABLE: config.modules
-- ============================================================================

CREATE TABLE config.modules (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    code varchar(50) NOT NULL UNIQUE,
    name varchar(100) NOT NULL,
    description text,

    icon varchar(50),
    route_path varchar(255) NOT NULL,

    display_order integer DEFAULT 0,
    is_active boolean DEFAULT true NOT NULL,
    requires_auth boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now()
);

COMMENT ON TABLE config.modules IS
    'Top-level application modules (Dashboard, Submissions, Incidents, Admin, etc.).';

-- Indexes
CREATE INDEX modules_code_idx ON config.modules(code);
CREATE INDEX modules_is_active_idx ON config.modules(is_active) WHERE is_active = true;

-- ============================================================================
-- TABLE: config.pages
-- ============================================================================

CREATE TABLE config.pages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    module_id uuid NOT NULL REFERENCES config.modules(id) ON DELETE CASCADE,
    parent_page_id uuid REFERENCES config.pages(id),

    code varchar(50) NOT NULL UNIQUE,
    name varchar(100) NOT NULL,
    description text,

    route_path varchar(255) NOT NULL,
    route_params jsonb,

    icon varchar(50),
    display_order integer DEFAULT 0,

    is_active boolean DEFAULT true NOT NULL,
    is_default boolean DEFAULT false NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now()
);

COMMENT ON TABLE config.pages IS
    'Pages within modules. Supports nested pages via parent_page_id.';

-- Indexes
CREATE INDEX pages_code_idx ON config.pages(code);
CREATE INDEX pages_module_id_idx ON config.pages(module_id);
CREATE INDEX pages_parent_page_id_idx ON config.pages(parent_page_id);
CREATE INDEX pages_is_active_idx ON config.pages(is_active) WHERE is_active = true;

-- ============================================================================
-- TABLE: config.page_tabs
-- ============================================================================

CREATE TABLE config.page_tabs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    page_id uuid NOT NULL REFERENCES config.pages(id) ON DELETE CASCADE,

    code varchar(50) NOT NULL,
    name varchar(100) NOT NULL,
    description text,

    display_order integer DEFAULT 0,
    is_active boolean DEFAULT true NOT NULL,
    is_default boolean DEFAULT false NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,

    -- Unique per page
    CONSTRAINT page_tabs_page_code_key UNIQUE (page_id, code)
);

COMMENT ON TABLE config.page_tabs IS
    'Tabs within a page. For example, submission detail has Files, Measures, Insights tabs.';

-- Indexes
CREATE INDEX page_tabs_page_id_idx ON config.page_tabs(page_id);
CREATE INDEX page_tabs_code_idx ON config.page_tabs(code);

-- ============================================================================
-- TABLE: config.actions
-- ============================================================================

CREATE TABLE config.actions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    code varchar(100) NOT NULL UNIQUE,
    name varchar(100) NOT NULL,
    description text,

    -- Context
    action_type varchar(50) NOT NULL,
    page_id uuid REFERENCES config.pages(id),
    tab_id uuid REFERENCES config.page_tabs(id),

    -- UI properties
    icon varchar(50),
    button_variant varchar(20),
    action_group varchar(50),
    display_order integer DEFAULT 0,

    -- Confirmation
    is_confirmation_required boolean DEFAULT false NOT NULL,
    confirmation_message text,

    is_active boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),

    -- Constraints
    CONSTRAINT actions_action_type_check CHECK (
        action_type IN ('button', 'menu_item', 'link', 'bulk_action', 'row_action')
    )
);

COMMENT ON TABLE config.actions IS
    'UI actions (buttons, menu items). Used for permission checking and UI rendering.';

-- Indexes
CREATE INDEX actions_code_idx ON config.actions(code);
CREATE INDEX actions_page_id_idx ON config.actions(page_id);
CREATE INDEX actions_tab_id_idx ON config.actions(tab_id);
CREATE INDEX actions_is_active_idx ON config.actions(is_active) WHERE is_active = true;

-- ============================================================================
-- TABLE: config.role_page_access
-- ============================================================================

CREATE TABLE config.role_page_access (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    role_id uuid NOT NULL REFERENCES auth.roles(id) ON DELETE CASCADE,
    page_id uuid NOT NULL REFERENCES config.pages(id) ON DELETE CASCADE,

    can_view boolean DEFAULT false NOT NULL,
    can_create boolean DEFAULT false NOT NULL,
    can_edit boolean DEFAULT false NOT NULL,
    can_delete boolean DEFAULT false NOT NULL,
    can_export boolean DEFAULT false NOT NULL,

    -- Conditional access
    access_conditions jsonb,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),

    -- Unique per role/page
    CONSTRAINT role_page_access_role_page_key UNIQUE (role_id, page_id)
);

COMMENT ON TABLE config.role_page_access IS
    'Page-level access control per role. Defines CRUD permissions.';

-- Indexes
CREATE INDEX role_page_access_role_id_idx ON config.role_page_access(role_id);
CREATE INDEX role_page_access_page_id_idx ON config.role_page_access(page_id);

-- ============================================================================
-- TABLE: config.role_action_access
-- ============================================================================

CREATE TABLE config.role_action_access (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    role_id uuid NOT NULL REFERENCES auth.roles(id) ON DELETE CASCADE,
    action_id uuid NOT NULL REFERENCES config.actions(id) ON DELETE CASCADE,

    can_execute boolean DEFAULT false NOT NULL,

    -- Rate limiting
    rate_limit_per_hour integer,
    rate_limit_per_day integer,

    -- Conditional access
    access_conditions jsonb,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),

    -- Unique per role/action
    CONSTRAINT role_action_access_role_action_key UNIQUE (role_id, action_id)
);

COMMENT ON TABLE config.role_action_access IS
    'Action-level access control per role. Determines if a role can execute an action.';

-- Indexes
CREATE INDEX role_action_access_role_id_idx ON config.role_action_access(role_id);
CREATE INDEX role_action_access_action_id_idx ON config.role_action_access(action_id);

-- ============================================================================
-- TABLE: config.system_settings
-- ============================================================================

CREATE TABLE config.system_settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    setting_key varchar(100) NOT NULL UNIQUE,
    setting_value text,
    value_type varchar(20) DEFAULT 'string' NOT NULL,

    category varchar(50),
    description text,

    is_encrypted boolean DEFAULT false NOT NULL,

    -- Audit columns
    updated_at timestamptz DEFAULT now(),
    updated_by varchar(255),

    -- Constraints
    CONSTRAINT system_settings_value_type_check CHECK (
        value_type IN ('string', 'number', 'boolean', 'json', 'encrypted')
    )
);

COMMENT ON TABLE config.system_settings IS
    'Application-wide configuration settings.';

-- Indexes
CREATE INDEX system_settings_key_idx ON config.system_settings(setting_key);
CREATE INDEX system_settings_category_idx ON config.system_settings(category);

-- ============================================================================
-- TABLE: config.valid_values
-- ============================================================================
-- Centralized valid values table for all T-MSIS code sets
-- Supports federal (CMS) values and state-specific overrides/mappings

CREATE TABLE config.valid_values (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Code set type
    code_set varchar(50) NOT NULL,

    -- State scope: NULL = federal/all states, 'NC' = state-specific
    submtg_state_cd varchar(2),

    -- Value definition
    valid_value_code varchar(100) NOT NULL,
    valid_value_name varchar(255) NOT NULL,
    description text,

    -- Mapping to CMS standard (for state-specific values)
    cms_standard_code varchar(100),

    -- Versioning
    version integer DEFAULT 1 NOT NULL,
    effective_start_date date,
    effective_end_date date,

    -- Status
    is_active boolean DEFAULT true NOT NULL,

    -- Flexible attributes for code-set-specific fields
    -- e.g., waiver: {expiration_date, populations}, plan: {service_area, contract_end}
    attributes jsonb,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255),

    -- Constraints
    CONSTRAINT valid_values_code_set_check CHECK (
        code_set IN (
            'eligibility_group',
            'waiver_type',
            'waiver_id',
            'plan_type',
            'managed_care_plan',
            'provider_type',
            'provider_specialty',
            'restricted_benefits',
            'race_ethnicity',
            'claim_status',
            'diagnosis_code_flag',
            'place_of_service',
            'revenue_code',
            'adjustment_indicator',
            'claim_type',
            'gender',
            'county_code',
            'language_code'
        )
    ),

    -- Unique constraint per code set + state + code + version
    CONSTRAINT valid_values_unique_key UNIQUE (code_set, submtg_state_cd, valid_value_code, version)
);

COMMENT ON TABLE config.valid_values IS
    'Centralized valid values for all T-MSIS code sets. Supports federal CMS values (submtg_state_cd=NULL) and state-specific values/mappings.';

COMMENT ON COLUMN config.valid_values.code_set IS
    'Type of code set: eligibility_group, waiver_type, waiver_id, plan_type, managed_care_plan, provider_type, etc.';

COMMENT ON COLUMN config.valid_values.submtg_state_cd IS
    'Submitting state code. NULL means federal/CMS value applicable to all states. Specific state code for state-specific values.';

COMMENT ON COLUMN config.valid_values.cms_standard_code IS
    'For state-specific values, maps to the federal CMS standard code. NULL for federal values.';

COMMENT ON COLUMN config.valid_values.attributes IS
    'JSONB for code-set-specific attributes. E.g., waivers: {expiration_date, populations_covered}, plans: {service_area, contract_dates}.';

-- Indexes
CREATE INDEX valid_values_code_set_idx ON config.valid_values(code_set);
CREATE INDEX valid_values_state_idx ON config.valid_values(submtg_state_cd);
CREATE INDEX valid_values_code_idx ON config.valid_values(valid_value_code);
CREATE INDEX valid_values_is_active_idx ON config.valid_values(is_active) WHERE is_active = true;

-- Composite indexes
CREATE INDEX valid_values_code_set_state_idx ON config.valid_values(code_set, submtg_state_cd);
CREATE INDEX valid_values_lookup_idx ON config.valid_values(code_set, submtg_state_cd, valid_value_code)
    WHERE is_active = true AND (effective_end_date IS NULL OR effective_end_date >= CURRENT_DATE);

-- Partial index for active federal values
CREATE INDEX valid_values_federal_active_idx ON config.valid_values(code_set, valid_value_code)
    WHERE submtg_state_cd IS NULL AND is_active = true;

-- ============================================================================
-- TABLE: config.integrations
-- ============================================================================

CREATE TABLE config.integrations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    name varchar(100) NOT NULL,
    integration_type varchar(50) NOT NULL,

    -- Configuration (encrypted sensitive fields)
    config jsonb NOT NULL,

    is_enabled boolean DEFAULT true NOT NULL,

    -- Status tracking
    last_sync_at timestamptz,
    last_sync_status varchar(20),
    last_sync_error text,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255),

    -- Constraints
    CONSTRAINT integrations_type_check CHECK (
        integration_type IN ('jira', 'servicenow', 'azure_devops', 'teams', 'email', 'databricks')
    )
);

COMMENT ON TABLE config.integrations IS
    'External system integrations (Jira, ServiceNow, Teams, etc.).';

-- Indexes
CREATE INDEX integrations_type_idx ON config.integrations(integration_type);
CREATE INDEX integrations_is_enabled_idx ON config.integrations(is_enabled) WHERE is_enabled = true;

-- ============================================================================
-- TABLE: config.alerts
-- ============================================================================
-- System-generated alerts separate from user notifications
-- Alerts are events; notifications are messages sent to users about events

CREATE TABLE config.alerts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Alert identification
    alert_code varchar(100),

    -- Alert type and severity
    alert_type varchar(50) NOT NULL,
    severity varchar(10) NOT NULL DEFAULT 'S2',

    -- Alert content
    title varchar(255) NOT NULL,
    message text,
    details jsonb,

    -- Source entity that triggered the alert
    source_type varchar(50),
    source_id uuid,
    source_name varchar(255),

    -- Link to specific submissions/measures
    ticket_id uuid REFERENCES submissions.tickets(id),
    measure_result_id uuid REFERENCES dq_execution.measure_results(id),
    file_id uuid REFERENCES submissions.files(id),

    -- Status tracking
    status varchar(20) DEFAULT 'active' NOT NULL,

    -- Acknowledgement
    acknowledged_by uuid REFERENCES auth.users(id),
    acknowledged_at timestamptz,

    -- Resolution
    resolved_by uuid REFERENCES auth.users(id),
    resolved_at timestamptz,
    resolution_notes text,
    auto_resolved boolean DEFAULT false NOT NULL,

    -- Notifications triggered by this alert
    notifications_sent integer DEFAULT 0,

    -- Suppression (for repeated alerts)
    is_suppressed boolean DEFAULT false NOT NULL,
    suppression_reason varchar(255),

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),

    -- Constraints
    CONSTRAINT alerts_alert_type_check CHECK (
        alert_type IN (
            'threshold_breach',
            'measure_failed',
            'job_failure',
            'sla_warning',
            'sla_breach',
            'validation_error',
            'file_processing_error',
            'system_health',
            'security_event',
            'integration_error',
            'submission_deadline',
            'data_anomaly'
        )
    ),

    CONSTRAINT alerts_severity_check CHECK (
        severity IN ('S0', 'S1', 'S2', 'S3')
    ),

    CONSTRAINT alerts_status_check CHECK (
        status IN ('active', 'acknowledged', 'resolved', 'auto_resolved', 'suppressed')
    ),

    CONSTRAINT alerts_source_type_check CHECK (
        source_type IS NULL OR source_type IN (
            'submission', 'file', 'measure', 'measure_result', 'runner',
            'databricks_job', 'integration', 'system'
        )
    )
);

COMMENT ON TABLE config.alerts IS
    'System-generated alerts for threshold breaches, job failures, SLA warnings, etc. Alerts trigger notifications but are separate entities.';

COMMENT ON COLUMN config.alerts.alert_type IS
    'Type of alert: threshold_breach, measure_failed, job_failure, sla_warning, validation_error, system_health, etc.';

COMMENT ON COLUMN config.alerts.severity IS
    'Alert severity using CMS format: S0 (Critical), S1 (High), S2 (Medium), S3 (Low).';

COMMENT ON COLUMN config.alerts.source_type IS
    'Type of entity that triggered the alert: submission, file, measure, runner, databricks_job, system.';

COMMENT ON COLUMN config.alerts.is_suppressed IS
    'True if alert is suppressed (e.g., repeated alerts within time window). Suppressed alerts do not trigger new notifications.';

-- Indexes
CREATE INDEX alerts_alert_type_idx ON config.alerts(alert_type);
CREATE INDEX alerts_severity_idx ON config.alerts(severity);
CREATE INDEX alerts_status_idx ON config.alerts(status);
CREATE INDEX alerts_ticket_id_idx ON config.alerts(ticket_id);
CREATE INDEX alerts_measure_result_id_idx ON config.alerts(measure_result_id);
CREATE INDEX alerts_source_idx ON config.alerts(source_type, source_id);
CREATE INDEX alerts_created_at_idx ON config.alerts(created_at DESC);

-- Composite indexes
CREATE INDEX alerts_type_severity_idx ON config.alerts(alert_type, severity);
CREATE INDEX alerts_status_created_idx ON config.alerts(status, created_at DESC);

-- Partial indexes
CREATE INDEX alerts_active_idx ON config.alerts(created_at DESC)
    WHERE status = 'active';

CREATE INDEX alerts_unacknowledged_idx ON config.alerts(severity, created_at DESC)
    WHERE status = 'active' AND acknowledged_at IS NULL;

-- ============================================================================
-- TABLE: config.state_configs
-- ============================================================================
-- Per-state configuration for T-MSIS submissions
-- Stores T-MSIS version, deadlines, quality targets, reporting settings

CREATE TABLE config.state_configs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- State identification
    state_code varchar(2) NOT NULL UNIQUE,
    state_name varchar(100) NOT NULL,

    -- CMS Region (1-10)
    cms_region varchar(5),

    -- T-MSIS version configuration
    tmsis_version varchar(20) NOT NULL DEFAULT '4.1.0',
    tmsis_version_effective_date date,

    -- Reporting settings
    reporting_frequency varchar(20) DEFAULT 'quarterly' NOT NULL,
    fiscal_year_start_month integer DEFAULT 10,

    -- Submission window settings
    submission_window_days integer DEFAULT 30,
    submission_deadline_day integer DEFAULT 10,
    submission_deadline_type varchar(20) DEFAULT 'fixed',

    -- Auto-lock settings
    auto_lock_enabled boolean DEFAULT true NOT NULL,
    auto_lock_days integer DEFAULT 14,

    -- Quality score targets
    quality_score_target numeric(5,2) DEFAULT 90.00,
    quality_score_warning numeric(5,2) DEFAULT 80.00,
    quality_score_critical numeric(5,2) DEFAULT 70.00,

    -- SLA settings
    sla_processing_hours integer DEFAULT 24,
    sla_resubmission_days integer DEFAULT 5,

    -- Contact settings stored as JSONB for flexibility
    -- (main contacts stored in state_contacts table)
    contact_settings jsonb,

    -- Additional state-specific settings
    settings jsonb,

    is_active boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255),

    -- Constraints
    CONSTRAINT state_configs_reporting_frequency_check CHECK (
        reporting_frequency IN ('monthly', 'quarterly')
    ),

    CONSTRAINT state_configs_deadline_type_check CHECK (
        submission_deadline_type IN ('fixed', 'custom')
    ),

    CONSTRAINT state_configs_fiscal_year_check CHECK (
        fiscal_year_start_month BETWEEN 1 AND 12
    ),

    CONSTRAINT state_configs_deadline_day_check CHECK (
        submission_deadline_day BETWEEN 1 AND 28
    ),

    CONSTRAINT state_configs_quality_targets_check CHECK (
        quality_score_critical <= quality_score_warning
        AND quality_score_warning <= quality_score_target
    )
);

COMMENT ON TABLE config.state_configs IS
    'Per-state T-MSIS configuration including version, deadlines, quality targets, and reporting settings.';

COMMENT ON COLUMN config.state_configs.cms_region IS
    'CMS Region (1-10) the state belongs to.';

COMMENT ON COLUMN config.state_configs.tmsis_version IS
    'T-MSIS specification version (e.g., 3.12.0, 4.1.0).';

COMMENT ON COLUMN config.state_configs.reporting_frequency IS
    'Data submission frequency: monthly or quarterly.';

COMMENT ON COLUMN config.state_configs.fiscal_year_start_month IS
    'Month fiscal year starts: 1=Jan (calendar), 7=Jul (state), 10=Oct (federal).';

COMMENT ON COLUMN config.state_configs.submission_deadline_day IS
    'Day of month submissions are due (1-28).';

COMMENT ON COLUMN config.state_configs.quality_score_target IS
    'Target quality score percentage displayed on dashboards.';

COMMENT ON COLUMN config.state_configs.settings IS
    'Additional state-specific settings as JSONB.';

-- Indexes
CREATE INDEX state_configs_state_code_idx ON config.state_configs(state_code);
CREATE INDEX state_configs_cms_region_idx ON config.state_configs(cms_region);
CREATE INDEX state_configs_is_active_idx ON config.state_configs(is_active) WHERE is_active = true;

-- ============================================================================
-- TABLE: config.state_file_types
-- ============================================================================
-- Junction table: which file types are enabled per state
-- Allows per-state configuration of file deadlines and requirements

CREATE TABLE config.state_file_types (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    state_config_id uuid NOT NULL REFERENCES config.state_configs(id) ON DELETE CASCADE,
    file_type_id uuid NOT NULL REFERENCES submissions.file_types(id) ON DELETE CASCADE,

    -- Per-state settings for this file type
    is_enabled boolean DEFAULT true NOT NULL,
    is_required boolean DEFAULT false NOT NULL,

    -- Deadline in days after period end
    deadline_days integer DEFAULT 45,

    -- Segment selection (which segments of this file type to submit)
    -- e.g., for ELG: ['CHIP', 'Medicaid'], for claims: ['IP', 'OT', 'LT', 'RX']
    enabled_segments text[],

    -- State-specific file type settings
    settings jsonb,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),

    -- Unique per state + file type
    CONSTRAINT state_file_types_state_file_key UNIQUE (state_config_id, file_type_id)
);

COMMENT ON TABLE config.state_file_types IS
    'Per-state file type configuration. Defines which file types are enabled, required, and their deadlines.';

COMMENT ON COLUMN config.state_file_types.deadline_days IS
    'Number of days after period end that this file type is due.';

COMMENT ON COLUMN config.state_file_types.enabled_segments IS
    'Array of segment codes enabled for this file type (state may not submit all segments).';

-- Indexes
CREATE INDEX state_file_types_state_config_id_idx ON config.state_file_types(state_config_id);
CREATE INDEX state_file_types_file_type_id_idx ON config.state_file_types(file_type_id);
CREATE INDEX state_file_types_is_enabled_idx ON config.state_file_types(is_enabled) WHERE is_enabled = true;

-- ============================================================================
-- TABLE: config.state_contacts
-- ============================================================================
-- Contact assignments per state
-- Links users to notification roles for a specific state

CREATE TABLE config.state_contacts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    state_config_id uuid NOT NULL REFERENCES config.state_configs(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Notification role
    notification_role varchar(50) NOT NULL,

    -- Primary contact for this role
    is_primary boolean DEFAULT false NOT NULL,

    -- Notification preferences
    email_enabled boolean DEFAULT true NOT NULL,
    sms_enabled boolean DEFAULT false NOT NULL,

    -- Which notification types this contact receives
    -- Array of notification type codes
    notification_types text[],

    -- Active status
    is_active boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),

    -- Constraints
    CONSTRAINT state_contacts_role_check CHECK (
        notification_role IN (
            'tmsis_coordinator',
            'data_quality_lead',
            'submission_manager',
            'backup_contact',
            'cms_liaison',
            'technical_lead',
            'executive_sponsor'
        )
    ),

    -- Unique per state + user + role
    CONSTRAINT state_contacts_state_user_role_key UNIQUE (state_config_id, user_id, notification_role)
);

COMMENT ON TABLE config.state_contacts IS
    'Contact assignments per state. Links users to notification roles with per-contact notification preferences.';

COMMENT ON COLUMN config.state_contacts.notification_role IS
    'Role for notifications: tmsis_coordinator, data_quality_lead, submission_manager, backup_contact, etc.';

COMMENT ON COLUMN config.state_contacts.notification_types IS
    'Array of notification types this contact receives (e.g., submission_complete, measure_failed).';

-- Indexes
CREATE INDEX state_contacts_state_config_id_idx ON config.state_contacts(state_config_id);
CREATE INDEX state_contacts_user_id_idx ON config.state_contacts(user_id);
CREATE INDEX state_contacts_role_idx ON config.state_contacts(notification_role);
CREATE INDEX state_contacts_is_primary_idx ON config.state_contacts(is_primary) WHERE is_primary = true;
CREATE INDEX state_contacts_is_active_idx ON config.state_contacts(is_active) WHERE is_active = true;

-- ============================================================================
-- TABLE: config.notification_templates
-- ============================================================================
-- Notification templates for different event types
-- Supports multiple channels (email, in_app, teams, slack)
-- Templates use variable substitution: {{variable_name}}

CREATE TABLE config.notification_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Template identification
    template_code varchar(100) NOT NULL UNIQUE,
    name varchar(255) NOT NULL,
    description text,

    -- Event type this template handles
    event_type varchar(50) NOT NULL,

    -- Channel-specific templates
    channel varchar(20) NOT NULL,

    -- Template content
    subject_template varchar(500),              -- For email/teams
    body_template text NOT NULL,                -- Main content (supports markdown)
    body_html_template text,                    -- HTML version for email

    -- Available variables for this template
    -- [{name: "ticket_number", type: "string", description: "..."}, ...]
    available_variables jsonb,

    -- Default settings
    default_priority varchar(20) DEFAULT 'normal',
    default_enabled boolean DEFAULT true NOT NULL,

    -- Versioning
    version integer DEFAULT 1 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255),

    -- Constraints
    CONSTRAINT notification_templates_event_type_check CHECK (
        event_type IN (
            'submission_created',
            'submission_completed',
            'submission_failed',
            'file_uploaded',
            'file_validated',
            'dq_run_started',
            'dq_run_completed',
            'measure_failed',
            'measure_flagged',
            'incident_created',
            'incident_assigned',
            'incident_resolved',
            'change_request_submitted',
            'change_request_approved',
            'change_request_rejected',
            'approval_required',
            'system_alert',
            'threshold_breach'
        )
    ),

    CONSTRAINT notification_templates_channel_check CHECK (
        channel IN ('email', 'in_app', 'teams', 'slack')
    ),

    CONSTRAINT notification_templates_priority_check CHECK (
        default_priority IN ('low', 'normal', 'high', 'urgent')
    ),

    -- Unique per event type + channel + version
    CONSTRAINT notification_templates_event_channel_key UNIQUE (event_type, channel, version)
);

COMMENT ON TABLE config.notification_templates IS
    'Notification templates for different event types. Supports email, in-app, Teams, and Slack channels with variable substitution.';

COMMENT ON COLUMN config.notification_templates.template_code IS
    'Unique template identifier (e.g., submission_completed_email, measure_failed_teams).';

COMMENT ON COLUMN config.notification_templates.event_type IS
    'Event that triggers this notification: submission_*, dq_*, incident_*, change_request_*, etc.';

COMMENT ON COLUMN config.notification_templates.channel IS
    'Delivery channel: email, in_app (UI notifications), teams (Microsoft Teams), slack.';

COMMENT ON COLUMN config.notification_templates.body_template IS
    'Template body with {{variable}} placeholders. Supports markdown for in_app and teams.';

COMMENT ON COLUMN config.notification_templates.available_variables IS
    'JSONB array of variables that can be used in this template. Documented for template editors.';

-- Indexes
CREATE INDEX notification_templates_code_idx ON config.notification_templates(template_code);
CREATE INDEX notification_templates_event_type_idx ON config.notification_templates(event_type);
CREATE INDEX notification_templates_channel_idx ON config.notification_templates(channel);
CREATE INDEX notification_templates_is_active_idx ON config.notification_templates(is_active) WHERE is_active = true;

-- Composite index for template lookup
CREATE INDEX notification_templates_event_channel_idx ON config.notification_templates(event_type, channel)
    WHERE is_active = true;

-- ============================================================================
-- TABLE: config.notifications
-- ============================================================================
-- Notification instances sent to users
-- Each row represents one notification delivered (or pending delivery)
-- Supports retry logic and delivery tracking

CREATE TABLE config.notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Template used (optional - for templated notifications)
    template_id uuid REFERENCES config.notification_templates(id),

    -- Recipient
    user_id uuid REFERENCES auth.users(id),
    recipient_email varchar(255),              -- For external recipients or email delivery
    recipient_channel_id varchar(255),         -- Teams/Slack channel ID if not user-specific

    -- Notification content (can be from template or custom)
    channel varchar(20) NOT NULL,
    subject varchar(500),
    body text NOT NULL,
    body_html text,

    -- Event context
    event_type varchar(50) NOT NULL,
    event_data jsonb,                          -- Event-specific data used for rendering

    -- Entity reference (what triggered this notification)
    entity_type varchar(50),
    entity_id uuid,

    -- Priority and status
    priority varchar(20) DEFAULT 'normal' NOT NULL,
    status varchar(20) DEFAULT 'pending' NOT NULL,

    -- Delivery tracking
    scheduled_at timestamptz DEFAULT now(),
    sent_at timestamptz,
    delivered_at timestamptz,
    read_at timestamptz,

    -- Retry handling
    retry_count integer DEFAULT 0 NOT NULL,
    max_retries integer DEFAULT 3 NOT NULL,
    last_error text,
    next_retry_at timestamptz,

    -- External delivery reference (message ID from email service, Teams, etc.)
    external_message_id varchar(255),

    -- User interaction
    is_read boolean DEFAULT false NOT NULL,
    is_dismissed boolean DEFAULT false NOT NULL,
    dismissed_at timestamptz,

    -- For grouped notifications (e.g., digest)
    batch_id uuid,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),

    -- Constraints
    CONSTRAINT notifications_channel_check CHECK (
        channel IN ('email', 'in_app', 'teams', 'slack')
    ),

    CONSTRAINT notifications_priority_check CHECK (
        priority IN ('low', 'normal', 'high', 'urgent')
    ),

    CONSTRAINT notifications_status_check CHECK (
        status IN ('pending', 'queued', 'sending', 'sent', 'delivered', 'failed', 'cancelled')
    ),

    CONSTRAINT notifications_event_type_check CHECK (
        event_type IN (
            'submission_created',
            'submission_completed',
            'submission_failed',
            'file_uploaded',
            'file_validated',
            'dq_run_started',
            'dq_run_completed',
            'measure_failed',
            'measure_flagged',
            'incident_created',
            'incident_assigned',
            'incident_resolved',
            'change_request_submitted',
            'change_request_approved',
            'change_request_rejected',
            'approval_required',
            'system_alert',
            'threshold_breach'
        )
    )
);

COMMENT ON TABLE config.notifications IS
    'Notification instances sent to users. Tracks delivery status, retries, and user interactions.';

COMMENT ON COLUMN config.notifications.template_id IS
    'Reference to notification_templates if this notification was generated from a template.';

COMMENT ON COLUMN config.notifications.user_id IS
    'Recipient user. NULL for channel-wide notifications (e.g., Teams channel posts).';

COMMENT ON COLUMN config.notifications.event_data IS
    'JSONB containing event-specific data. Used for template variable substitution.';

COMMENT ON COLUMN config.notifications.entity_type IS
    'Type of entity that triggered this notification: submission, incident, change_request, etc.';

COMMENT ON COLUMN config.notifications.external_message_id IS
    'Message ID from delivery service (SendGrid message ID, Teams message ID, etc.) for tracking.';

COMMENT ON COLUMN config.notifications.batch_id IS
    'Groups related notifications for digest/batch delivery.';

-- Indexes
CREATE INDEX notifications_user_id_idx ON config.notifications(user_id);
CREATE INDEX notifications_template_id_idx ON config.notifications(template_id);
CREATE INDEX notifications_channel_idx ON config.notifications(channel);
CREATE INDEX notifications_event_type_idx ON config.notifications(event_type);
CREATE INDEX notifications_status_idx ON config.notifications(status);
CREATE INDEX notifications_priority_idx ON config.notifications(priority);
CREATE INDEX notifications_entity_idx ON config.notifications(entity_type, entity_id);
CREATE INDEX notifications_created_at_idx ON config.notifications(created_at DESC);
CREATE INDEX notifications_scheduled_at_idx ON config.notifications(scheduled_at);

-- Composite indexes
CREATE INDEX notifications_user_status_idx ON config.notifications(user_id, status);
CREATE INDEX notifications_user_unread_idx ON config.notifications(user_id, created_at DESC)
    WHERE is_read = false AND is_dismissed = false;

-- Partial indexes
CREATE INDEX notifications_pending_idx ON config.notifications(scheduled_at)
    WHERE status IN ('pending', 'queued');

CREATE INDEX notifications_retry_idx ON config.notifications(next_retry_at)
    WHERE status = 'failed' AND retry_count < max_retries;

CREATE INDEX notifications_in_app_unread_idx ON config.notifications(user_id, created_at DESC)
    WHERE channel = 'in_app' AND is_read = false AND status = 'delivered';

-- ============================================================================
-- TABLE: config.notification_preferences
-- ============================================================================
-- User notification preferences per event type and channel
-- Allows users to opt-in/out of specific notifications

CREATE TABLE config.notification_preferences (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- What type of event
    event_type varchar(50) NOT NULL,

    -- Channel preference
    channel varchar(20) NOT NULL,

    -- Enable/disable
    is_enabled boolean DEFAULT true NOT NULL,

    -- Delivery preferences
    -- immediate: send right away
    -- digest: bundle into periodic digest
    -- quiet_hours: respect quiet hours
    delivery_mode varchar(20) DEFAULT 'immediate' NOT NULL,

    -- Quiet hours (user's local time)
    quiet_hours_start time,                    -- e.g., 22:00
    quiet_hours_end time,                      -- e.g., 08:00

    -- Digest preferences (if delivery_mode = 'digest')
    digest_frequency varchar(20),              -- hourly, daily, weekly
    digest_time time,                          -- Preferred time for daily/weekly digest

    -- Minimum severity to notify (for DQ-related events)
    min_severity varchar(10),                  -- S0, S1, S2, S3

    -- Filter conditions (advanced filtering)
    -- e.g., {"state_codes": ["NC", "CA"], "only_assigned_to_me": true}
    filter_conditions jsonb,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),

    -- Constraints
    CONSTRAINT notification_preferences_event_type_check CHECK (
        event_type IN (
            'submission_created',
            'submission_completed',
            'submission_failed',
            'file_uploaded',
            'file_validated',
            'dq_run_started',
            'dq_run_completed',
            'measure_failed',
            'measure_flagged',
            'incident_created',
            'incident_assigned',
            'incident_resolved',
            'change_request_submitted',
            'change_request_approved',
            'change_request_rejected',
            'approval_required',
            'system_alert',
            'threshold_breach',
            'all'  -- Catch-all for global preferences
        )
    ),

    CONSTRAINT notification_preferences_channel_check CHECK (
        channel IN ('email', 'in_app', 'teams', 'slack', 'all')
    ),

    CONSTRAINT notification_preferences_delivery_mode_check CHECK (
        delivery_mode IN ('immediate', 'digest', 'quiet_hours')
    ),

    CONSTRAINT notification_preferences_digest_frequency_check CHECK (
        digest_frequency IS NULL OR digest_frequency IN ('hourly', 'daily', 'weekly')
    ),

    CONSTRAINT notification_preferences_min_severity_check CHECK (
        min_severity IS NULL OR min_severity IN ('S0', 'S1', 'S2', 'S3')
    ),

    -- Unique per user + event + channel
    CONSTRAINT notification_preferences_user_event_channel_key UNIQUE (user_id, event_type, channel)
);

COMMENT ON TABLE config.notification_preferences IS
    'User notification preferences per event type and channel. Allows opt-in/out, delivery mode, and filtering.';

COMMENT ON COLUMN config.notification_preferences.event_type IS
    'Event type to configure. Use "all" for global default preferences.';

COMMENT ON COLUMN config.notification_preferences.channel IS
    'Notification channel. Use "all" for channel-wide preferences.';

COMMENT ON COLUMN config.notification_preferences.delivery_mode IS
    'How to deliver: immediate (right away), digest (bundled), quiet_hours (respect quiet hours).';

COMMENT ON COLUMN config.notification_preferences.min_severity IS
    'For DQ events, minimum severity level to notify. E.g., S1 means only notify for S0 and S1.';

COMMENT ON COLUMN config.notification_preferences.filter_conditions IS
    'JSONB for advanced filtering. E.g., only notify for specific states or when assigned to me.';

-- Indexes
CREATE INDEX notification_preferences_user_id_idx ON config.notification_preferences(user_id);
CREATE INDEX notification_preferences_event_type_idx ON config.notification_preferences(event_type);
CREATE INDEX notification_preferences_channel_idx ON config.notification_preferences(channel);
CREATE INDEX notification_preferences_is_enabled_idx ON config.notification_preferences(is_enabled);

-- Composite index for preference lookup
CREATE INDEX notification_preferences_lookup_idx ON config.notification_preferences(user_id, event_type, channel);

-- Partial index for enabled preferences
CREATE INDEX notification_preferences_enabled_idx ON config.notification_preferences(user_id, event_type)
    WHERE is_enabled = true;

-- ============================================================================
-- TABLE: config.change_requests
-- ============================================================================
-- Approval workflow for configuration changes
-- Supports changes to measures, thresholds, state configs, and other entities

CREATE TABLE config.change_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Change request identification
    request_number varchar(50) NOT NULL UNIQUE,

    -- What is being changed
    entity_type varchar(50) NOT NULL,     -- measure, threshold, state_config, file_type, runner, etc.
    entity_id uuid,                        -- ID of existing entity (NULL for new entities)
    entity_name varchar(255),              -- Display name for reference

    -- Change details
    change_type varchar(20) NOT NULL,     -- create, update, delete, bulk_update
    title varchar(255) NOT NULL,
    description text,
    justification text,                    -- Business justification for the change

    -- The actual changes (stored as JSONB)
    current_values jsonb,                  -- Snapshot of current state (for updates/deletes)
    proposed_values jsonb NOT NULL,        -- Proposed new values
    changed_fields text[],                 -- List of fields being changed

    -- Workflow status
    status varchar(20) NOT NULL DEFAULT 'draft',
    priority varchar(20) DEFAULT 'normal',

    -- Requestor
    requested_by uuid NOT NULL REFERENCES auth.users(id),
    requested_at timestamptz DEFAULT now(),

    -- Submission for review
    submitted_at timestamptz,

    -- Approval tracking
    requires_approval_count integer DEFAULT 1,
    current_approval_count integer DEFAULT 0,
    approval_due_date date,

    -- Final resolution
    resolved_by uuid REFERENCES auth.users(id),
    resolved_at timestamptz,
    resolution varchar(20),               -- approved, rejected, cancelled, auto_approved
    resolution_notes text,

    -- If approved, when changes were applied
    applied_at timestamptz,
    applied_by uuid REFERENCES auth.users(id),

    -- Link to external ticket if needed
    external_ticket_id varchar(100),
    external_ticket_url varchar(500),

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255),

    -- Constraints
    CONSTRAINT change_requests_entity_type_check CHECK (
        entity_type IN ('measure', 'threshold', 'state_config', 'file_type', 'runner', 'runner_measure', 'oba_category', 'role', 'permission', 'integration', 'system_setting')
    ),

    CONSTRAINT change_requests_change_type_check CHECK (
        change_type IN ('create', 'update', 'delete', 'bulk_update')
    ),

    CONSTRAINT change_requests_status_check CHECK (
        status IN ('draft', 'pending_review', 'in_review', 'approved', 'rejected', 'cancelled', 'applied')
    ),

    CONSTRAINT change_requests_priority_check CHECK (
        priority IN ('low', 'normal', 'high', 'urgent')
    ),

    CONSTRAINT change_requests_resolution_check CHECK (
        resolution IS NULL OR resolution IN ('approved', 'rejected', 'cancelled', 'auto_approved')
    )
);

COMMENT ON TABLE config.change_requests IS
    'Approval workflow for configuration changes. Tracks requests to modify measures, thresholds, state configs, and other entities.';

COMMENT ON COLUMN config.change_requests.request_number IS
    'Unique change request number (e.g., CR-2026-0001).';

COMMENT ON COLUMN config.change_requests.entity_type IS
    'Type of entity being changed: measure, threshold, state_config, file_type, runner, etc.';

COMMENT ON COLUMN config.change_requests.current_values IS
    'Snapshot of entity current state before change. NULL for create operations.';

COMMENT ON COLUMN config.change_requests.proposed_values IS
    'JSONB containing the proposed new values for the entity.';

COMMENT ON COLUMN config.change_requests.changed_fields IS
    'Array of field names being modified (for easy display of what changed).';

COMMENT ON COLUMN config.change_requests.requires_approval_count IS
    'Number of approvals required before change can be applied.';

COMMENT ON COLUMN config.change_requests.resolution IS
    'Final resolution: approved, rejected, cancelled, or auto_approved (for low-risk changes).';

-- Indexes
CREATE INDEX change_requests_request_number_idx ON config.change_requests(request_number);
CREATE INDEX change_requests_entity_type_idx ON config.change_requests(entity_type);
CREATE INDEX change_requests_entity_id_idx ON config.change_requests(entity_id);
CREATE INDEX change_requests_status_idx ON config.change_requests(status);
CREATE INDEX change_requests_requested_by_idx ON config.change_requests(requested_by);
CREATE INDEX change_requests_requested_at_idx ON config.change_requests(requested_at DESC);
CREATE INDEX change_requests_priority_idx ON config.change_requests(priority);

-- Composite indexes
CREATE INDEX change_requests_entity_idx ON config.change_requests(entity_type, entity_id);
CREATE INDEX change_requests_status_priority_idx ON config.change_requests(status, priority);

-- Partial indexes
CREATE INDEX change_requests_pending_idx ON config.change_requests(requested_at DESC)
    WHERE status IN ('draft', 'pending_review', 'in_review');

CREATE INDEX change_requests_needs_approval_idx ON config.change_requests(approval_due_date)
    WHERE status = 'pending_review';

-- ============================================================================
-- TABLE: config.change_request_approvals
-- ============================================================================
-- Individual approval records for change requests
-- Supports multi-approver workflows

CREATE TABLE config.change_request_approvals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    change_request_id uuid NOT NULL REFERENCES config.change_requests(id) ON DELETE CASCADE,

    -- Approver
    approver_id uuid NOT NULL REFERENCES auth.users(id),
    approver_role varchar(50),            -- Role at time of approval (for audit)

    -- Approval decision
    decision varchar(20) NOT NULL,
    decision_at timestamptz DEFAULT now() NOT NULL,
    comments text,

    -- Delegation (if someone approved on behalf of another)
    delegated_from uuid REFERENCES auth.users(id),

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,

    -- Constraints
    CONSTRAINT change_request_approvals_decision_check CHECK (
        decision IN ('approved', 'rejected', 'abstained', 'request_changes')
    ),

    -- One decision per approver per request
    CONSTRAINT change_request_approvals_approver_key UNIQUE (change_request_id, approver_id)
);

COMMENT ON TABLE config.change_request_approvals IS
    'Individual approval/rejection records for change requests. Supports multi-approver workflows.';

COMMENT ON COLUMN config.change_request_approvals.decision IS
    'Approval decision: approved, rejected, abstained, or request_changes.';

COMMENT ON COLUMN config.change_request_approvals.delegated_from IS
    'If approval was delegated, the original approver who delegated.';

-- Indexes
CREATE INDEX change_request_approvals_request_id_idx ON config.change_request_approvals(change_request_id);
CREATE INDEX change_request_approvals_approver_id_idx ON config.change_request_approvals(approver_id);
CREATE INDEX change_request_approvals_decision_idx ON config.change_request_approvals(decision);
CREATE INDEX change_request_approvals_decision_at_idx ON config.change_request_approvals(decision_at DESC);

-- ============================================================================
-- TABLE: config.change_request_comments
-- ============================================================================
-- Discussion thread for change requests

CREATE TABLE config.change_request_comments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    change_request_id uuid NOT NULL REFERENCES config.change_requests(id) ON DELETE CASCADE,

    -- Author
    author_id uuid NOT NULL REFERENCES auth.users(id),

    -- Comment content
    content text NOT NULL,

    -- Reply threading
    parent_comment_id uuid REFERENCES config.change_request_comments(id),

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    is_edited boolean DEFAULT false NOT NULL
);

COMMENT ON TABLE config.change_request_comments IS
    'Discussion comments on change requests. Supports threaded replies.';

-- Indexes
CREATE INDEX change_request_comments_request_id_idx ON config.change_request_comments(change_request_id);
CREATE INDEX change_request_comments_author_id_idx ON config.change_request_comments(author_id);
CREATE INDEX change_request_comments_parent_idx ON config.change_request_comments(parent_comment_id);
CREATE INDEX change_request_comments_created_at_idx ON config.change_request_comments(created_at DESC);
