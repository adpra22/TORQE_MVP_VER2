import {
  FileText,
  Key,
  Bell,
  SlidersHorizontal,
  History,
  Building2,
  MapPin,
  Palette,
  GitPullRequest,
  Link as LinkIcon,
  FileCode,
} from "lucide-react";
import { AdminCard } from "@/components/admin";

// Admin navigation sections configuration
const adminSections = [
  {
    icon: Palette,
    title: "System Settings",
    description: "Customize branding, logos, colors, and white-label settings.",
    to: "/admin/system-settings",
  },
  {
    icon: FileText,
    title: "DQ Measures",
    description: "Manage CMS data quality measures, thresholds, and validation rules.",
    to: "/admin/measures",
  },
  {
    icon: SlidersHorizontal,
    title: "CMS Sync",
    description: "Check for updates and sync measures from official CMS repository.",
    to: "/admin/thresholds",
  },
  {
    icon: MapPin,
    title: "State Configuration",
    description: "Configure submission deadlines, file types, and reporting periods.",
    to: "/admin/state-configuration",
  },
  {
    icon: FileCode,
    title: "Validation Config",
    description: "Manage file naming conventions, file types, and state codes for validation.",
    to: "/admin/validation-config",
  },
  {
    icon: Building2,
    title: "Identity Providers",
    description: "Manage Azure AD and SSO connections for secure authentication.",
    to: "/admin/identity-providers",
  },
  {
    icon: Key,
    title: "Roles & Permissions",
    description: "Configure RBAC roles, policies, and permission hierarchies.",
    to: "/admin/security",
  },
  {
    icon: Bell,
    title: "Notifications",
    description: "Set up alerts, email notifications, and Slack integrations.",
    to: "/admin/notifications",
  },
  {
    icon: LinkIcon,
    title: "External Integrations",
    description: "Configure Jira, ServiceNow, and Azure DevOps for incident tracking.",
    to: "/admin/integrations",
  },
  {
    icon: GitPullRequest,
    title: "Change Requests",
    description: "Review pending configuration changes and approval requests.",
    to: "/admin/change-requests",
  },
  {
    icon: History,
    title: "Audit Log",
    description: "View system activity, change history, and compliance reports.",
    to: "/admin/audit",
  },
];

export default function AdminOverview() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Administration</h1>
        <p className="text-muted-foreground mt-1">
          Configure TorQE system settings, rules, users, and integrations.
        </p>
      </div>

      {/* Admin Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {adminSections.map((item) => (
          <AdminCard
            key={item.title}
            icon={item.icon}
            title={item.title}
            description={item.description}
            to={item.to}
          />
        ))}
      </div>
    </div>
  );
}
