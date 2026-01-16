import { useState, useEffect, useRef } from "react";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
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
  RefreshCw,
  Building2,
  Shield,
  ExternalLink,
  Loader2,
  CheckCircle2,
  Users,
  Settings,
  Link2,
  ArrowLeft,
  Cloud,
  Download,
  UserPlus,
  Eye
} from "lucide-react";
import { AdminPageHeader, AdminStatCard, SettingRow } from "@/components/admin";
import { format } from "date-fns";
import { getUsers } from "@/lib/api";
import { useMsal } from "@azure/msal-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

// Provider types
type ProviderType = "azure-ad" | "aws-cognito" | "okta" | "auth0";

interface IdPConnection {
  id: string;
  name: string;
  providerType: ProviderType;
  tenantId: string;
  clientId: string;
  status: "active" | "inactive" | "error";
  groupCount: number;
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

interface IdPGroup {
  id: string;
  displayName: string;
  description: string | null;
  providerId: string;
  providerGroupId: string;
  memberCount?: number;
  mappedRole: string;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

interface IdPUser {
  id: string;
  displayName: string;
  email: string;
  providerId: string;
  providerUserId: string;
  groups: string[];
  role: string;
  lastLogin?: string;
  status: "active" | "inactive";
}

// Role mapping configuration
const DEFAULT_ROLE_MAPPINGS: Record<string, string> = {
  "AZ_ADP_ADMIN": "Admin",
  "AZ_ADP_ANALYST": "Analyst",
  "AZ_ADP_EXECUSER": "Submitter",
  "ADW @ Amida": "Viewer",
};

const ALLOWED_GROUPS = ["AZ_ADP_ADMIN", "AZ_ADP_ANALYST", "AZ_ADP_EXECUSER", "ADW @ Amida"];

const getProviderIcon = (type: ProviderType) => {
  switch (type) {
    case "azure-ad":
      return <Building2 className="h-5 w-5 text-blue-600" />;
    case "aws-cognito":
      return <Cloud className="h-5 w-5 text-orange-500" />;
    case "okta":
      return <Shield className="h-5 w-5 text-indigo-600" />;
    case "auth0":
      return <Shield className="h-5 w-5 text-orange-600" />;
    default:
      return <Building2 className="h-5 w-5" />;
  }
};

const getProviderName = (type: ProviderType) => {
  switch (type) {
    case "azure-ad": return "Azure AD";
    case "aws-cognito": return "AWS Cognito";
    case "okta": return "Okta";
    case "auth0": return "Auth0";
    default: return type;
  }
};

const getProviderBgColor = (type: ProviderType) => {
  switch (type) {
    case "azure-ad": return "bg-blue-100";
    case "aws-cognito": return "bg-orange-100";
    case "okta": return "bg-indigo-100";
    case "auth0": return "bg-orange-100";
    default: return "bg-gray-100";
  }
};

const getRoleClass = (role: string) => {
  switch (role) {
    case "Admin": return "bg-purple-50 text-purple-700 border-purple-200";
    case "Analyst": return "bg-blue-50 text-blue-700 border-blue-200";
    case "Submitter": return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Viewer": return "bg-gray-50 text-gray-700 border-gray-200";
    default: return "bg-gray-50 text-gray-500 border-gray-200";
  }
};

export default function AdminIdentityProviders() {
  const { instance, accounts } = useMsal();
  const { user } = useAuth();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("connections");
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<ProviderType>("azure-ad");
  const [selectedConnection, setSelectedConnection] = useState<IdPConnection | null>(null);
  const [roleMappings, setRoleMappings] = useState<Record<string, string>>(DEFAULT_ROLE_MAPPINGS);

  // Form state for adding new connection
  const [newConnection, setNewConnection] = useState({
    name: "",
    tenantId: "",
    clientId: "",
    clientSecret: "",
    redirectUri: window.location.origin,
  });

  const account = accounts[0];
  const clientId = import.meta.env.VITE_AZURE_CLIENT_ID || "";
  const tenantId = import.meta.env.VITE_AZURE_AUTHORITY?.split('/').pop() || "";

  // Mock connections data (in production, this would come from your backend)
  const [connections, setConnections] = useState<IdPConnection[]>([
    {
      id: "idp-001",
      name: "Amida - Azure IdP",
      providerType: "azure-ad",
      tenantId: tenantId,
      clientId: clientId,
      status: "active",
      groupCount: 4,
      userCount: 12,
      createdAt: "2024-10-21T10:00:00Z",
      updatedAt: new Date().toISOString(),
    },
  ]);

  // Groups from Azure AD
  const [groups, setGroups] = useState<IdPGroup[]>([]);

  // Users from Azure AD
  const [users, setUsers] = useState<IdPUser[]>([]);
  const [syncingUsers, setSyncingUsers] = useState(false);

  // Track if initial sync has been done
  const hasInitialSynced = useRef(false);

  // Sync groups from Azure AD
  const syncGroups = async () => {
    if (!account) return;

    setSyncing(true);
    try {
      const tokenResponse = await instance.acquireTokenSilent({
        scopes: ["GroupMember.Read.All"],
        account: account,
      });

      const response = await fetch('https://graph.microsoft.com/v1.0/me/memberOf', {
        headers: { Authorization: `Bearer ${tokenResponse.accessToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        const fetchedGroups: IdPGroup[] = (data.value || [])
          .filter((obj: any) => obj['@odata.type'] === '#microsoft.graph.group')
          .filter((g: any) => ALLOWED_GROUPS.includes(g.displayName))
          .map((g: any) => ({
            id: g.id,
            displayName: g.displayName,
            description: g.description,
            providerId: "idp-001",
            providerGroupId: g.id,
            mappedRole: roleMappings[g.displayName] || "Unmapped",
            status: "active" as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }));

        setGroups(fetchedGroups);

        // Update connection group count
        setConnections(prev => prev.map(c =>
          c.id === "idp-001" ? { ...c, groupCount: fetchedGroups.length, updatedAt: new Date().toISOString() } : c
        ));

        toast({
          title: "Groups Synced",
          description: `Imported ${fetchedGroups.length} groups from Azure AD.`,
        });
      }
    } catch (err: any) {
      console.error("Error syncing groups:", err);
      toast({
        title: "Sync Failed",
        description: err.message || "Failed to sync groups from Azure AD.",
        variant: "destructive",
      });
    } finally {
      setSyncing(false);
    }
  };

  // Sync users from Azure AD - only from imported groups
  const syncUsers = async () => {
    if (!account) return;

    if (groups.length === 0) {
      toast({
        title: "No Groups",
        description: "Please import groups first before importing users.",
        variant: "destructive",
      });
      return;
    }

    setSyncingUsers(true);
    try {
      const tokenResponse = await instance.acquireTokenSilent({
        scopes: ["GroupMember.Read.All"],
        account: account,
      });

      // Fetch members from each imported group
      const userMap = new Map<string, IdPUser>();

      for (const group of groups) {
        try {
          const response = await fetch(
            `https://graph.microsoft.com/v1.0/groups/${group.providerGroupId}/members?$select=id,displayName,mail,userPrincipalName,jobTitle`,
            {
              headers: { Authorization: `Bearer ${tokenResponse.accessToken}` },
            }
          );

          if (response.ok) {
            const data = await response.json();
            const members = (data.value || []).filter((m: any) => m['@odata.type'] === '#microsoft.graph.user');

            for (const member of members) {
              const existingUser = userMap.get(member.id);
              const userGroups = existingUser?.groups || [];

              // Determine role based on group (priority: Admin > Analyst > Submitter > Viewer)
              let role = existingUser?.role || "Viewer";
              const groupRole = roleMappings[group.displayName] || "Viewer";

              // Update role if this group has higher priority
              const rolePriority: Record<string, number> = { Admin: 4, Analyst: 3, Submitter: 2, Viewer: 1, Unmapped: 0 };
              if (rolePriority[groupRole] > rolePriority[role]) {
                role = groupRole;
              }

              userMap.set(member.id, {
                id: member.id,
                displayName: member.displayName || "Unknown",
                email: member.mail || member.userPrincipalName,
                providerId: "idp-001",
                providerUserId: member.id,
                groups: [...userGroups, group.displayName],
                role: role,
                status: "active" as const,
              });
            }
          }
        } catch (groupErr) {
          console.warn(`Failed to fetch members for group ${group.displayName}:`, groupErr);
        }
      }

      const fetchedUsers = Array.from(userMap.values());
      setUsers(fetchedUsers);

      // Update connection user count
      setConnections(prev => prev.map(c =>
        c.id === "idp-001" ? { ...c, userCount: fetchedUsers.length, updatedAt: new Date().toISOString() } : c
      ));

      toast({
        title: "Users Synced",
        description: `Imported ${fetchedUsers.length} users from ${groups.length} groups.`,
      });
    } catch (err: any) {
      console.error("Error syncing users:", err);
      toast({
        title: "Sync Failed",
        description: err.message || "Failed to sync users. GroupMember.Read.All permission may require admin consent.",
        variant: "destructive",
      });
    } finally {
      setSyncingUsers(false);
    }
  };

  // Fetch users from backend API (works in demo mode and with real data)
  const fetchUsersFromBackend = async () => {
    if (hasInitialSynced.current) return;
    hasInitialSynced.current = true;

    setSyncingUsers(true);
    try {
      const response = await getUsers();
      if (response.success && response.data?.data) {
        const backendUsers = response.data.data;
        const mappedUsers: IdPUser[] = backendUsers.map((u: any) => ({
          id: u.id,
          displayName: u.full_name,
          email: u.email,
          providerId: "idp-001",
          providerUserId: u.id,
          groups: [],
          role: u.role_name || "Viewer",
          lastLogin: u.last_login,
          status: u.is_active ? "active" as const : "inactive" as const,
        }));
        setUsers(mappedUsers);

        // Update connection user count
        setConnections(prev => prev.map(c =>
          c.id === "idp-001" ? { ...c, userCount: mappedUsers.length, updatedAt: new Date().toISOString() } : c
        ));

        // Create default groups based on user roles
        const roleGroups = new Map<string, IdPGroup>();
        mappedUsers.forEach(u => {
          if (u.role && !roleGroups.has(u.role)) {
            const groupName = `AZ_ADP_${u.role.toUpperCase()}`;
            roleGroups.set(u.role, {
              id: `group-${u.role.toLowerCase()}`,
              displayName: groupName,
              description: `${u.role} role group`,
              providerId: "idp-001",
              providerGroupId: `group-${u.role.toLowerCase()}`,
              mappedRole: u.role,
              status: "active" as const,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
          }
        });

        if (roleGroups.size > 0) {
          setGroups(Array.from(roleGroups.values()));
          setConnections(prev => prev.map(c =>
            c.id === "idp-001" ? { ...c, groupCount: roleGroups.size } : c
          ));
        }
      }
    } catch (err) {
      console.error("Error fetching users from backend:", err);
    } finally {
      setSyncingUsers(false);
    }
  };

  // Initial load - try backend first, then auto-sync from Azure AD
  useEffect(() => {
    const initializeUsers = async () => {
      // First try backend API
      await fetchUsersFromBackend();
    };
    initializeUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-sync groups from Azure AD when account is available and no groups/users loaded
  useEffect(() => {
    if (account && groups.length === 0 && users.length === 0 && !syncing && !syncingUsers) {
      // Auto-sync groups on mount - this will trigger user sync via the next useEffect
      syncGroups();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account]);

  // Also load groups from user context if available
  useEffect(() => {
    if (user?.groups && user.groups.length > 0 && groups.length === 0) {
      const userGroups: IdPGroup[] = user.groups
        .filter(g => ALLOWED_GROUPS.includes(g.displayName))
        .map(g => ({
          id: g.id,
          displayName: g.displayName,
          description: g.description || null,
          providerId: "idp-001",
          providerGroupId: g.id,
          mappedRole: roleMappings[g.displayName] || "Unmapped",
          status: "active" as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }));
      setGroups(userGroups);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Auto-sync users from Azure AD when groups are loaded
  useEffect(() => {
    if (groups.length > 0 && users.length === 0 && account && !syncingUsers) {
      syncUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups, account]);

  // Update role mapping
  const updateRoleMapping = (groupName: string, role: string) => {
    setRoleMappings(prev => ({ ...prev, [groupName]: role }));
    setGroups(prev => prev.map(g =>
      g.displayName === groupName ? { ...g, mappedRole: role } : g
    ));
    toast({
      title: "Role Mapping Updated",
      description: `${groupName} is now mapped to ${role}.`,
    });
  };

  // Add new connection
  const handleAddConnection = () => {
    if (!newConnection.name || !newConnection.tenantId || !newConnection.clientId) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const conn: IdPConnection = {
      id: `idp-${Date.now()}`,
      name: newConnection.name,
      providerType: selectedProvider,
      tenantId: newConnection.tenantId,
      clientId: newConnection.clientId,
      status: "active",
      groupCount: 0,
      userCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setConnections(prev => [...prev, conn]);
    setAddDialogOpen(false);
    setNewConnection({ name: "", tenantId: "", clientId: "", clientSecret: "", redirectUri: window.location.origin });

    toast({
      title: "Connection Added",
      description: `${conn.name} has been added successfully.`,
    });
  };

  // Stats
  const totalConnections = connections.length;
  const activeConnections = connections.filter(c => c.status === "active").length;
  const totalGroups = groups.length;
  const providerTypes = [...new Set(connections.map(c => c.providerType))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title="Identity Providers"
        description="Manage Azure AD and other SSO connections for authentication."
        breadcrumbs={[
          { label: "Admin", href: "/admin" },
          { label: "Identity Providers" },
        ]}
      />

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        <AdminStatCard
          label="Total Connections"
          value={totalConnections}
          icon={<Link2 className="h-8 w-8 text-muted-foreground/30" />}
        />
        <AdminStatCard
          label="Active Connections"
          value={activeConnections}
          valueClassName="text-emerald-600"
          icon={<CheckCircle2 className="h-8 w-8 text-emerald-500/30" />}
        />
        <AdminStatCard
          label="Total Groups"
          value={totalGroups}
          icon={<Users className="h-8 w-8 text-muted-foreground/30" />}
        />
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground mb-1">Provider Types</div>
            <div className="flex items-center gap-2 mt-1">
              {providerTypes.map(type => (
                <Badge key={type} variant="outline" className="text-xs">
                  {getProviderName(type)}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content with Tabs */}
      <Card>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="border-b px-4">
            <TabsList className="h-12 bg-transparent p-0 gap-4">
              <TabsTrigger
                value="connections"
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-2"
              >
                Connections <Badge variant="secondary" className="ml-2 text-xs">{totalConnections}</Badge>
              </TabsTrigger>
              <TabsTrigger
                value="groups"
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-2"
              >
                Groups <Badge variant="secondary" className="ml-2 text-xs">{totalGroups}</Badge>
              </TabsTrigger>
              <TabsTrigger
                value="users"
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-2"
              >
                Users <Badge variant="secondary" className="ml-2 text-xs">{users.length}</Badge>
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-2"
              >
                Settings
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Connections Tab */}
          <TabsContent value="connections" className="p-0 m-0">
            <div className="flex">
              <div className="flex-1 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold">Identity Provider Connections</h3>
                    <p className="text-sm text-muted-foreground">Manage your Azure AD and other identity provider connections</p>
                  </div>
                  <Button className="gap-2" onClick={() => setAddDialogOpen(true)}>
                    <Plus className="h-4 w-4" /> Add Connection
                  </Button>
                </div>

                <div className="space-y-3">
                  {connections.map(conn => (
                    <div
                      key={conn.id}
                      className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => setSelectedConnection(conn)}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`h-12 w-12 ${getProviderBgColor(conn.providerType)} rounded-lg flex items-center justify-center`}>
                          {getProviderIcon(conn.providerType)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{conn.name}</span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {getProviderName(conn.providerType)} • {conn.tenantId.slice(0, 8)}...
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            Created: {format(new Date(conn.createdAt), "MM/dd/yyyy")} • Updated: {format(new Date(conn.updatedAt), "MM/dd/yyyy")}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">{conn.groupCount} groups</div>
                          <div className="text-xs text-muted-foreground">Client: {conn.clientId.slice(0, 8)}...</div>
                        </div>
                        <Badge
                          variant="outline"
                          className={conn.status === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-gray-50 text-gray-500"
                          }
                        >
                          {conn.status === "active" ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  ))}

                  {connections.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      <Link2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                      <p>No connections configured yet.</p>
                      <Button variant="outline" className="mt-4 gap-2" onClick={() => setAddDialogOpen(true)}>
                        <Plus className="h-4 w-4" /> Add your first connection
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions Sidebar */}
              <div className="w-64 border-l p-4 bg-muted/30">
                <h4 className="font-medium mb-3">Quick Actions</h4>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start gap-2" onClick={() => setAddDialogOpen(true)}>
                    <Plus className="h-4 w-4" /> Add Connection
                  </Button>
                  <Button variant="outline" className="w-full justify-start gap-2" disabled>
                    <UserPlus className="h-4 w-4" /> Import Users
                  </Button>
                  <Button variant="outline" className="w-full justify-start gap-2" onClick={syncGroups} disabled={syncing}>
                    {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                    Sync Connections
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Groups Tab */}
          <TabsContent value="groups" className="p-0 m-0">
            <div className="flex">
              <div className="flex-1 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold">Groups</h3>
                    <p className="text-sm text-muted-foreground">{groups.length} groups from identity providers</p>
                  </div>
                  <Button className="gap-2" onClick={syncGroups} disabled={syncing}>
                    {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Import Groups
                  </Button>
                </div>

                {groups.length > 0 ? (
                  <div className="space-y-3">
                    {groups.map(group => (
                      <div key={group.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Users className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold">{group.displayName}</div>
                            <div className="text-sm text-muted-foreground">
                              {group.description || `azure.group.${group.displayName}`}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              Created: {format(new Date(group.createdAt), "MM/dd/yyyy")} • Updated: {format(new Date(group.updatedAt), "MM/dd/yyyy")}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-muted-foreground mb-1">{group.providerGroupId.slice(0, 8)}...</div>
                            <div className="text-xs text-muted-foreground">Azure Group ID</div>
                          </div>
                          <Select
                            value={group.mappedRole}
                            onValueChange={(val) => updateRoleMapping(group.displayName, val)}
                          >
                            <SelectTrigger className="w-[120px] h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Admin">Admin</SelectItem>
                              <SelectItem value="Analyst">Analyst</SelectItem>
                              <SelectItem value="Submitter">Submitter</SelectItem>
                              <SelectItem value="Viewer">Viewer</SelectItem>
                              <SelectItem value="Unmapped">Unmapped</SelectItem>
                            </SelectContent>
                          </Select>
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                            Active
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>No groups imported yet.</p>
                    <Button variant="outline" className="mt-4 gap-2" onClick={syncGroups}>
                      <Download className="h-4 w-4" /> Import Groups from Azure AD
                    </Button>
                  </div>
                )}
              </div>

              {/* Quick Actions Sidebar */}
              <div className="w-64 border-l p-4 bg-muted/30">
                <h4 className="font-medium mb-3">Quick Actions</h4>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start gap-2" onClick={() => setActiveTab("connections")}>
                    <ArrowLeft className="h-4 w-4" /> Back to Overview
                  </Button>
                  <Button variant="outline" className="w-full justify-start gap-2" disabled>
                    <UserPlus className="h-4 w-4" /> Import Users
                  </Button>
                  <Button variant="outline" className="w-full justify-start gap-2" onClick={syncGroups} disabled={syncing}>
                    {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                    Sync Connection
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="p-0 m-0">
            <div className="flex">
              <div className="flex-1 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold">Users</h3>
                    <p className="text-sm text-muted-foreground">
                      {users.length > 0 ? `${users.length} users synced from identity providers` : "Users synced from identity providers"}
                    </p>
                  </div>
                  <Button className="gap-2" onClick={syncUsers} disabled={syncingUsers}>
                    {syncingUsers ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                    Import Users
                  </Button>
                </div>

                {users.length > 0 ? (
                  <div className="space-y-3">
                    {users.map(u => (
                      <div key={u.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 bg-orange-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-semibold text-orange-700">
                              {u.displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold">{u.displayName}</div>
                            <div className="text-sm text-muted-foreground">{u.email}</div>
                            {u.groups.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {u.groups.map(g => (
                                  <span key={g} className="text-xs bg-muted px-1.5 py-0.5 rounded">{g}</span>
                                ))}
                              </div>
                            )}
                          </div>
                          <Badge variant="outline" className={getRoleClass(u.role)}>
                            {u.role}
                          </Badge>
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                            Active
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : user ? (
                  <div className="space-y-3">
                    {/* Show current user as fallback */}
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 bg-orange-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-orange-700">
                            {user.displayName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold">{user.displayName}</div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                        <div className="text-right text-sm">
                          <div className="text-muted-foreground">{user.jobTitle || "—"}</div>
                        </div>
                        <Badge variant="outline" className={getRoleClass(user.uiRoles.includes('admin') ? 'Admin' : user.uiRoles.includes('analyst') ? 'Analyst' : 'Viewer')}>
                          {user.uiRoles.includes('admin') ? 'Admin' : user.uiRoles.includes('analyst') ? 'Analyst' : user.uiRoles.includes('submitter') ? 'Submitter' : 'Viewer'}
                        </Badge>
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                          Active
                        </Badge>
                      </div>
                    </div>
                    <div className="text-center py-6 text-muted-foreground border rounded-lg bg-muted/30">
                      <p className="text-sm">Click "Import Users" to fetch all users from Azure AD.</p>
                      <p className="text-xs mt-1">Requires User.Read.All permission with admin consent.</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>No users imported yet.</p>
                    <Button variant="outline" className="mt-4 gap-2" onClick={syncUsers} disabled={syncingUsers}>
                      {syncingUsers ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                      Import Users from Azure AD
                    </Button>
                  </div>
                )}
              </div>

              {/* Quick Actions Sidebar */}
              <div className="w-64 border-l p-4 bg-muted/30">
                <h4 className="font-medium mb-3">Quick Actions</h4>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start gap-2" onClick={syncUsers} disabled={syncingUsers}>
                    {syncingUsers ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                    Import Users
                  </Button>
                  <Button variant="outline" className="w-full justify-start gap-2" onClick={syncUsers} disabled={syncingUsers}>
                    {syncingUsers ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                    Sync Users
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="p-6">
            <div className="max-w-2xl">
              <h3 className="font-semibold mb-4">SSO Configuration</h3>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Client ID</Label>
                  <Input value={clientId} readOnly className="font-mono text-sm bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Tenant ID</Label>
                  <Input value={tenantId} readOnly className="font-mono text-sm bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Authority URL</Label>
                  <Input
                    value={`https://login.microsoftonline.com/${tenantId}`}
                    readOnly
                    className="font-mono text-xs bg-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Redirect URI</Label>
                  <Input value={window.location.origin} readOnly className="font-mono text-sm bg-muted" />
                </div>

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mt-6">
                  <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-blue-800">Microsoft Entra ID Integration</div>
                      <div className="text-sm text-blue-700 mt-1">
                        SSO is configured with Microsoft Entra ID (Azure AD). Users sign in with their organizational accounts.
                      </div>
                      <Button
                        variant="link"
                        className="mt-2 h-auto p-0 text-blue-600 gap-1"
                        onClick={() => window.open(`https://portal.azure.com/#view/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/~/Overview`, '_blank')}
                      >
                        View in Azure Portal <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>

                <SettingRow
                  label="Auto-provision Users"
                  description="Automatically create users on first login"
                  className="mt-4"
                >
                  <Switch defaultChecked />
                </SettingRow>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      {/* Add Connection Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-lg !bg-white">
          <DialogHeader className="text-center">
            <div className="mx-auto h-16 w-16 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
              <Building2 className="h-8 w-8 text-blue-600" />
            </div>
            <DialogTitle>Connect Your Identity Provider</DialogTitle>
            <DialogDescription>
              Connect your identity provider to enable SSO and group synchronization.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="config" className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="config" className="gap-2">
                <Settings className="h-4 w-4" /> Configuration
              </TabsTrigger>
              <TabsTrigger value="instructions" className="gap-2">
                <Eye className="h-4 w-4" /> Setup Instructions
              </TabsTrigger>
            </TabsList>

            <TabsContent value="config" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Provider Type</Label>
                <Select value={selectedProvider} onValueChange={(v) => setSelectedProvider(v as ProviderType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="azure-ad">Azure AD / Entra ID</SelectItem>
                    <SelectItem value="aws-cognito">AWS Cognito</SelectItem>
                    <SelectItem value="okta">Okta</SelectItem>
                    <SelectItem value="auth0">Auth0</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Connection Name (Optional)</Label>
                <Input
                  placeholder="My Azure AD Connection"
                  value={newConnection.name}
                  onChange={(e) => setNewConnection(prev => ({ ...prev, name: e.target.value }))}
                />
                <p className="text-xs text-muted-foreground">Choose a name to identify this connection.</p>
              </div>

              <div className="space-y-2">
                <Label>Tenant ID *</Label>
                <Input
                  placeholder="00000000-0000-0000-0000-000000000000"
                  value={newConnection.tenantId}
                  onChange={(e) => setNewConnection(prev => ({ ...prev, tenantId: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Application (Client) ID *</Label>
                <Input
                  placeholder="00000000-0000-0000-0000-000000000000"
                  value={newConnection.clientId}
                  onChange={(e) => setNewConnection(prev => ({ ...prev, clientId: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Client Secret *</Label>
                <Input
                  type="password"
                  placeholder="Enter your client secret"
                  value={newConnection.clientSecret}
                  onChange={(e) => setNewConnection(prev => ({ ...prev, clientSecret: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Redirect URI *</Label>
                <Input
                  value={newConnection.redirectUri}
                  onChange={(e) => setNewConnection(prev => ({ ...prev, redirectUri: e.target.value }))}
                />
                <p className="text-xs text-muted-foreground">This should match the redirect URI configured in your IdP.</p>
              </div>
            </TabsContent>

            <TabsContent value="instructions" className="mt-4">
              <div className="space-y-4 text-sm">
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">1. Register an application in Azure AD</h4>
                  <p className="text-muted-foreground">Go to Azure Portal → Azure Active Directory → App registrations → New registration</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">2. Configure authentication</h4>
                  <p className="text-muted-foreground">Add the redirect URI and enable ID tokens under Authentication settings.</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">3. Grant API permissions</h4>
                  <p className="text-muted-foreground">Add Microsoft Graph permissions: User.Read, GroupMember.Read.All</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">4. Create a client secret</h4>
                  <p className="text-muted-foreground">Under Certificates & secrets, create a new client secret and copy the value.</p>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddConnection}>
              Connect Tenant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
