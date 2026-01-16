import { subMinutes, subHours, subDays } from "date-fns";

// =====================
// Audit Log Mock Data
// =====================
export interface AuditLogEntry {
  id: number;
  action: string;
  target: string;
  user: string;
  timestamp: Date;
  details: string;
  type: "rule" | "user" | "notification" | "threshold";
}

export const getMockAuditLog = (): AuditLogEntry[] => [
  {
    id: 1,
    action: "Rule Updated",
    target: "ELG-001-1",
    user: "Sarah Johnson",
    timestamp: subMinutes(new Date(), 15),
    details: "Changed threshold max from 5% to 7%",
    type: "rule",
  },
  {
    id: 2,
    action: "User Added",
    target: "emily.davis@state.gov",
    user: "Sarah Johnson",
    timestamp: subHours(new Date(), 2),
    details: "Added new user with Submitter role",
    type: "user",
  },
  {
    id: 3,
    action: "Notification Sent",
    target: "SUB-2025-002",
    user: "System",
    timestamp: subHours(new Date(), 4),
    details: "Critical threshold breach alert sent to 3 recipients",
    type: "notification",
  },
  {
    id: 4,
    action: "Rule Disabled",
    target: "CRX-LEGACY-001",
    user: "Mike Chen",
    timestamp: subDays(new Date(), 1),
    details: "Deprecated legacy NDC format check",
    type: "rule",
  },
  {
    id: 5,
    action: "Threshold Updated",
    target: "COT-720-1",
    user: "Sarah Johnson",
    timestamp: subDays(new Date(), 2),
    details: "Increased threshold to 10% per CMS guidance",
    type: "threshold",
  },
];

// =====================
// Notification Settings Mock Data
// =====================
export interface NotificationSettings {
  email: {
    enabled: boolean;
    recipients: string[];
    onCritical: boolean;
    onHigh: boolean;
    onCompleted: boolean;
    onFailed: boolean;
  };
  slack: {
    enabled: boolean;
    webhook: string;
    channel: string;
  };
  sms: {
    enabled: boolean;
    numbers: string[];
  };
}

export const defaultNotificationSettings: NotificationSettings = {
  email: {
    enabled: true,
    recipients: ["sarah.johnson@state.gov", "mike.chen@state.gov"],
    onCritical: true,
    onHigh: true,
    onCompleted: true,
    onFailed: true,
  },
  slack: {
    enabled: false,
    webhook: "",
    channel: "#tmsis-alerts",
  },
  sms: {
    enabled: false,
    numbers: [],
  },
};

// =====================
// Identity Provider Mock Data
// =====================
export interface IdPConnection {
  id: string;
  name: string;
  providerType: string;
  tenantId: string;
  clientId: string;
  status: "active" | "inactive" | "error";
  groupCount: number;
  userCount: number;
  createdAt: string;
  lastSync: string;
}

export const mockIdpConnections: IdPConnection[] = [
  {
    id: "idp-001",
    name: "Amida Technology Solutions",
    providerType: "Azure AD",
    tenantId: "e44317ef-401c-46f2-838e-7db2894f0568",
    clientId: "0622de83-0295-46ba-8b75-052d2f6f5a2f",
    status: "active",
    groupCount: 3,
    userCount: 12,
    createdAt: "2024-08-15T10:00:00Z",
    lastSync: "2024-12-28T09:30:00Z",
  },
];

export interface IdPGroup {
  id: string;
  name: string;
  displayName: string;
  description: string;
  azureGroupId: string;
  memberCount: number;
  mappedRole: string;
  status: "active" | "inactive";
}

export const mockIdpGroups: IdPGroup[] = [
  {
    id: "grp-001",
    name: "TorQE_ADMIN",
    displayName: "TorQE Administrators",
    description: "Full administrative access to TorQE system",
    azureGroupId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    memberCount: 3,
    mappedRole: "Admin",
    status: "active",
  },
  {
    id: "grp-002",
    name: "TorQE_ANALYST",
    displayName: "TorQE Analysts",
    description: "Data quality analysts with read and analyze permissions",
    azureGroupId: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    memberCount: 5,
    mappedRole: "Analyst",
    status: "active",
  },
  {
    id: "grp-003",
    name: "TorQE_SUBMITTER",
    displayName: "TorQE Submitters",
    description: "State users who can submit T-MSIS data files",
    azureGroupId: "c3d4e5f6-a7b8-9012-cdef-123456789012",
    memberCount: 4,
    mappedRole: "Submitter",
    status: "active",
  },
];

// =====================
// RBAC Roles Mock Data
// =====================
import { Crown, BarChart3, UserCheck, Eye, type LucideIcon } from "lucide-react";

export interface RbacRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
  status: "active" | "inactive";
  color: string;
  icon: LucideIcon;
  priority: number;
}

export const mockRbacRoles: RbacRole[] = [
  {
    id: "role-admin",
    name: "Admin",
    description: "Full system administrative access",
    permissions: ["read", "write", "delete", "manage", "configure"],
    userCount: 3,
    status: "active",
    color: "bg-purple-100 text-purple-800",
    icon: Crown,
    priority: 1,
  },
  {
    id: "role-analyst",
    name: "Analyst",
    description: "View and analyze submissions and quality data",
    permissions: ["read", "analyze", "export", "create-reports"],
    userCount: 5,
    status: "active",
    color: "bg-blue-100 text-blue-800",
    icon: BarChart3,
    priority: 2,
  },
  {
    id: "role-submitter",
    name: "Submitter",
    description: "Create and manage T-MSIS data submissions",
    permissions: ["read", "write", "submit"],
    userCount: 4,
    status: "active",
    color: "bg-emerald-100 text-emerald-800",
    icon: UserCheck,
    priority: 3,
  },
  {
    id: "role-viewer",
    name: "Viewer",
    description: "Read-only access to dashboards and reports",
    permissions: ["read"],
    userCount: 8,
    status: "active",
    color: "bg-gray-100 text-gray-800",
    icon: Eye,
    priority: 4,
  },
];

// =====================
// Role Permissions Data
// =====================
export interface RolePermission {
  name: string;
  admin: boolean;
  analyst: boolean;
  submitter: boolean;
  viewer: boolean;
}

export const rolePermissions: RolePermission[] = [
  { name: "View Dashboard", admin: true, analyst: true, submitter: true, viewer: true },
  { name: "Create Submissions", admin: true, analyst: true, submitter: true, viewer: false },
  { name: "View All Submissions", admin: true, analyst: true, submitter: false, viewer: true },
  { name: "View Analytics", admin: true, analyst: true, submitter: true, viewer: true },
  { name: "Manage Rules", admin: true, analyst: true, submitter: false, viewer: false },
  { name: "Configure Thresholds", admin: true, analyst: false, submitter: false, viewer: false },
  { name: "Manage Users", admin: true, analyst: false, submitter: false, viewer: false },
  { name: "View Audit Log", admin: true, analyst: true, submitter: false, viewer: false },
];
