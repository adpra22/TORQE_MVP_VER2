import { useState, useEffect } from "react";
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ExternalLink,
  Settings,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Loader2,
  Key,
  Globe,
  Server,
  Clock,
  Trash2,
  TestTube,
  Link as LinkIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface Integration {
  id?: string;
  integration_type: string;
  display_name: string;
  is_active: boolean;
  base_url?: string;
  api_version?: string;
  auth_type?: string;
  project_key?: string;
  issue_type?: string;
  sync_enabled: boolean;
  sync_frequency_minutes: number;
  last_sync_at?: string;
  last_sync_status?: string;
}

const INTEGRATION_TYPES = [
  {
    type: "jira",
    name: "Jira",
    description: "Atlassian Jira for issue tracking",
    icon: "https://www.atlassian.com/favicon.ico",
    color: "bg-blue-500",
  },
  {
    type: "servicenow",
    name: "ServiceNow",
    description: "ServiceNow IT Service Management",
    icon: "/servicenow-icon.png",
    color: "bg-green-500",
  },
  {
    type: "azure_devops",
    name: "Azure DevOps",
    description: "Microsoft Azure DevOps work items",
    icon: "/azure-devops-icon.png",
    color: "bg-blue-600",
  },
];

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [configureOpen, setConfigureOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  // Form state
  const [formData, setFormData] = useState<Partial<Integration>>({
    is_active: false,
    sync_enabled: false,
    sync_frequency_minutes: 15,
    auth_type: "api_token",
  });

  // Fetch integrations
  useEffect(() => {
    async function fetchIntegrations() {
      try {
        const token = localStorage.getItem("auth_token");
        const response = await fetch(`${API_BASE_URL}/integrations`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (data.success) {
          setIntegrations(data.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch integrations:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchIntegrations();
  }, []);

  const openConfigureDialog = (type: string) => {
    const existing = integrations.find(i => i.integration_type === type);
    if (existing) {
      setFormData(existing);
    } else {
      const typeInfo = INTEGRATION_TYPES.find(t => t.type === type);
      setFormData({
        integration_type: type,
        display_name: typeInfo?.name || type,
        is_active: false,
        sync_enabled: false,
        sync_frequency_minutes: 15,
        auth_type: "api_token",
      });
    }
    setSelectedType(type);
    setConfigureOpen(true);
  };

  const handleSave = async () => {
    if (!formData.base_url) {
      toast.error("Base URL is required");
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`${API_BASE_URL}/integrations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (data.success) {
        setIntegrations(prev => {
          const existing = prev.findIndex(i => i.integration_type === formData.integration_type);
          if (existing >= 0) {
            const updated = [...prev];
            updated[existing] = data.data;
            return updated;
          }
          return [...prev, data.data];
        });
        toast.success("Integration saved");
        setConfigureOpen(false);
      } else {
        toast.error(data.error || "Failed to save");
      }
    } catch (err) {
      toast.error("Failed to save integration");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    if (!selectedType) return;

    setIsTesting(true);
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`${API_BASE_URL}/integrations/${selectedType}/test`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Connection successful", { description: data.message });
      } else {
        toast.error("Connection failed", { description: data.error });
      }
    } catch (err) {
      toast.error("Connection test failed");
    } finally {
      setIsTesting(false);
    }
  };

  const handleSync = async (type: string) => {
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`${API_BASE_URL}/integrations/${type}/sync`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Sync completed");
        // Refresh integrations
        const fetchResponse = await fetch(`${API_BASE_URL}/integrations`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const fetchData = await fetchResponse.json();
        if (fetchData.success) {
          setIntegrations(fetchData.data || []);
        }
      } else {
        toast.error("Sync failed", { description: data.error });
      }
    } catch (err) {
      toast.error("Sync failed");
    }
  };

  const handleDelete = async (type: string) => {
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`${API_BASE_URL}/integrations/${type}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (data.success) {
        setIntegrations(prev => prev.filter(i => i.integration_type !== type));
        toast.success("Integration removed");
      } else {
        toast.error(data.error || "Failed to remove");
      }
    } catch (err) {
      toast.error("Failed to remove integration");
    }
  };

  const getIntegration = (type: string) => integrations.find(i => i.integration_type === type);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">External Integrations</h1>
        <p className="text-muted-foreground mt-1">
          Configure connections to external ticketing and incident management systems.
        </p>
      </div>

      {/* Integration Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {INTEGRATION_TYPES.map((intType) => {
          const integration = getIntegration(intType.type);
          const isConfigured = !!integration;
          const isActive = integration?.is_active || false;

          return (
            <Card key={intType.type} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", intType.color)}>
                      <Server className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{intType.name}</CardTitle>
                      <CardDescription className="text-xs">{intType.description}</CardDescription>
                    </div>
                  </div>
                  {isConfigured && (
                    <Badge
                      variant="outline"
                      className={cn(
                        isActive
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {isActive ? "Active" : "Inactive"}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {isConfigured ? (
                  <>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Globe className="h-4 w-4" />
                        <span className="truncate">{integration.base_url}</span>
                      </div>
                      {integration.project_key && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <LinkIcon className="h-4 w-4" />
                          <span>Project: {integration.project_key}</span>
                        </div>
                      )}
                      {integration.last_sync_at && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>Last sync: {format(new Date(integration.last_sync_at), "MMM d, h:mm a")}</span>
                          {integration.last_sync_status === "success" ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => openConfigureDialog(intType.type)}
                      >
                        <Settings className="h-4 w-4 mr-1" />
                        Configure
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSync(intType.type)}
                        disabled={!isActive}
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">
                      Not configured. Set up this integration to sync incidents.
                    </p>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => openConfigureDialog(intType.type)}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Configure Integration
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Configuration Dialog */}
      <Dialog open={configureOpen} onOpenChange={setConfigureOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>
              Configure {INTEGRATION_TYPES.find(t => t.type === selectedType)?.name || "Integration"}
            </DialogTitle>
            <DialogDescription>
              Set up the connection to your external ticketing system using a service account.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            {/* Active Toggle */}
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
              <div className="space-y-0.5">
                <Label>Enable Integration</Label>
                <p className="text-xs text-muted-foreground">
                  Activate this integration for incident syncing
                </p>
              </div>
              <Switch
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
              />
            </div>

            <Separator />

            {/* Connection Settings */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm">Connection Settings</h4>

              <div className="space-y-2">
                <Label htmlFor="base_url">Base URL *</Label>
                <Input
                  id="base_url"
                  placeholder={selectedType === "jira" ? "https://your-domain.atlassian.net" : "https://your-instance.service-now.com"}
                  value={formData.base_url || ""}
                  onChange={(e) => setFormData(prev => ({ ...prev, base_url: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="api_version">API Version</Label>
                  <Input
                    id="api_version"
                    placeholder={selectedType === "jira" ? "3" : "v1"}
                    value={formData.api_version || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, api_version: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Auth Type</Label>
                  <Select
                    value={formData.auth_type || "api_token"}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, auth_type: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="api_token">API Token</SelectItem>
                      <SelectItem value="oauth2">OAuth 2.0</SelectItem>
                      <SelectItem value="basic">Basic Auth</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            {/* Project Settings */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm">Project Settings</h4>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="project_key">Project Key</Label>
                  <Input
                    id="project_key"
                    placeholder={selectedType === "jira" ? "TMSIS" : "Project ID"}
                    value={formData.project_key || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, project_key: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="issue_type">Issue Type</Label>
                  <Input
                    id="issue_type"
                    placeholder={selectedType === "jira" ? "Bug" : "incident"}
                    value={formData.issue_type || ""}
                    onChange={(e) => setFormData(prev => ({ ...prev, issue_type: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Sync Settings */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Auto-Sync</Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically sync incidents on a schedule
                  </p>
                </div>
                <Switch
                  checked={formData.sync_enabled}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, sync_enabled: checked }))}
                />
              </div>

              {formData.sync_enabled && (
                <div className="space-y-2">
                  <Label>Sync Frequency</Label>
                  <Select
                    value={String(formData.sync_frequency_minutes || 15)}
                    onValueChange={(v) => setFormData(prev => ({ ...prev, sync_frequency_minutes: parseInt(v) }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">Every 5 minutes</SelectItem>
                      <SelectItem value="15">Every 15 minutes</SelectItem>
                      <SelectItem value="30">Every 30 minutes</SelectItem>
                      <SelectItem value="60">Every hour</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Note about API credentials */}
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm">
              <div className="flex items-start gap-2">
                <Key className="h-4 w-4 text-amber-600 mt-0.5" />
                <div className="text-amber-800">
                  <p className="font-medium">API Credentials</p>
                  <p className="text-amber-700 text-xs mt-1">
                    API tokens and credentials are stored securely and encrypted. Contact your administrator
                    to configure the service account credentials in the environment settings.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            {formData.id && (
              <Button
                variant="outline"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => {
                  if (selectedType) {
                    handleDelete(selectedType);
                    setConfigureOpen(false);
                  }
                }}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Remove
              </Button>
            )}
            <div className="flex-1" />
            <Button variant="outline" onClick={handleTest} disabled={isTesting || !formData.base_url}>
              {isTesting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <TestTube className="h-4 w-4 mr-2" />
              )}
              Test Connection
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Help Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Integration Help</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <div>
            <h4 className="font-medium text-foreground">Jira Integration</h4>
            <p>
              To connect to Jira Cloud, you'll need an API token from{" "}
              <a href="https://id.atlassian.com/manage-profile/security/api-tokens" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                Atlassian API Tokens <ExternalLink className="h-3 w-3 inline" />
              </a>
              . Use a service account email and the generated token.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-foreground">ServiceNow Integration</h4>
            <p>
              ServiceNow requires OAuth 2.0 client credentials or a dedicated integration user.
              Contact your ServiceNow administrator for the instance URL and credentials.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-foreground">Azure DevOps Integration</h4>
            <p>
              Create a Personal Access Token (PAT) with Work Items read/write permissions from{" "}
              <a href="https://dev.azure.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                Azure DevOps <ExternalLink className="h-3 w-3 inline" />
              </a>
              .
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
