# TORQE MVP Database Documentation

## T-MSIS Outcome Review & Compliance Hub

---

## Table of Contents
1. [Overview](#overview)
2. [Database Schemas](#database-schemas)
3. [Entity Relationship Diagram](#entity-relationship-diagram)
4. [Core Schema Tables](#core-schema-tables)
5. [Config Schema Tables](#config-schema-tables)
6. [Audit Schema Tables](#audit-schema-tables)
7. [Key Relationships](#key-relationships)
8. [Mock Data Reference](#mock-data-reference)

---

## Overview

The TORQE database is a PostgreSQL database designed to support T-MSIS (Transformed Medicaid Statistical Information System) data quality management and compliance tracking. It consists of 5 schemas with over 50 tables supporting:

- User authentication (Azure Entra ID integration)
- Role-based access control (RBAC)
- T-MSIS file submission tracking
- Data quality (DQ) measure validation
- Incident management with external ticketing integration
- Comprehensive audit logging

---

## Database Schemas

| Schema | Purpose |
|--------|---------|
| `core` | Main application data - users, submissions, files, DQ results, incidents |
| `config` | Configuration - RBAC, UI settings, integrations, workflow |
| `audit` | Audit logs - login, security, API access, data changes |
| `analytics` | Analytics and reporting tables |
| `staging` | ETL staging area for file processing |

---

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    TORQE DATABASE ERD                                            │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘

╔═══════════════════════════════════════════════════════════════════════════════════════════════════╗
║                                    AUTHENTICATION & RBAC                                           ║
╠═══════════════════════════════════════════════════════════════════════════════════════════════════╣
║                                                                                                    ║
║   ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐                     ║
║   │   core.roles    │         │  core.users     │         │ core.permissions│                     ║
║   ├─────────────────┤         ├─────────────────┤         ├─────────────────┤                     ║
║   │ id (PK)         │◄───────┐│ id (PK)         │         │ id (PK)         │                     ║
║   │ name            │        ││ email           │         │ code            │                     ║
║   │ description     │        ││ password_hash   │         │ name            │                     ║
║   │ is_super_user   │        ││ full_name       │         │ category        │                     ║
║   └─────────────────┘        ││ role_id (FK)────┘         └────────┬────────┘                     ║
║          │                   ││ entra_id        │                  │                              ║
║          │                   ││ entra_object_id │                  │                              ║
║          │                   ││ auth_provider   │                  ▼                              ║
║          │                   ││ is_active       │         ┌─────────────────┐                     ║
║          │                   │└─────────────────┘         │core.role_       │                     ║
║          │                   │        │                   │  permissions    │                     ║
║          │                   │        │                   ├─────────────────┤                     ║
║          │                   │        │                   │ role_id (FK)────┼───────┐             ║
║          │                   │        ▼                   │ permission_id   │◄──────┘             ║
║          │                   │ ┌─────────────────┐        │ access_level    │                     ║
║          │                   │ │core.user_       │        └─────────────────┘                     ║
║          │                   │ │   sessions      │                                                ║
║          │                   │ ├─────────────────┤                                                ║
║          │                   └►│ user_id (FK)    │                                                ║
║          │                     │ session_token   │                                                ║
║          │                     │ expires_at      │                                                ║
║          │                     └─────────────────┘                                                ║
║          │                                                                                        ║
║          │    ┌─────────────────┐         ┌─────────────────┐                                    ║
║          │    │core.entra_groups│         │core.user_entra_ │                                    ║
║          │    ├─────────────────┤         │    groups       │                                    ║
║          │    │ id (PK)         │◄────────┼─entra_group_id  │                                    ║
║          │    │ entra_group_id  │         │ user_id (FK)────┼────────────────────────────┐       ║
║          │    │ display_name    │         └─────────────────┘                            │       ║
║          │    └────────┬────────┘                                                        │       ║
║          │             │                                                                 │       ║
║          │             ▼                                                                 │       ║
║          │    ┌─────────────────┐                                                        │       ║
║          └────┤core.entra_group_│                                                        │       ║
║               │  role_mappings  │                                                        │       ║
║               ├─────────────────┤                                                        │       ║
║               │ entra_group_id  │                                                        │       ║
║               │ role_id (FK)    │                                                        │       ║
║               └─────────────────┘                                                        │       ║
║                                                                                          │       ║
╚══════════════════════════════════════════════════════════════════════════════════════════╩═══════╝


╔═══════════════════════════════════════════════════════════════════════════════════════════════════╗
║                                    SUBMISSIONS & FILES                                             ║
╠═══════════════════════════════════════════════════════════════════════════════════════════════════╣
║                                                                                                    ║
║   ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐                     ║
║   │core.submission_ │         │  core.tickets   │         │  core.files     │                     ║
║   │     groups      │         ├─────────────────┤         ├─────────────────┤                     ║
║   ├─────────────────┤         │ id (PK)         │◄───────┐│ id (PK)         │                     ║
║   │ id (PK)         │◄───────┐│ ticket_number   │        ││ ticket_id (FK)──┘                     ║
║   │ group_key       │        ││ submission_     │        ││ file_type_id(FK)──┐                   ║
║   │ state_code      │        ││   group_id (FK)─┘        ││ original_filename │                   ║
║   │ period_year     │        ││ state_code      │        ││ blob_uri         │                    ║
║   │ period_month    │        ││ reporting_period│        ││ file_size        │                    ║
║   │ environment     │        ││ environment     │        ││ status           │                    ║
║   │ (P/T)           │        ││ status          │        ││ record_count     │                    ║
║   └─────────────────┘        ││ quality_score   │        │└─────────────────┘                     ║
║                              ││ total_measures  │        │         │                              ║
║   ┌─────────────────┐        ││ passed_measures │        │         │                              ║
║   │core.file_types  │        ││ failed_measures │        │         ▼                              ║
║   ├─────────────────┤        ││ submitted_by────┼────────┼─►(users)                               ║
║   │ id (PK)         │◄───────┼┤                 │        │ ┌─────────────────┐                    ║
║   │ code (ELG,PRV,  │        │└─────────────────┘        │ │core.validation_ │                    ║
║   │  COT,CRX,etc)   │        │         │                 │ │    results      │                    ║
║   │ entity_code     │        │         │                 │ ├─────────────────┤                    ║
║   │ name            │        │         ▼                 │ │ file_id (FK)────┼────────────────┐   ║
║   │ full_name       │        │ ┌─────────────────┐       │ │ stage_id (FK)   │                │   ║
║   └─────────────────┘        │ │  core.job_runs  │       │ │ status          │                │   ║
║                              │ ├─────────────────┤       │ │ checks_passed   │                │   ║
║                              │ │ id (PK)         │       │ │ checks_failed   │                │   ║
║                              │ │ ticket_id (FK)──┘       │ └─────────────────┘                │   ║
║                              │ │ run_number      │       │                                    │   ║
║                              │ │ status          │       │                                    │   ║
║                              │ │ started_at      │       │                                    │   ║
║                              │ │ completed_at    │       │                                    │   ║
║                              │ └────────┬────────┘       │                                    │   ║
║                              │          │                │                                    │   ║
║                              │          ▼                │                                    │   ║
║                              │ ┌─────────────────┐       │                                    │   ║
║                              │ │core.staging_    │       │                                    │   ║
║                              │ │  load_batches   │       │                                    │   ║
║                              │ ├─────────────────┤       │                                    │   ║
║                              │ │ job_run_id (FK) │       │                                    │   ║
║                              │ │ file_id (FK)────┼───────┘                                    │   ║
║                              │ │ records_loaded  │                                            │   ║
║                              │ └─────────────────┘                                            │   ║
║                              │                                                                │   ║
╚══════════════════════════════╩════════════════════════════════════════════════════════════════╩═══╝


╔═══════════════════════════════════════════════════════════════════════════════════════════════════╗
║                                    DQ RULES & MEASURE RESULTS                                      ║
╠═══════════════════════════════════════════════════════════════════════════════════════════════════╣
║                                                                                                    ║
║   ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐                     ║
║   │core.dq_         │         │  core.dq_rules  │         │core.dq_measure_ │                     ║
║   │  categories     │         ├─────────────────┤         │    results      │                     ║
║   ├─────────────────┤         │ id (PK)         │◄───────┐├─────────────────┤                     ║
║   │ id (PK)         │◄───────┐│ rule_id (ELG001)│        ││ id (PK)         │                     ║
║   │ code            │        ││ category_id(FK)─┘        ││ job_run_id (FK) │                     ║
║   │ name            │        ││ file_type_id(FK)──┐      ││ rule_id (FK)────┘                     ║
║   └─────────────────┘        ││ oba_category_id│  │      ││ numerator       │                     ║
║                              ││ name           │  │      ││ denominator     │                     ║
║   ┌─────────────────┐        ││ severity       │  │      ││ measure_value   │                     ║
║   │core.oba_        │        ││ threshold_min  │  │      ││ status          │                     ║
║   │  categories     │◄───────┼┤ threshold_max  │  │      ││ errant_count    │                     ║
║   ├─────────────────┤        │└────────┬───────┘  │      │└────────┬────────┘                     ║
║   │ id (PK)         │        │         │          │      │         │                              ║
║   │ name            │        │         │          │      │         │                              ║
║   │ (Eligibility,   │        │         ▼          │      │         ▼                              ║
║   │  Provider,      │        │ ┌─────────────────┐│      │ ┌─────────────────┐                    ║
║   │  Claims, etc)   │        │ │core.dq_rule_    ││      │ │core.errant_     │                    ║
║   └─────────────────┘        │ │ specifications  ││      │ │    records      │                    ║
║                              │ ├─────────────────┤│      │ ├─────────────────┤                    ║
║                              │ │ rule_id (FK)    ││      │ │ measure_result_ │                    ║
║                              │ │ step_number     ││      │ │   id (FK)       │                    ║
║                              │ │ description     ││      │ │ record_key      │                    ║
║                              │ └─────────────────┘│      │ │ failed_field    │                    ║
║                              │                    │      │ │ failed_value    │                    ║
║                              │                    │      │ │ failure_reason  │                    ║
║                              │ ┌─────────────────┐│      │ │ context_fields  │                    ║
║                              │ │core.validation_ ││      │ └─────────────────┘                    ║
║                              │ │    stages       ││      │                                        ║
║                              │ ├─────────────────┤│      │                                        ║
║                              │ │ id (PK)         ││      │                                        ║
║                              │ │ code            ││      │                                        ║
║                              │ │ stage_order     ││      │                                        ║
║                              │ │ is_blocking     ││      │                                        ║
║                              │ └────────┬────────┘│      │                                        ║
║                              │          │         │      │                                        ║
║                              │          ▼         ▼      │                                        ║
║                              │ ┌─────────────────────┐   │                                        ║
║                              │ │core.validation_rules│   │                                        ║
║                              │ ├─────────────────────┤   │                                        ║
║                              │ │ stage_id (FK)       │   │                                        ║
║                              │ │ file_type_id (FK)───┘   │                                        ║
║                              │ │ rule_code             │ │                                        ║
║                              │ │ severity              │ │                                        ║
║                              │ └─────────────────────┘   │                                        ║
║                              │                           │                                        ║
╚══════════════════════════════╩═══════════════════════════╩════════════════════════════════════════╝


╔═══════════════════════════════════════════════════════════════════════════════════════════════════╗
║                                    INCIDENTS & INTEGRATIONS                                        ║
╠═══════════════════════════════════════════════════════════════════════════════════════════════════╣
║                                                                                                    ║
║   ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐                     ║
║   │config.          │         │ core.incidents  │         │core.incident_   │                     ║
║   │integration_     │         ├─────────────────┤         │   comments      │                     ║
║   │  settings       │         │ id (PK)         │◄───────┐├─────────────────┤                     ║
║   ├─────────────────┤         │ incident_number │        ││ incident_id(FK) │                     ║
║   │ id (PK)         │◄───────┐│ (INC-2024-0001) │        ││ content         │                     ║
║   │ integration_type│        ││ external_id     │        ││ is_internal     │                     ║
║   │ (jira,snow)     │        ││ external_key    │        ││ author_id (FK)  │                     ║
║   │ base_url        │        ││ external_url    │        │└─────────────────┘                     ║
║   │ auth_type       │        ││ integration_id──┘        │                                        ║
║   │ project_key     │        ││ ticket_id (FK)──────────►│(tickets)                               ║
║   │ sync_enabled    │        ││ measure_result_id(FK)───►│(dq_measure_results)                    ║
║   └─────────────────┘        ││ rule_id (FK)────────────►│(dq_rules)                              ║
║                              ││ title           │        │                                        ║
║                              ││ description     │        │ ┌─────────────────┐                    ║
║                              ││ category        │        │ │core.incident_   │                    ║
║                              ││ severity        │        │ │   history       │                    ║
║                              ││ status          │        │ ├─────────────────┤                    ║
║                              ││ assigned_to(FK)─┼────────┼►│ incident_id(FK) │                    ║
║                              ││ due_date        │        │ │ action          │                    ║
║                              ││ sla_breach      │        │ │ field_name      │                    ║
║                              ││ measure_id      │        │ │ old_value       │                    ║
║                              ││ file_type       │        │ │ new_value       │                    ║
║                              ││ errant_record_  │        │ └─────────────────┘                    ║
║                              ││   count         │        │                                        ║
║                              │└─────────────────┘        │ ┌─────────────────┐                    ║
║                              │                           │ │core.incident_   │                    ║
║                              │                           │ │  attachments    │                    ║
║                              │                           │ ├─────────────────┤                    ║
║                              │                           │ │ incident_id(FK) │                    ║
║                              │                           │ │ filename        │                    ║
║                              │                           │ │ storage_path    │                    ║
║                              │                           │ └─────────────────┘                    ║
║                              │                           │                                        ║
╚══════════════════════════════╩═══════════════════════════╩════════════════════════════════════════╝


╔═══════════════════════════════════════════════════════════════════════════════════════════════════╗
║                                    ALERTS & NOTIFICATIONS                                          ║
╠═══════════════════════════════════════════════════════════════════════════════════════════════════╣
║                                                                                                    ║
║   ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐                     ║
║   │  core.alerts    │         │core.notification│         │core.user_       │                     ║
║   ├─────────────────┤         │   _channels     │         │notification_    │                     ║
║   │ id (PK)         │         ├─────────────────┤         │  preferences    │                     ║
║   │ ticket_id (FK)  │         │ id (PK)         │◄───────┐├─────────────────┤                     ║
║   │ file_id (FK)    │         │ channel_type    │        ││ user_id (FK)    │                     ║
║   │ job_run_id (FK) │         │ (email,sms,     │        ││ channel_id (FK)─┘                     ║
║   │ alert_type      │         │  teams,slack)   │        ││ on_critical     │                     ║
║   │ severity        │         │ name            │        ││ on_high         │                     ║
║   │ title           │         │ configuration   │        ││ on_completed    │                     ║
║   │ message         │         │ is_enabled      │        ││ is_enabled      │                     ║
║   │ status          │         └────────┬────────┘        │└─────────────────┘                     ║
║   │ acknowledged_by │                  │                 │                                        ║
║   │ resolved_by     │                  ▼                 │                                        ║
║   └────────┬────────┘         ┌─────────────────┐        │                                        ║
║            │                  │core.notifications│       │                                        ║
║            │                  ├─────────────────┤        │                                        ║
║            └─────────────────►│ alert_id (FK)   │        │                                        ║
║                               │ channel_id (FK) │        │                                        ║
║                               │ recipient_user  │        │                                        ║
║                               │ subject         │        │                                        ║
║                               │ body            │        │                                        ║
║                               │ status          │        │                                        ║
║                               │ sent_at         │        │                                        ║
║                               └─────────────────┘        │                                        ║
║                                                          │                                        ║
╚══════════════════════════════════════════════════════════╩════════════════════════════════════════╝


╔═══════════════════════════════════════════════════════════════════════════════════════════════════╗
║                                    CONFIG: RBAC & UI                                               ║
╠═══════════════════════════════════════════════════════════════════════════════════════════════════╣
║                                                                                                    ║
║   ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐                     ║
║   │config.          │         │  config.pages   │         │config.page_tabs │                     ║
║   │  app_modules    │         ├─────────────────┤         ├─────────────────┤                     ║
║   ├─────────────────┤         │ id (PK)         │◄───────┐│ id (PK)         │                     ║
║   │ id (PK)         │◄───────┐│ module_id (FK)──┘        ││ page_id (FK)────┘                     ║
║   │ code            │        ││ code            │        ││ code            │                     ║
║   │ name            │        ││ route_path      │        ││ name            │                     ║
║   │ route_path      │        ││ parent_page_id  │        │└─────────────────┘                     ║
║   │ display_order   │        │└─────────────────┘        │                                        ║
║   └─────────────────┘        │         │                 │ ┌─────────────────┐                    ║
║                              │         │                 │ │config.role_     │                    ║
║   ┌─────────────────┐        │         ▼                 │ │  page_access    │                    ║
║   │config.ui_actions│        │ ┌─────────────────┐       │ ├─────────────────┤                    ║
║   ├─────────────────┤        │ │config.ui_       │       │ │ role_id (FK)    │                    ║
║   │ page_id (FK)    │        │ │  components     │       │ │ page_id (FK)    │                    ║
║   │ tab_id (FK)     │        │ ├─────────────────┤       │ │ can_view        │                    ║
║   │ code            │        │ │ page_id (FK)    │       │ │ can_create      │                    ║
║   │ action_type     │        │ │ tab_id (FK)     │       │ │ can_edit        │                    ║
║   │ confirmation_   │        │ │ component_type  │       │ │ can_delete      │                    ║
║   │   required      │        │ └─────────────────┘       │ │ can_export      │                    ║
║   └─────────────────┘        │                           │ └─────────────────┘                    ║
║                              │                           │                                        ║
║   ┌─────────────────┐        │                           │ ┌─────────────────┐                    ║
║   │config.role_     │        │                           │ │config.role_     │                    ║
║   │  data_scopes    │        │                           │ │  tab_access     │                    ║
║   ├─────────────────┤        │                           │ ├─────────────────┤                    ║
║   │ role_id (FK)    │        │                           │ │ role_id (FK)    │                    ║
║   │ entity_type     │        │                           │ │ tab_id (FK)     │                    ║
║   │ scope_type      │        │                           │ │ can_view        │                    ║
║   │ allowed_states  │        │                           │ │ can_edit        │                    ║
║   └─────────────────┘        │                           │ └─────────────────┘                    ║
║                              │                           │                                        ║
╚══════════════════════════════╩═══════════════════════════╩════════════════════════════════════════╝


╔═══════════════════════════════════════════════════════════════════════════════════════════════════╗
║                                    CONFIG: WORKFLOW                                                ║
╠═══════════════════════════════════════════════════════════════════════════════════════════════════╣
║                                                                                                    ║
║   ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐                     ║
║   │config.config_   │         │config.change_   │         │config.change_   │                     ║
║   │    owners       │         │   requests      │         │request_history  │                     ║
║   ├─────────────────┤         ├─────────────────┤         ├─────────────────┤                     ║
║   │ config_section  │◄───────┐│ id (PK)         │◄───────┐│ change_request_ │                     ║
║   │ owner_user_id   │        ││ config_section──┘        ││   id (FK)       │                     ║
║   │ is_primary      │        ││ config_key      │        ││ action          │                     ║
║   │ can_delegate    │        ││ current_value   │        ││ action_by (FK)  │                     ║
║   └─────────────────┘        ││ proposed_value  │        ││ old_status      │                     ║
║                              ││ change_summary  │        ││ new_status      │                     ║
║                              ││ requested_by(FK)│        │└─────────────────┘                     ║
║                              ││ status          │        │                                        ║
║                              ││ reviewed_by(FK) │        │ ┌─────────────────┐                    ║
║                              ││ applied_at      │        │ │config.config_   │                    ║
║                              │└─────────────────┘        │ │   versions      │                    ║
║                              │                           │ ├─────────────────┤                    ║
║                              │                           │ │ config_section  │                    ║
║                              │                           │ │ config_key      │                    ║
║                              │                           │ │ value           │                    ║
║                              │                           │ │ version_number  │                    ║
║                              │                           │ │ change_request_ │                    ║
║                              │                           │ │   id (FK)       │                    ║
║                              │                           │ │ is_current      │                    ║
║                              │                           │ └─────────────────┘                    ║
║                              │                           │                                        ║
╚══════════════════════════════╩═══════════════════════════╩════════════════════════════════════════╝
```

---

## Core Schema Tables

### Authentication & Users

#### `core.roles`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| name | VARCHAR(50) | Role name (Admin, Analyst, Submitter, Viewer) |
| description | TEXT | Role description |
| is_super_user | BOOLEAN | Super user flag |

#### `core.users`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| email | VARCHAR(255) | Unique email |
| password_hash | VARCHAR(255) | For local auth |
| full_name | VARCHAR(255) | Display name |
| role_id | UUID | FK to roles |
| entra_id | VARCHAR(255) | Azure Entra ID |
| entra_object_id | UUID | Entra object ID |
| auth_provider | VARCHAR(50) | 'local' or 'entra' |
| is_active | BOOLEAN | Account status |

#### `core.user_sessions`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | FK to users |
| session_token_hash | VARCHAR(255) | Hashed token |
| entra_access_token_hash | VARCHAR(255) | Entra token |
| ip_address | INET | Client IP |
| expires_at | TIMESTAMPTZ | Expiration |

### Reference Data

#### `core.file_types`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| code | VARCHAR(10) | ELG, PRV, COT, CRX, CLT, CIP, MCR, TPL |
| entity_code | CHAR(1) | Single character code |
| name | VARCHAR(50) | Short name |
| full_name | VARCHAR(255) | Full description |

**File Type Codes:**
| Code | Name | Description |
|------|------|-------------|
| ELG | Eligibility | Medicaid/CHIP eligibility records |
| PRV | Provider | Provider enrollment data |
| COT | Claims OT | Outpatient claims |
| CIP | Claims IP | Inpatient claims |
| CLT | Claims LT | Long-term care claims |
| CRX | Claims RX | Pharmacy claims |
| MCR | Managed Care | Managed care enrollment |
| TPL | TPL | Third party liability |

### Submissions

#### `core.submission_groups`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| group_key | VARCHAR(100) | Unique key (state-year-month-env) |
| state_code | VARCHAR(2) | State code (NC, TX, etc.) |
| period_year | INT | Reporting year |
| period_month | INT | Reporting month |
| environment | CHAR(1) | P=Production, T=Test |

#### `core.tickets`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| ticket_number | VARCHAR(50) | Display number (P-TX-202501-01) |
| submission_group_id | UUID | FK to submission_groups |
| state_code | VARCHAR(2) | State code |
| reporting_period_from | DATE | Start of period |
| environment | CHAR(1) | P=Production, T=Test |
| status | VARCHAR(50) | draft, submitted, validated, dq_complete, etc. |
| quality_score | DECIMAL(5,2) | Overall quality score |
| total_measures | INT | Total DQ measures |
| passed_measures | INT | Passed count |
| flagged_measures | INT | Near threshold count |
| failed_measures | INT | Failed count |
| submitted_by | UUID | FK to users |

**Ticket Statuses:**
| Status | Description |
|--------|-------------|
| draft | Initial creation |
| submitted | Files uploaded |
| validation_pending | Awaiting validation |
| validation_complete | Validation passed |
| dq_running | DQ checks in progress |
| dq_complete | DQ checks complete |
| approved | Final approval |
| rejected | Rejected submission |

#### `core.files`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| ticket_id | UUID | FK to tickets |
| file_type_id | UUID | FK to file_types |
| original_filename | VARCHAR(500) | Uploaded filename |
| blob_uri | TEXT | Azure blob storage URI |
| file_size | BIGINT | Size in bytes |
| status | VARCHAR(50) | uploaded, validated, processed |
| record_count | BIGINT | Number of records |
| header_content | TEXT | First line for validation |

### DQ Rules & Results

#### `core.dq_rules`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| rule_id | VARCHAR(50) | CMS rule ID (ELG001, PRV003) |
| category_id | UUID | FK to dq_categories |
| file_type_id | UUID | FK to file_types |
| oba_category_id | UUID | FK to oba_categories |
| name | VARCHAR(500) | Rule name |
| severity | VARCHAR(20) | Critical, High, Medium, Low |
| threshold_min | DECIMAL(5,2) | Minimum threshold (0-100) |
| threshold_max | DECIMAL(5,2) | Maximum threshold (0-100) |

#### `core.dq_measure_results`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| job_run_id | UUID | FK to job_runs |
| rule_id | UUID | FK to dq_rules |
| numerator | BIGINT | Records meeting criteria |
| denominator | BIGINT | Total eligible records |
| measure_value | DECIMAL(10,4) | Calculated percentage |
| status | VARCHAR(50) | passed, failed, flagged |
| errant_count | BIGINT | Count of failing records |

#### `core.errant_records`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| measure_result_id | UUID | FK to dq_measure_results |
| record_key | VARCHAR(500) | Record identifier |
| failed_field | VARCHAR(255) | Field that failed |
| failed_value | TEXT | Actual value |
| failure_reason | TEXT | Why it failed |
| context_fields | JSONB | Additional context |

### Incidents

#### `core.incidents`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| incident_number | VARCHAR(50) | Auto-generated (INC-2026-0001) |
| external_id | VARCHAR(255) | Jira/ServiceNow ID |
| external_key | VARCHAR(100) | JIRA-123 or INC0012345 |
| external_url | TEXT | Link to external ticket |
| integration_id | UUID | FK to integration_settings |
| ticket_id | UUID | FK to tickets |
| measure_result_id | UUID | FK to dq_measure_results |
| title | VARCHAR(500) | Incident title |
| category | VARCHAR(100) | data_quality, etl_issue, etc. |
| severity | VARCHAR(20) | Critical, High, Medium, Low |
| status | VARCHAR(50) | open, in_progress, resolved, etc. |
| assigned_to | UUID | FK to users |
| due_date | TIMESTAMPTZ | SLA due date |
| sla_breach | BOOLEAN | SLA breached flag |
| measure_id | VARCHAR(50) | e.g., ELG001 |
| file_type | VARCHAR(20) | e.g., ELG |
| errant_record_count | BIGINT | Affected records |

**Incident Statuses:**
| Status | Description |
|--------|-------------|
| open | New incident |
| in_progress | Being worked |
| pending | Waiting for info |
| resolved | Issue fixed |
| closed | Verified and closed |
| cancelled | Cancelled |

---

## Config Schema Tables

### RBAC Tables

#### `config.role_page_access`
| Column | Type | Description |
|--------|------|-------------|
| role_id | UUID | FK to roles |
| page_id | UUID | FK to pages |
| can_view | BOOLEAN | View permission |
| can_create | BOOLEAN | Create permission |
| can_edit | BOOLEAN | Edit permission |
| can_delete | BOOLEAN | Delete permission |
| can_export | BOOLEAN | Export permission |

#### `config.role_data_scopes`
| Column | Type | Description |
|--------|------|-------------|
| role_id | UUID | FK to roles |
| entity_type | VARCHAR(100) | Entity being scoped |
| scope_type | VARCHAR(50) | Type of scope |
| allowed_states | VARCHAR(2)[] | Array of state codes |

### Workflow Tables

#### `config.change_requests`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| config_section | VARCHAR(100) | measures, state_config, etc. |
| config_key | VARCHAR(255) | Specific item key |
| current_value | JSONB | Current configuration |
| proposed_value | JSONB | Proposed change |
| change_summary | TEXT | Description |
| requested_by | UUID | FK to users |
| status | VARCHAR(50) | pending, approved, rejected |
| reviewed_by | UUID | FK to users |

### Integration Settings

#### `config.integration_settings`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| integration_type | VARCHAR(50) | jira, servicenow, azure_devops |
| display_name | VARCHAR(255) | Friendly name |
| base_url | VARCHAR(500) | API base URL |
| auth_type | VARCHAR(50) | basic, oauth, api_key |
| project_key | VARCHAR(100) | Project/group identifier |
| sync_enabled | BOOLEAN | Auto-sync enabled |
| last_sync_at | TIMESTAMPTZ | Last sync time |

---

## Audit Schema Tables

#### `audit.login_audit_log`
Tracks all login attempts with Entra ID integration.

#### `audit.security_audit_log`
Security-related events.

#### `audit.audit_log`
General CRUD operations audit.

#### `audit.data_change_log`
Change data capture for all tables.

#### `audit.api_access_log`
API endpoint access tracking.

#### `audit.page_access_log`
UI page access tracking with RBAC decisions.

---

## Key Relationships

### Primary Data Flow
```
submission_groups (1) ──► (N) tickets (1) ──► (N) files
                                    │
                                    └──► (N) job_runs (1) ──► (N) dq_measure_results
                                                                        │
                                                                        └──► (N) errant_records
```

### Incident Linking
```
incidents ──► tickets (optional)
          ──► dq_measure_results (optional)
          ──► dq_rules (optional)
          ──► files (optional)
          ──► integration_settings (for external sync)
```

### RBAC Chain
```
users ──► roles ──► role_permissions ──► permissions
              │
              └──► role_page_access ──► pages ──► app_modules
              └──► role_tab_access ──► page_tabs
              └──► role_data_scopes (state filtering)
```

---

## Mock Data Reference

### Location
`server/src/data/mockIncidents.ts`

### Mock Incidents (6 records)

| # | Number | Title | Severity | Status | File Type |
|---|--------|-------|----------|--------|-----------|
| 1 | INC-2026-0001 | High error rate on ELG file validation | Critical | Open | ELG |
| 2 | INC-2026-0002 | Missing provider NPI numbers | High | In Progress | PRV |
| 3 | INC-2026-0003 | Claims OT date format inconsistency | Medium | Pending | COT |
| 4 | INC-2025-0089 | MCR enrollment gaps resolved | High | Resolved | MCR |
| 5 | INC-2025-0088 | RX file NDC code validation failure | Medium | Closed | CRX |
| 6 | INC-2026-0004 | TPL coverage dates overlapping | Low | Open | TPL |

### Mock Integrations (2 records)

| Type | Name | Status |
|------|------|--------|
| Jira | Jira Cloud | Active |
| ServiceNow | ServiceNow ITSM | Inactive |

---

## Database Initialization

Run SQL files in order:
```bash
psql -d torch_db -f db/init/01_create_schemas.sql
psql -d torch_db -f db/init/02_core_tables.sql
psql -d torch_db -f db/init/03_config_tables.sql
psql -d torch_db -f db/init/04_audit_tables.sql
psql -d torch_db -f db/init/05_staging_analytics_tables.sql
psql -d torch_db -f db/init/06_views_functions.sql
psql -d torch_db -f db/init/07_seed_data.sql
psql -d torch_db -f db/init/10_workflow_tables.sql
psql -d torch_db -f db/init/11_incidents_tables.sql
psql -d torch_db -f db/init/12_admin_seed_data.sql
```

---

## Connection Configuration

**Environment Variables (server/.env):**
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=torch_admin
DB_PASSWORD=your_password
DB_NAME=torch_db
DB_SSL=false  # true for Azure PostgreSQL
```

---

## Admin Tabs - Database Support Analysis

### Summary Table

| Admin Tab | Database Tables | Status |
|-----------|----------------|--------|
| **Users & Roles** | `core.users`, `core.roles`, `core.permissions`, `core.role_permissions` | ✅ Ready |
| **Audit Log** | `audit.audit_log`, `audit.login_audit_log`, `audit.api_access_log` | ✅ Ready |
| **Identity Providers** | `config.entra_tenant_config`, `config.entra_app_roles`, `core.entra_groups` | ✅ Ready |
| **Notifications** | `core.notification_channels`, `core.user_notification_preferences` | ✅ Ready |
| **Change Requests** | `config.change_requests`, `config.change_request_history`, `config.config_versions` | ✅ Ready |
| **Integrations** | `config.integration_settings` | ✅ Ready |
| **Measures (DQ Rules)** | `core.dq_rules`, `core.dq_categories`, `core.oba_categories` | ✅ Ready |
| **Thresholds** | `config.threshold_defaults`, `config.cms_threshold_updates` | ✅ Ready |
| **State Configuration** | `config.config_versions` | ✅ Ready |
| **System Settings** | `config.system_settings`, `config.feature_flags`, `config.scheduled_jobs` | ✅ Ready |
| **Security (RBAC)** | `config.role_page_access`, `config.role_tab_access`, `config.role_action_access` | ✅ Ready |
| **Incidents** | `core.incidents`, `core.incident_comments`, `core.incident_history` | ✅ Ready |

### New SQL File: `12_admin_seed_data.sql`

Contains seed data for all admin functionality:

1. **Permissions** - 40+ granular permissions for RBAC
2. **Role-Permission Mapping** - Admin, Analyst, Submitter, Viewer
3. **Entra ID Configuration** - Tenant, app roles, groups, mappings
4. **Integration Settings** - Jira, ServiceNow, Azure DevOps configs
5. **System Settings** - 20+ application settings
6. **Feature Flags** - 8 feature toggles
7. **Scheduled Jobs** - 6 background job definitions
8. **Notification Channels** - Email, Slack, Teams, SMS
9. **Sample Audit Logs** - Login, API access, data changes
10. **Change Requests** - 3 sample workflow requests
11. **State Configuration** - NC and TX state settings
12. **Sample Incidents** - 6 incidents with comments and history

---

*Generated: January 2026*
*TORQE MVP - T-MSIS Outcome Review & Compliance Hub*
