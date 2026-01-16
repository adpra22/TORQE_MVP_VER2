// =====================================================
// TORCH API Types
// =====================================================

export interface User {
  id: string;
  email: string;
  full_name: string;
  department: string | null;
  role_id: string;
  role_name: string;
  is_super_user: boolean;
  auth_provider: string;
  is_active: boolean;
  avatar_url: string | null;
  job_title: string | null;
  last_login_at: Date | null;
  created_at: Date;
}

export interface Role {
  id: string;
  name: string;
  description: string | null;
  is_super_user: boolean;
}

export interface FileType {
  id: string;
  code: string;
  entity_code: string;
  name: string;
  full_name: string;
  display_order: number;
}

export interface Ticket {
  id: string;
  ticket_number: string;
  state_code: string;
  reporting_period_from: Date;
  reporting_period_to: Date | null;
  period_display: string;
  environment: string;
  submission_type: string;
  sequence_number: number;
  status: string;
  expected_file_count: number | null;
  actual_file_count: number;
  total_records: number;
  quality_score: number | null;
  total_measures: number;
  passed_measures: number;
  flagged_measures: number;
  failed_measures: number;
  submitted_at: Date | null;
  submitted_by_id: string | null;
  submitted_by_name: string | null;
  submitted_by_email: string | null;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface File {
  id: string;
  ticket_id: string;
  file_type_id: string;
  file_type_code: string;
  file_type_name: string;
  original_filename: string;
  tmsis_filename: string | null;
  blob_uri: string;
  file_size: number;
  status: string;
  record_count: number | null;
  errors_critical: number;
  errors_high: number;
  errors_medium: number;
  errors_low: number;
  upload_method: string;
  uploaded_at: Date;
}

export interface DQRule {
  id: string;
  rule_id: string;
  category_code: string;
  category_name: string;
  name: string;
  description: string | null;
  file_type_code: string | null;
  oba_category: string | null;
  severity: string;
  threshold_min: number;
  threshold_max: number;
  is_active: boolean;
}

export interface DQMeasureResult {
  id: string;
  rule_id: string;
  rule_code: string;
  rule_name: string;
  numerator: number;
  denominator: number;
  measure_value: number;
  threshold_min: number;
  threshold_max: number;
  status: string;
  errant_count: number;
}

export interface Alert {
  id: string;
  ticket_id: string | null;
  file_id: string | null;
  alert_type: string;
  severity: string;
  title: string;
  message: string | null;
  status: string;
  created_at: Date;
}

export interface NavigationModule {
  module_code: string;
  module_name: string;
  module_route: string;
  module_icon: string;
  module_order: number;
  pages: NavigationPage[];
}

export interface NavigationPage {
  code: string;
  name: string;
  route: string;
  isDefault: boolean;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canExport: boolean;
}

export interface PagePermissions {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canExport: boolean;
  tabs: TabPermission[];
  actions: ActionPermission[];
}

export interface TabPermission {
  code: string;
  name: string;
  canView: boolean;
  canEdit: boolean;
}

export interface ActionPermission {
  code: string;
  name: string;
  canExecute: boolean;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  expiresAt: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  roleId: string;
  roleName: string;
  isSuperUser: boolean;
}

// =====================================================
// Workflow & Change Request Types
// =====================================================

export type ConfigSection = 'measures' | 'state_config' | 'notifications' | 'users';
export type ChangeRequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled' | 'applied';
export type ChangeRequestPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface ConfigOwner {
  id: string;
  config_section: ConfigSection;
  owner_user_id: string;
  owner_name: string;
  owner_email: string;
  is_primary: boolean;
  can_delegate: boolean;
  notification_email: string | null;
  created_at: Date;
}

export interface ChangeRequest {
  id: string;
  config_section: ConfigSection;
  config_key: string | null;
  current_value: any;
  proposed_value: any;
  change_summary: string;
  justification: string | null;
  requested_by: string;
  requester_name: string;
  requester_email: string;
  requested_at: Date;
  status: ChangeRequestStatus;
  reviewed_by: string | null;
  reviewer_name: string | null;
  reviewed_at: Date | null;
  review_notes: string | null;
  applied_at: Date | null;
  expires_at: Date | null;
  priority: ChangeRequestPriority;
  created_at: Date;
  updated_at: Date;
}

export interface ChangeRequestHistory {
  id: string;
  change_request_id: string;
  action: string;
  action_by: string | null;
  actor_name: string | null;
  old_status: string | null;
  new_status: string | null;
  notes: string | null;
  created_at: Date;
}

export interface ConfigVersion {
  id: string;
  config_section: ConfigSection;
  config_key: string;
  value: any;
  version_number: number;
  change_request_id: string | null;
  created_by: string | null;
  creator_name: string | null;
  notes: string | null;
  is_current: boolean;
  created_at: Date;
}

export interface CreateChangeRequestDTO {
  config_section: ConfigSection;
  config_key?: string;
  current_value?: any;
  proposed_value: any;
  change_summary: string;
  justification?: string;
  priority?: ChangeRequestPriority;
}

export interface ReviewChangeRequestDTO {
  notes?: string;
}

export interface ConfigOwnerDTO {
  config_section: ConfigSection;
  owner_user_id: string;
  is_primary?: boolean;
  can_delegate?: boolean;
  notification_email?: string;
}

// =====================================================
// Incidents & Integration Types
// =====================================================

export type IncidentStatus = 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed' | 'cancelled';
export type IncidentSeverity = 'Critical' | 'High' | 'Medium' | 'Low';
export type IncidentCategory = 'data_quality' | 'system_error' | 'etl_issue' | 'source_system' | 'other';
export type IntegrationType = 'jira' | 'servicenow' | 'azure_devops';

export interface Incident {
  id: string;
  incident_number: string;
  external_id: string | null;
  external_key: string | null;
  external_url: string | null;
  ticket_id: string | null;
  measure_result_id: string | null;
  rule_id: string | null;
  title: string;
  description: string | null;
  category: IncidentCategory;
  subcategory: string | null;
  severity: IncidentSeverity;
  priority: string;
  impact: string | null;
  assigned_to: string | null;
  assigned_to_name: string | null;
  assigned_group: string | null;
  reporter_id: string | null;
  reporter_name: string | null;
  status: IncidentStatus;
  resolution: string | null;
  resolution_notes: string | null;
  due_date: Date | null;
  resolved_at: Date | null;
  closed_at: Date | null;
  sla_breach: boolean;
  time_to_resolution_minutes: number | null;
  measure_id: string | null;
  file_type: string | null;
  oba_category: string | null;
  measure_value: number | null;
  errant_record_count: number | null;
  tags: string[];
  created_at: Date;
  updated_at: Date;
}

export interface IncidentComment {
  id: string;
  incident_id: string;
  content: string;
  is_internal: boolean;
  author_id: string | null;
  author_name: string;
  author_email: string | null;
  is_edited: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface IncidentHistory {
  id: string;
  incident_id: string;
  action: string;
  action_by: string | null;
  actor_name: string | null;
  field_name: string | null;
  old_value: string | null;
  new_value: string | null;
  notes: string | null;
  created_at: Date;
}

export interface IntegrationSettings {
  id: string;
  integration_type: IntegrationType;
  display_name: string;
  is_active: boolean;
  base_url: string | null;
  api_version: string | null;
  auth_type: string | null;
  project_key: string | null;
  issue_type: string | null;
  sync_enabled: boolean;
  sync_frequency_minutes: number;
  last_sync_at: Date | null;
  last_sync_status: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateIncidentDTO {
  title: string;
  description?: string;
  category?: IncidentCategory;
  severity?: IncidentSeverity;
  priority?: string;
  assigned_to?: string;
  due_date?: string;
  ticket_id?: string;
  measure_result_id?: string;
  rule_id?: string;
  measure_id?: string;
  file_type?: string;
  oba_category?: string;
  measure_value?: number;
  errant_record_count?: number;
  tags?: string[];
}

export interface UpdateIncidentDTO {
  title?: string;
  description?: string;
  category?: IncidentCategory;
  severity?: IncidentSeverity;
  priority?: string;
  assigned_to?: string | null;
  status?: IncidentStatus;
  resolution?: string;
  resolution_notes?: string;
  due_date?: string | null;
  tags?: string[];
}

export interface CreateCommentDTO {
  content: string;
  is_internal?: boolean;
}

export interface IncidentStats {
  total: number;
  open: number;
  in_progress: number;
  pending: number;
  resolved: number;
  closed: number;
  by_severity: Record<IncidentSeverity, number>;
  by_category: Record<string, number>;
  avg_resolution_time_hours: number;
  sla_breach_count: number;
}

export interface IntegrationSettingsDTO {
  integration_type: IntegrationType;
  display_name: string;
  is_active?: boolean;
  base_url?: string;
  api_version?: string;
  auth_type?: string;
  auth_config?: Record<string, any>;
  project_key?: string;
  issue_type?: string;
  field_mappings?: Record<string, any>;
  sync_enabled?: boolean;
  sync_frequency_minutes?: number;
}
