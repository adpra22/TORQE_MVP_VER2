import { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Edit,
  Crown,
  UserCheck,
  BarChart3,
  Eye,
  Trash2,
  Shield,
  Check,
  X,
  Save,
  Users,
  Settings,
  Lock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AdminPageHeader, AdminStatCard, SettingRow } from "@/components/admin";

// Permission categories and items
const PERMISSION_CATEGORIES = {
  dashboard: {
    name: "Dashboard",
    permissions: [
      { id: "view_dashboard", name: "View Dashboard", description: "Access main dashboard" },
      { id: "view_analytics", name: "View Analytics", description: "Access analytics and reports" },
    ]
  },
  submissions: {
    name: "Submissions",
    permissions: [
      { id: "create_submissions", name: "Create Submissions", description: "Upload new T-MSIS submissions" },
      { id: "view_own_submissions", name: "View Own Submissions", description: "View submissions they created" },
      { id: "view_all_submissions", name: "View All Submissions", description: "View all submissions in the system" },
      { id: "delete_submissions", name: "Delete Submissions", description: "Delete submissions" },
    ]
  },
  measures: {
    name: "DQ Measures",
    permissions: [
      { id: "view_measures", name: "View Measures", description: "View DQ measures and rules" },
      { id: "manage_measures", name: "Manage Measures", description: "Edit and configure measures" },
      { id: "configure_thresholds", name: "Configure Thresholds", description: "Edit measure thresholds" },
    ]
  },
  admin: {
    name: "Administration",
    permissions: [
      { id: "manage_users", name: "Manage Users", description: "Add, edit, remove users" },
      { id: "manage_roles", name: "Manage Roles", description: "Create and edit roles" },
      { id: "manage_idp", name: "Manage Identity Providers", description: "Configure SSO connections" },
      { id: "view_audit_log", name: "View Audit Log", description: "Access audit trail" },
      { id: "system_settings", name: "System Settings", description: "Configure system settings" },
    ]
  },
};

// Flatten permissions for easy access
const ALL_PERMISSIONS = Object.values(PERMISSION_CATEGORIES).flatMap(cat => cat.permissions);

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
  color: string;
  icon: string;
  userCount: number;
}

// Default roles with permissions
const DEFAULT_ROLES: Role[] = [
  {
    id: "role-admin",
    name: "Admin",
    description: "Full system administrative access with all permissions",
    permissions: ALL_PERMISSIONS.map(p => p.id),
    isSystem: true,
    color: "purple",
    icon: "crown",
    userCount: 3,
  },
  {
    id: "role-analyst",
    name: "Analyst",
    description: "View and analyze submissions, access analytics and reports",
    permissions: [
      "view_dashboard", "view_analytics",
      "view_own_submissions", "view_all_submissions",
      "view_measures",
      "view_audit_log"
    ],
    isSystem: true,
    color: "blue",
    icon: "chart",
    userCount: 5,
  },
  {
    id: "role-submitter",
    name: "Submitter",
    description: "Create and manage T-MSIS data submissions",
    permissions: [
      "view_dashboard", "view_analytics",
      "create_submissions", "view_own_submissions",
      "view_measures"
    ],
    isSystem: true,
    color: "emerald",
    icon: "user",
    userCount: 4,
  },
  {
    id: "role-viewer",
    name: "Viewer",
    description: "Read-only access to dashboards and public reports",
    permissions: [
      "view_dashboard",
      "view_own_submissions",
      "view_measures"
    ],
    isSystem: true,
    color: "gray",
    icon: "eye",
    userCount: 8,
  },
];

const getRoleIcon = (icon: string) => {
  switch (icon) {
    case "crown": return Crown;
    case "chart": return BarChart3;
    case "user": return UserCheck;
    case "eye": return Eye;
    default: return Shield;
  }
};

const getRoleColorClass = (color: string) => {
  switch (color) {
    case "purple": return "bg-purple-100 text-purple-700 border-purple-200";
    case "blue": return "bg-blue-100 text-blue-700 border-blue-200";
    case "emerald": return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "gray": return "bg-gray-100 text-gray-700 border-gray-200";
    case "orange": return "bg-orange-100 text-orange-700 border-orange-200";
    case "red": return "bg-red-100 text-red-700 border-red-200";
    default: return "bg-gray-100 text-gray-700 border-gray-200";
  }
};

const getRoleIconBg = (color: string) => {
  switch (color) {
    case "purple": return "bg-purple-100";
    case "blue": return "bg-blue-100";
    case "emerald": return "bg-emerald-100";
    case "gray": return "bg-gray-100";
    case "orange": return "bg-orange-100";
    default: return "bg-gray-100";
  }
};

export default function AdminSecurity() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("roles");
  const [roles, setRoles] = useState<Role[]>(DEFAULT_ROLES);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Form state for creating/editing role
  const [roleForm, setRoleForm] = useState({
    name: "",
    description: "",
    color: "blue",
    permissions: [] as string[],
  });

  // Open create role dialog
  const openCreateDialog = () => {
    setIsCreating(true);
    setEditingRole(null);
    setRoleForm({
      name: "",
      description: "",
      color: "blue",
      permissions: [],
    });
    setRoleDialogOpen(true);
  };

  // Open edit role dialog
  const openEditDialog = (role: Role) => {
    setIsCreating(false);
    setEditingRole(role);
    setRoleForm({
      name: role.name,
      description: role.description,
      color: role.color,
      permissions: [...role.permissions],
    });
    setRoleDialogOpen(true);
  };

  // Toggle permission in form
  const togglePermission = (permId: string) => {
    setRoleForm(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permId)
        ? prev.permissions.filter(p => p !== permId)
        : [...prev.permissions, permId]
    }));
  };

  // Toggle all permissions in a category
  const toggleCategory = (categoryKey: string) => {
    const categoryPerms = PERMISSION_CATEGORIES[categoryKey as keyof typeof PERMISSION_CATEGORIES].permissions.map(p => p.id);
    const allSelected = categoryPerms.every(p => roleForm.permissions.includes(p));

    if (allSelected) {
      setRoleForm(prev => ({
        ...prev,
        permissions: prev.permissions.filter(p => !categoryPerms.includes(p))
      }));
    } else {
      setRoleForm(prev => ({
        ...prev,
        permissions: [...new Set([...prev.permissions, ...categoryPerms])]
      }));
    }
  };

  // Save role
  const saveRole = () => {
    if (!roleForm.name.trim()) {
      toast({ title: "Error", description: "Role name is required.", variant: "destructive" });
      return;
    }

    if (isCreating) {
      const newRole: Role = {
        id: `role-${Date.now()}`,
        name: roleForm.name,
        description: roleForm.description,
        permissions: roleForm.permissions,
        isSystem: false,
        color: roleForm.color,
        icon: "shield",
        userCount: 0,
      };
      setRoles(prev => [...prev, newRole]);
      toast({ title: "Role Created", description: `${newRole.name} has been created.` });
    } else if (editingRole) {
      setRoles(prev => prev.map(r =>
        r.id === editingRole.id
          ? { ...r, name: roleForm.name, description: roleForm.description, color: roleForm.color, permissions: roleForm.permissions }
          : r
      ));
      toast({ title: "Role Updated", description: `${roleForm.name} has been updated.` });
    }

    setRoleDialogOpen(false);
  };

  // Delete role
  const deleteRole = (roleId: string) => {
    const role = roles.find(r => r.id === roleId);
    if (role?.isSystem) {
      toast({ title: "Cannot Delete", description: "System roles cannot be deleted.", variant: "destructive" });
      return;
    }
    setRoles(prev => prev.filter(r => r.id !== roleId));
    toast({ title: "Role Deleted", description: "The role has been removed." });
  };

  // Toggle permission directly in matrix
  const togglePermissionInMatrix = (roleId: string, permId: string) => {
    setRoles(prev => prev.map(role => {
      if (role.id !== roleId) return role;
      const hasPermission = role.permissions.includes(permId);
      return {
        ...role,
        permissions: hasPermission
          ? role.permissions.filter(p => p !== permId)
          : [...role.permissions, permId]
      };
    }));
  };

  // Stats
  const totalPermissions = ALL_PERMISSIONS.length;
  const totalAssignedUsers = roles.reduce((sum, r) => sum + r.userCount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title="Roles & Permissions"
        description="Configure RBAC roles and access controls."
        breadcrumbs={[
          { label: "Admin", href: "/admin" },
          { label: "Security" },
        ]}
        actions={
          <Button className="gap-2" onClick={openCreateDialog}>
            <Plus className="h-4 w-4" /> Create Role
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <AdminStatCard
          label="Total Roles"
          value={roles.length}
          icon={<Shield className="h-8 w-8 text-muted-foreground/30" />}
        />
        <AdminStatCard
          label="System Roles"
          value={roles.filter(r => r.isSystem).length}
          valueClassName="text-purple-600"
          icon={<Shield className="h-8 w-8 text-purple-500/30" />}
        />
        <AdminStatCard
          label="Permissions"
          value={totalPermissions}
          valueClassName="text-blue-600"
          icon={<Lock className="h-8 w-8 text-blue-500/30" />}
        />
        <AdminStatCard
          label="Assigned Users"
          value={totalAssignedUsers}
          valueClassName="text-emerald-600"
          icon={<Users className="h-8 w-8 text-emerald-500/30" />}
        />
      </div>

      {/* Main Content */}
      <Card>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="border-b px-4">
            <TabsList className="h-12 bg-transparent p-0 gap-4">
              <TabsTrigger
                value="roles"
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-2"
              >
                <Shield className="h-4 w-4 mr-2" /> Roles
              </TabsTrigger>
              <TabsTrigger
                value="permissions"
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-2"
              >
                <Lock className="h-4 w-4 mr-2" /> Permissions Matrix
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-2"
              >
                <Settings className="h-4 w-4 mr-2" /> Security Settings
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Roles Tab */}
          <TabsContent value="roles" className="p-6">
            <div className="space-y-4">
              {roles.map(role => {
                const IconComponent = getRoleIcon(role.icon);
                return (
                  <div key={role.id} className="p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`h-12 w-12 ${getRoleIconBg(role.color)} rounded-lg flex items-center justify-center`}>
                          <IconComponent className={`h-6 w-6 text-${role.color}-600`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-lg">{role.name}</span>
                            {role.isSystem && (
                              <Badge variant="outline" className="text-xs">System</Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">{role.description}</div>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Lock className="h-3 w-3" /> {role.permissions.length} permissions
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" /> {role.userCount} users
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={getRoleColorClass(role.color)}>
                          {role.name}
                        </Badge>
                        <Button variant="outline" size="sm" onClick={() => openEditDialog(role)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        {!role.isSystem && (
                          <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => deleteRole(role.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          {/* Permissions Matrix Tab */}
          <TabsContent value="permissions" className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-[300px] font-semibold">Permission</TableHead>
                    {roles.map(role => (
                      <TableHead key={role.id} className="text-center w-[120px]">
                        <div className="flex flex-col items-center gap-1">
                          <Badge variant="outline" className={`${getRoleColorClass(role.color)} text-xs`}>
                            {role.name}
                          </Badge>
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(PERMISSION_CATEGORIES).map(([catKey, category]) => (
                    <>
                      {/* Category Header */}
                      <TableRow key={catKey} className="bg-muted/30">
                        <TableCell colSpan={roles.length + 1} className="font-semibold text-sm py-2">
                          {category.name}
                        </TableCell>
                      </TableRow>
                      {/* Permission Rows */}
                      {category.permissions.map(perm => (
                        <TableRow key={perm.id} className="hover:bg-muted/20">
                          <TableCell>
                            <div>
                              <div className="font-medium text-sm">{perm.name}</div>
                              <div className="text-xs text-muted-foreground">{perm.description}</div>
                            </div>
                          </TableCell>
                          {roles.map(role => (
                            <TableCell key={role.id} className="text-center">
                              <button
                                onClick={() => togglePermissionInMatrix(role.id, perm.id)}
                                className="mx-auto flex items-center justify-center"
                              >
                                {role.permissions.includes(perm.id) ? (
                                  <div className="h-6 w-6 bg-emerald-100 rounded-full flex items-center justify-center">
                                    <Check className="h-4 w-4 text-emerald-600" />
                                  </div>
                                ) : (
                                  <div className="h-6 w-6 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
                                    <X className="h-4 w-4 text-gray-400" />
                                  </div>
                                )}
                              </button>
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="p-4 border-t bg-muted/30">
              <p className="text-sm text-muted-foreground">
                Click on any permission icon to toggle access for that role. Changes are saved automatically.
              </p>
            </div>
          </TabsContent>

          {/* Security Settings Tab */}
          <TabsContent value="settings" className="p-6">
            <div className="grid grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Session Security</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <SettingRow label="Session Timeout" description="Auto-logout after inactivity">
                    <Select defaultValue="30">
                      <SelectTrigger className="w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </SettingRow>
                  <SettingRow label="Require MFA" description="Multi-factor authentication">
                    <Switch defaultChecked />
                  </SettingRow>
                  <SettingRow label="Concurrent Sessions" description="Allow multiple logins">
                    <Switch />
                  </SettingRow>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Access Controls</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <SettingRow label="IP Allowlist" description="Restrict by IP address">
                    <Button variant="outline" size="sm">Configure</Button>
                  </SettingRow>
                  <SettingRow label="API Rate Limiting" description="100 requests/minute">
                    <Switch defaultChecked />
                  </SettingRow>
                  <SettingRow label="Audit All Actions" description="Log all user activities">
                    <Switch defaultChecked />
                  </SettingRow>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      {/* Create/Edit Role Dialog */}
      <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto !bg-white">
          <DialogHeader>
            <DialogTitle>{isCreating ? "Create New Role" : `Edit Role: ${editingRole?.name}`}</DialogTitle>
            <DialogDescription>
              {isCreating
                ? "Define a new role with specific permissions."
                : "Modify role settings and permissions."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Role Name *</Label>
                <Input
                  value={roleForm.name}
                  onChange={(e) => setRoleForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Data Steward"
                  disabled={editingRole?.isSystem}
                />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <Select value={roleForm.color} onValueChange={(v) => setRoleForm(prev => ({ ...prev, color: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="purple">Purple</SelectItem>
                    <SelectItem value="blue">Blue</SelectItem>
                    <SelectItem value="emerald">Emerald</SelectItem>
                    <SelectItem value="orange">Orange</SelectItem>
                    <SelectItem value="gray">Gray</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={roleForm.description}
                onChange={(e) => setRoleForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe what this role can do..."
                rows={2}
              />
            </div>

            {/* Permissions */}
            <div className="space-y-4">
              <Label className="text-base font-semibold">Permissions</Label>

              {Object.entries(PERMISSION_CATEGORIES).map(([catKey, category]) => {
                const categoryPermIds = category.permissions.map(p => p.id);
                const allSelected = categoryPermIds.every(p => roleForm.permissions.includes(p));
                const someSelected = categoryPermIds.some(p => roleForm.permissions.includes(p));

                return (
                  <div key={catKey} className="border rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <Checkbox
                        checked={allSelected}
                        onCheckedChange={() => toggleCategory(catKey)}
                        className={someSelected && !allSelected ? "opacity-50" : ""}
                      />
                      <span className="font-medium">{category.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({categoryPermIds.filter(p => roleForm.permissions.includes(p)).length}/{categoryPermIds.length})
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 ml-6">
                      {category.permissions.map(perm => (
                        <label key={perm.id} className="flex items-start gap-2 cursor-pointer p-2 rounded hover:bg-muted/50">
                          <Checkbox
                            checked={roleForm.permissions.includes(perm.id)}
                            onCheckedChange={() => togglePermission(perm.id)}
                            className="mt-0.5"
                          />
                          <div>
                            <div className="text-sm font-medium">{perm.name}</div>
                            <div className="text-xs text-muted-foreground">{perm.description}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveRole} className="gap-2">
              <Save className="h-4 w-4" />
              {isCreating ? "Create Role" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
