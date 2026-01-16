import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  ChevronLeft,
  Mail,
  Slack,
  Smartphone,
  XCircle,
  AlertTriangle,
  Check,
  Send,
  Save,
  RotateCcw,
  Loader2,
  Plus,
  Bell,
  Clock,
  Zap,
  FileText,
  Shield,
  Users,
  Settings,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Info,
  Hash,
  Webhook,
  TestTube
} from "lucide-react";

// Notification event categories and types
const EVENT_CATEGORIES = {
  submissions: {
    label: "Submissions",
    icon: FileText,
    events: [
      { id: "submission_created", label: "Submission Created", description: "When a new submission is created" },
      { id: "submission_updated", label: "Submission Updated", description: "When a submission is modified" },
      { id: "submission_deleted", label: "Submission Deleted", description: "When a submission is removed" },
      { id: "submission_status_changed", label: "Status Changed", description: "When submission status changes" },
    ]
  },
  validations: {
    label: "Validations & DQ Runs",
    icon: CheckCircle,
    events: [
      { id: "validation_started", label: "Validation Started", description: "When validation begins" },
      { id: "validation_completed", label: "Validation Completed", description: "When validation finishes" },
      { id: "validation_failed", label: "Validation Failed", description: "When validation encounters errors" },
      { id: "dq_run_started", label: "DQ Run Started", description: "When DQ assessment begins" },
      { id: "dq_run_completed", label: "DQ Run Completed", description: "When DQ assessment finishes" },
    ]
  },
  thresholds: {
    label: "Thresholds & Alerts",
    icon: AlertTriangle,
    events: [
      { id: "critical_breach", label: "Critical Threshold Breach", description: "Score falls below critical threshold" },
      { id: "warning_breach", label: "Warning Threshold Breach", description: "Score falls below warning threshold" },
      { id: "threshold_updated", label: "Threshold Updated", description: "When threshold values are changed" },
      { id: "quality_score_low", label: "Low Quality Score", description: "Overall quality score is below acceptable" },
    ]
  },
  security: {
    label: "Security & Access",
    icon: Shield,
    events: [
      { id: "user_login", label: "User Login", description: "When a user signs in" },
      { id: "user_added", label: "User Added", description: "When a new user is added" },
      { id: "user_removed", label: "User Removed", description: "When a user is removed" },
      { id: "role_changed", label: "Role Changed", description: "When user permissions change" },
      { id: "failed_login", label: "Failed Login Attempt", description: "When login attempt fails" },
    ]
  },
  system: {
    label: "System & Sync",
    icon: Settings,
    events: [
      { id: "cms_sync_completed", label: "CMS Sync Completed", description: "When CMS measures sync finishes" },
      { id: "cms_sync_failed", label: "CMS Sync Failed", description: "When CMS sync encounters errors" },
      { id: "system_error", label: "System Error", description: "Critical system errors" },
      { id: "scheduled_report", label: "Scheduled Report Ready", description: "When scheduled reports are generated" },
    ]
  },
};

// Severity levels
const SEVERITY_LEVELS = [
  { id: "critical", label: "Critical", color: "bg-red-500", description: "Immediate action required" },
  { id: "high", label: "High", color: "bg-orange-500", description: "Important, needs attention" },
  { id: "medium", label: "Medium", color: "bg-yellow-500", description: "Should be reviewed soon" },
  { id: "low", label: "Low", color: "bg-blue-500", description: "Informational" },
];

// Digest frequency options
const DIGEST_OPTIONS = [
  { value: "realtime", label: "Real-time", description: "Send immediately" },
  { value: "hourly", label: "Hourly Digest", description: "Group notifications hourly" },
  { value: "daily", label: "Daily Digest", description: "Send daily summary" },
  { value: "weekly", label: "Weekly Digest", description: "Send weekly summary" },
];

interface NotificationSettings {
  email: {
    enabled: boolean;
    recipients: string[];
    events: string[];
    severities: string[];
    digestFrequency: string;
    includeDetails: boolean;
  };
  slack: {
    enabled: boolean;
    webhookUrl: string;
    channel: string;
    events: string[];
    severities: string[];
    mentionUsers: string;
    includePreview: boolean;
  };
  teams: {
    enabled: boolean;
    webhookUrl: string;
    events: string[];
    severities: string[];
    includeAdaptiveCard: boolean;
  };
  sms: {
    enabled: boolean;
    phoneNumbers: string[];
    events: string[];
    onlyCritical: boolean;
  };
  schedule: {
    quietHoursEnabled: boolean;
    quietHoursStart: string;
    quietHoursEnd: string;
    overrideForCritical: boolean;
    timezone: string;
  };
}

const DEFAULT_SETTINGS: NotificationSettings = {
  email: {
    enabled: true,
    recipients: [],
    events: ["critical_breach", "validation_failed", "system_error"],
    severities: ["critical", "high"],
    digestFrequency: "realtime",
    includeDetails: true,
  },
  slack: {
    enabled: false,
    webhookUrl: "",
    channel: "#torqe-alerts",
    events: ["critical_breach", "validation_completed", "dq_run_completed"],
    severities: ["critical", "high", "medium"],
    mentionUsers: "",
    includePreview: true,
  },
  teams: {
    enabled: false,
    webhookUrl: "",
    events: ["critical_breach", "validation_failed"],
    severities: ["critical", "high"],
    includeAdaptiveCard: true,
  },
  sms: {
    enabled: false,
    phoneNumbers: [],
    events: ["critical_breach", "system_error"],
    onlyCritical: true,
  },
  schedule: {
    quietHoursEnabled: true,
    quietHoursStart: "22:00",
    quietHoursEnd: "07:00",
    overrideForCritical: true,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  },
};

const STORAGE_KEY = "torqe_notification_settings";

export default function AdminNotifications() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [originalSettings, setOriginalSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [testingChannel, setTestingChannel] = useState<string | null>(null);

  // Form inputs
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");

  // Load settings from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSettings(parsed);
        setOriginalSettings(parsed);
      } catch (e) {
        console.error("Failed to load notification settings:", e);
      }
    }
  }, []);

  // Check for changes
  useEffect(() => {
    setHasChanges(JSON.stringify(settings) !== JSON.stringify(originalSettings));
  }, [settings, originalSettings]);

  // Save settings
  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setOriginalSettings(settings);
      toast({
        title: "Settings saved",
        description: "Your notification preferences have been updated.",
      });
    } catch (error) {
      toast({
        title: "Error saving settings",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Discard changes
  const handleDiscard = () => {
    setSettings(originalSettings);
    setNewEmail("");
    setNewPhone("");
    toast({
      title: "Changes discarded",
      description: "Your changes have been reverted.",
    });
  };

  // Add email recipient
  const addEmailRecipient = () => {
    const email = newEmail.trim().toLowerCase();
    if (!email) return;

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    if (settings.email.recipients.includes(email)) {
      toast({
        title: "Duplicate email",
        description: "This email is already in the list.",
        variant: "destructive",
      });
      return;
    }

    setSettings(prev => ({
      ...prev,
      email: {
        ...prev.email,
        recipients: [...prev.email.recipients, email],
      }
    }));
    setNewEmail("");
  };

  // Remove email recipient
  const removeEmailRecipient = (email: string) => {
    setSettings(prev => ({
      ...prev,
      email: {
        ...prev.email,
        recipients: prev.email.recipients.filter(e => e !== email),
      }
    }));
  };

  // Add phone number
  const addPhoneNumber = () => {
    const phone = newPhone.trim().replace(/[^+\d]/g, "");
    if (!phone) return;

    // Basic phone validation
    if (phone.length < 10) {
      toast({
        title: "Invalid phone number",
        description: "Please enter a valid phone number.",
        variant: "destructive",
      });
      return;
    }

    if (settings.sms.phoneNumbers.includes(phone)) {
      toast({
        title: "Duplicate number",
        description: "This phone number is already in the list.",
        variant: "destructive",
      });
      return;
    }

    setSettings(prev => ({
      ...prev,
      sms: {
        ...prev.sms,
        phoneNumbers: [...prev.sms.phoneNumbers, phone],
      }
    }));
    setNewPhone("");
  };

  // Remove phone number
  const removePhoneNumber = (phone: string) => {
    setSettings(prev => ({
      ...prev,
      sms: {
        ...prev.sms,
        phoneNumbers: prev.sms.phoneNumbers.filter(p => p !== phone),
      }
    }));
  };

  // Toggle event subscription
  const toggleEvent = (channel: keyof Pick<NotificationSettings, 'email' | 'slack' | 'teams' | 'sms'>, eventId: string) => {
    setSettings(prev => {
      const currentEvents = prev[channel].events;
      const newEvents = currentEvents.includes(eventId)
        ? currentEvents.filter(e => e !== eventId)
        : [...currentEvents, eventId];
      return {
        ...prev,
        [channel]: {
          ...prev[channel],
          events: newEvents,
        }
      };
    });
  };

  // Toggle severity
  const toggleSeverity = (channel: keyof Pick<NotificationSettings, 'email' | 'slack' | 'teams'>, severityId: string) => {
    setSettings(prev => {
      const currentSeverities = prev[channel].severities;
      const newSeverities = currentSeverities.includes(severityId)
        ? currentSeverities.filter(s => s !== severityId)
        : [...currentSeverities, severityId];
      return {
        ...prev,
        [channel]: {
          ...prev[channel],
          severities: newSeverities,
        }
      };
    });
  };

  // Test notification channel
  const testChannel = async (channel: string) => {
    setTestingChannel(channel);
    try {
      switch (channel) {
        case "email":
          if (settings.email.recipients.length === 0) {
            toast({
              title: "Test failed",
              description: "Add at least one email recipient first.",
              variant: "destructive",
            });
            return;
          }
          // Simulate email send (would need backend)
          await new Promise(resolve => setTimeout(resolve, 1000));
          toast({
            title: "Email test",
            description: `Test would be sent to: ${settings.email.recipients.join(", ")}`,
          });
          break;

        case "slack":
          if (!settings.slack.webhookUrl) {
            toast({
              title: "Test failed",
              description: "Enter a Slack webhook URL first.",
              variant: "destructive",
            });
            return;
          }
          if (!settings.slack.webhookUrl.startsWith("https://hooks.slack.com/")) {
            toast({
              title: "Test failed",
              description: "Invalid Slack webhook URL. Must start with https://hooks.slack.com/",
              variant: "destructive",
            });
            return;
          }
          // Actually POST to Slack webhook
          try {
            const slackResponse = await fetch(settings.slack.webhookUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                channel: settings.slack.channel,
                username: "TorQE Notifications",
                icon_emoji: ":bell:",
                blocks: [
                  {
                    type: "header",
                    text: { type: "plain_text", text: "TorQE Test Notification", emoji: true }
                  },
                  {
                    type: "section",
                    text: {
                      type: "mrkdwn",
                      text: `*This is a test notification from TorQE*\n\nIf you're seeing this, your Slack integration is working correctly!\n\n_Sent at ${new Date().toLocaleString()}_`
                    }
                  },
                  {
                    type: "context",
                    elements: [
                      { type: "mrkdwn", text: `Channel: ${settings.slack.channel}` }
                    ]
                  }
                ]
              }),
            });
            if (slackResponse.ok) {
              toast({
                title: "Slack test sent!",
                description: `Check ${settings.slack.channel} for the test message.`,
              });
            } else {
              throw new Error("Slack webhook returned error");
            }
          } catch (err) {
            toast({
              title: "Slack test failed",
              description: "Could not reach Slack webhook. Check the URL and try again.",
              variant: "destructive",
            });
          }
          break;

        case "teams":
          if (!settings.teams.webhookUrl) {
            toast({
              title: "Test failed",
              description: "Enter a Teams webhook URL first.",
              variant: "destructive",
            });
            return;
          }
          // Actually POST to Teams webhook
          try {
            const teamsPayload = settings.teams.includeAdaptiveCard
              ? {
                  type: "message",
                  attachments: [
                    {
                      contentType: "application/vnd.microsoft.card.adaptive",
                      content: {
                        $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
                        type: "AdaptiveCard",
                        version: "1.4",
                        body: [
                          {
                            type: "TextBlock",
                            size: "Large",
                            weight: "Bolder",
                            text: "TorQE Test Notification",
                            style: "heading"
                          },
                          {
                            type: "TextBlock",
                            text: "This is a test notification from TorQE. If you're seeing this, your Teams integration is working correctly!",
                            wrap: true
                          },
                          {
                            type: "FactSet",
                            facts: [
                              { title: "Status", value: "Connected" },
                              { title: "Time", value: new Date().toLocaleString() }
                            ]
                          }
                        ],
                        actions: [
                          {
                            type: "Action.OpenUrl",
                            title: "Open TorQE",
                            url: window.location.origin
                          }
                        ]
                      }
                    }
                  ]
                }
              : {
                  "@type": "MessageCard",
                  "@context": "http://schema.org/extensions",
                  themeColor: "F97316",
                  summary: "TorQE Test Notification",
                  sections: [
                    {
                      activityTitle: "TorQE Test Notification",
                      activitySubtitle: new Date().toLocaleString(),
                      text: "This is a test notification from TorQE. If you're seeing this, your Teams integration is working correctly!"
                    }
                  ]
                };

            const teamsResponse = await fetch(settings.teams.webhookUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(teamsPayload),
            });
            if (teamsResponse.ok) {
              toast({
                title: "Teams test sent!",
                description: "Check your Teams channel for the test message.",
              });
            } else {
              throw new Error("Teams webhook returned error");
            }
          } catch (err) {
            toast({
              title: "Teams test failed",
              description: "Could not reach Teams webhook. Check the URL and try again.",
              variant: "destructive",
            });
          }
          break;

        case "sms":
          if (settings.sms.phoneNumbers.length === 0) {
            toast({
              title: "Test failed",
              description: "Add at least one phone number first.",
              variant: "destructive",
            });
            return;
          }
          // Simulate SMS (would need Twilio/backend)
          await new Promise(resolve => setTimeout(resolve, 1000));
          toast({
            title: "SMS test",
            description: `Test would be sent to: ${settings.sms.phoneNumbers.map(formatPhone).join(", ")}`,
          });
          break;
      }
    } catch (error) {
      toast({
        title: "Test failed",
        description: "Could not send test notification.",
        variant: "destructive",
      });
    } finally {
      setTestingChannel(null);
    }
  };

  // Format phone number for display
  const formatPhone = (phone: string) => {
    if (phone.startsWith("+1") && phone.length === 12) {
      return `+1 (${phone.slice(2, 5)}) ${phone.slice(5, 8)}-${phone.slice(8)}`;
    }
    return phone;
  };

  // Get all events as flat array
  const getAllEvents = () => {
    return Object.values(EVENT_CATEGORIES).flatMap(cat => cat.events);
  };

  // Count enabled events for a channel
  const countEnabledEvents = (channel: keyof Pick<NotificationSettings, 'email' | 'slack' | 'teams' | 'sms'>) => {
    return settings[channel].events.length;
  };

  return (
    <div className="space-y-6">
      {/* Header with Breadcrumb */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link href="/admin" className="hover:text-foreground">Admin</Link>
            <ChevronLeft className="h-4 w-4 rotate-180" />
            <span className="text-foreground">Notifications</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground mt-1">Configure alerts, email notifications, and integrations.</p>
        </div>
        <div className="flex gap-2">
          {hasChanges && (
            <Button variant="outline" onClick={handleDiscard} disabled={isSaving}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Discard
            </Button>
          )}
          <Button onClick={handleSave} disabled={!hasChanges || isSaving}>
            {isSaving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>
      </div>

      {/* Unsaved changes banner */}
      {hasChanges && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-3">
          <Info className="h-5 w-5 text-amber-600" />
          <span className="text-sm text-amber-800">You have unsaved changes. Don't forget to save before leaving.</span>
        </div>
      )}

      <Tabs defaultValue="channels" className="space-y-6">
        <TabsList>
          <TabsTrigger value="channels" className="gap-2">
            <Bell className="h-4 w-4" />
            Channels
          </TabsTrigger>
          <TabsTrigger value="events" className="gap-2">
            <Zap className="h-4 w-4" />
            Events
          </TabsTrigger>
          <TabsTrigger value="schedule" className="gap-2">
            <Clock className="h-4 w-4" />
            Schedule
          </TabsTrigger>
        </TabsList>

        {/* Channels Tab */}
        <TabsContent value="channels" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Email Notifications */}
            <Card className={settings.email.enabled ? "border-orange-200" : ""}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${settings.email.enabled ? "bg-orange-100" : "bg-muted"}`}>
                      <Mail className={`h-5 w-5 ${settings.email.enabled ? "text-orange-600" : "text-muted-foreground"}`} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Email Notifications</CardTitle>
                      <CardDescription>Send notifications via email</CardDescription>
                    </div>
                  </div>
                  <Switch
                    checked={settings.email.enabled}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      email: { ...prev.email, enabled: checked }
                    }))}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Recipients ({settings.email.recipients.length})</Label>
                  <div className="flex flex-wrap gap-2 min-h-[32px]">
                    {settings.email.recipients.map(email => (
                      <Badge key={email} variant="secondary" className="gap-1 py-1">
                        {email}
                        <XCircle
                          className="h-3 w-3 cursor-pointer hover:text-destructive"
                          onClick={() => removeEmailRecipient(email)}
                        />
                      </Badge>
                    ))}
                    {settings.email.recipients.length === 0 && (
                      <span className="text-sm text-muted-foreground">No recipients added</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="email@example.com"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addEmailRecipient()}
                    />
                    <Button variant="outline" size="icon" onClick={addEmailRecipient}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Delivery Frequency</Label>
                  <Select
                    value={settings.email.digestFrequency}
                    onValueChange={(value) => setSettings(prev => ({
                      ...prev,
                      email: { ...prev.email, digestFrequency: value }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue>
                        {DIGEST_OPTIONS.find(o => o.value === settings.email.digestFrequency)?.label}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {DIGEST_OPTIONS.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          <div className="flex items-center justify-between gap-4">
                            <span className="font-medium">{opt.label}</span>
                            <span className="text-xs text-muted-foreground">{opt.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Include Detailed Information</Label>
                    <p className="text-xs text-muted-foreground">Add context and data to email body</p>
                  </div>
                  <Switch
                    checked={settings.email.includeDetails}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      email: { ...prev.email, includeDetails: checked }
                    }))}
                  />
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => testChannel("email")}
                  disabled={testingChannel === "email" || !settings.email.enabled}
                >
                  {testingChannel === "email" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <TestTube className="h-4 w-4" />
                  )}
                  Send Test Email
                </Button>
              </CardFooter>
            </Card>

            {/* Slack Integration */}
            <Card className={settings.slack.enabled ? "border-purple-200" : ""}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${settings.slack.enabled ? "bg-purple-100" : "bg-muted"}`}>
                      <Hash className={`h-5 w-5 ${settings.slack.enabled ? "text-purple-600" : "text-muted-foreground"}`} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Slack Integration</CardTitle>
                      <CardDescription>Post notifications to Slack channels</CardDescription>
                    </div>
                  </div>
                  <Switch
                    checked={settings.slack.enabled}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      slack: { ...prev.slack, enabled: checked }
                    }))}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Webhook URL</Label>
                  <Input
                    type="password"
                    placeholder="https://hooks.slack.com/services/..."
                    value={settings.slack.webhookUrl}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      slack: { ...prev.slack, webhookUrl: e.target.value }
                    }))}
                  />
                  <p className="text-xs text-muted-foreground">
                    Create an incoming webhook in your Slack workspace settings
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Default Channel</Label>
                  <Input
                    placeholder="#torqe-alerts"
                    value={settings.slack.channel}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      slack: { ...prev.slack, channel: e.target.value }
                    }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Mention Users (optional)</Label>
                  <Input
                    placeholder="@oncall, @team-leads"
                    value={settings.slack.mentionUsers}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      slack: { ...prev.slack, mentionUsers: e.target.value }
                    }))}
                  />
                  <p className="text-xs text-muted-foreground">
                    Comma-separated list of users/groups to mention for critical alerts
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Include Preview</Label>
                    <p className="text-xs text-muted-foreground">Show rich message formatting</p>
                  </div>
                  <Switch
                    checked={settings.slack.includePreview}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      slack: { ...prev.slack, includePreview: checked }
                    }))}
                  />
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => testChannel("slack")}
                  disabled={testingChannel === "slack" || !settings.slack.enabled}
                >
                  {testingChannel === "slack" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <TestTube className="h-4 w-4" />
                  )}
                  Send Test Message
                </Button>
              </CardFooter>
            </Card>

            {/* Microsoft Teams */}
            <Card className={settings.teams.enabled ? "border-blue-200" : ""}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${settings.teams.enabled ? "bg-blue-100" : "bg-muted"}`}>
                      <MessageSquare className={`h-5 w-5 ${settings.teams.enabled ? "text-blue-600" : "text-muted-foreground"}`} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Microsoft Teams</CardTitle>
                      <CardDescription>Post notifications to Teams channels</CardDescription>
                    </div>
                  </div>
                  <Switch
                    checked={settings.teams.enabled}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      teams: { ...prev.teams, enabled: checked }
                    }))}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Webhook URL</Label>
                  <Input
                    type="password"
                    placeholder="https://outlook.office.com/webhook/..."
                    value={settings.teams.webhookUrl}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      teams: { ...prev.teams, webhookUrl: e.target.value }
                    }))}
                  />
                  <p className="text-xs text-muted-foreground">
                    Create an incoming webhook connector in your Teams channel
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Use Adaptive Cards</Label>
                    <p className="text-xs text-muted-foreground">Rich interactive message cards</p>
                  </div>
                  <Switch
                    checked={settings.teams.includeAdaptiveCard}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      teams: { ...prev.teams, includeAdaptiveCard: checked }
                    }))}
                  />
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => testChannel("teams")}
                  disabled={testingChannel === "teams" || !settings.teams.enabled}
                >
                  {testingChannel === "teams" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <TestTube className="h-4 w-4" />
                  )}
                  Send Test Message
                </Button>
              </CardFooter>
            </Card>

            {/* SMS Alerts */}
            <Card className={settings.sms.enabled ? "border-green-200" : ""}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${settings.sms.enabled ? "bg-green-100" : "bg-muted"}`}>
                      <Smartphone className={`h-5 w-5 ${settings.sms.enabled ? "text-green-600" : "text-muted-foreground"}`} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">SMS Alerts</CardTitle>
                      <CardDescription>Critical alerts via text message</CardDescription>
                    </div>
                  </div>
                  <Switch
                    checked={settings.sms.enabled}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      sms: { ...prev.sms, enabled: checked }
                    }))}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-800">
                      SMS alerts are best reserved for critical notifications only. Standard carrier rates may apply.
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Phone Numbers ({settings.sms.phoneNumbers.length})</Label>
                  <div className="flex flex-wrap gap-2 min-h-[32px]">
                    {settings.sms.phoneNumbers.map(phone => (
                      <Badge key={phone} variant="secondary" className="gap-1 py-1">
                        {formatPhone(phone)}
                        <XCircle
                          className="h-3 w-3 cursor-pointer hover:text-destructive"
                          onClick={() => removePhoneNumber(phone)}
                        />
                      </Badge>
                    ))}
                    {settings.sms.phoneNumbers.length === 0 && (
                      <span className="text-sm text-muted-foreground">No phone numbers added</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="+1 (555) 123-4567"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addPhoneNumber()}
                    />
                    <Button variant="outline" size="icon" onClick={addPhoneNumber}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Critical Alerts Only</Label>
                    <p className="text-xs text-muted-foreground">Only send SMS for critical severity</p>
                  </div>
                  <Switch
                    checked={settings.sms.onlyCritical}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      sms: { ...prev.sms, onlyCritical: checked }
                    }))}
                  />
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => testChannel("sms")}
                  disabled={testingChannel === "sms" || !settings.sms.enabled}
                >
                  {testingChannel === "sms" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <TestTube className="h-4 w-4" />
                  )}
                  Send Test SMS
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        {/* Events Tab */}
        <TabsContent value="events" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Event Subscriptions */}
            <Card>
              <CardHeader>
                <CardTitle>Event Subscriptions</CardTitle>
                <CardDescription>Choose which events trigger notifications for each channel</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="multiple" defaultValue={Object.keys(EVENT_CATEGORIES)}>
                  {Object.entries(EVENT_CATEGORIES).map(([key, category]) => {
                    const CategoryIcon = category.icon;
                    return (
                      <AccordionItem key={key} value={key}>
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center gap-2">
                            <CategoryIcon className="h-4 w-4 text-muted-foreground" />
                            <span>{category.label}</span>
                            <Badge variant="secondary" className="ml-2">
                              {category.events.length}
                            </Badge>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3 pt-2">
                            {category.events.map(event => (
                              <div key={event.id} className="flex items-start justify-between p-3 rounded-lg border bg-card">
                                <div className="space-y-1">
                                  <div className="font-medium text-sm">{event.label}</div>
                                  <div className="text-xs text-muted-foreground">{event.description}</div>
                                </div>
                                <div className="flex gap-2 shrink-0">
                                  <Button
                                    variant={settings.email.events.includes(event.id) ? "default" : "outline"}
                                    size="sm"
                                    className="h-7 px-2"
                                    onClick={() => toggleEvent("email", event.id)}
                                    title="Email"
                                  >
                                    <Mail className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant={settings.slack.events.includes(event.id) ? "default" : "outline"}
                                    size="sm"
                                    className="h-7 px-2"
                                    onClick={() => toggleEvent("slack", event.id)}
                                    title="Slack"
                                  >
                                    <Hash className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant={settings.teams.events.includes(event.id) ? "default" : "outline"}
                                    size="sm"
                                    className="h-7 px-2"
                                    onClick={() => toggleEvent("teams", event.id)}
                                    title="Teams"
                                  >
                                    <MessageSquare className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant={settings.sms.events.includes(event.id) ? "default" : "outline"}
                                    size="sm"
                                    className="h-7 px-2"
                                    onClick={() => toggleEvent("sms", event.id)}
                                    title="SMS"
                                  >
                                    <Smartphone className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </CardContent>
            </Card>

            {/* Severity Levels */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Severity Levels</CardTitle>
                  <CardDescription>Filter notifications by severity for each channel</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {SEVERITY_LEVELS.map(severity => (
                    <div key={severity.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${severity.color}`} />
                        <div>
                          <div className="font-medium text-sm">{severity.label}</div>
                          <div className="text-xs text-muted-foreground">{severity.description}</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant={settings.email.severities.includes(severity.id) ? "default" : "outline"}
                          size="sm"
                          className="h-7 px-2"
                          onClick={() => toggleSeverity("email", severity.id)}
                          title="Email"
                        >
                          <Mail className="h-3 w-3" />
                        </Button>
                        <Button
                          variant={settings.slack.severities.includes(severity.id) ? "default" : "outline"}
                          size="sm"
                          className="h-7 px-2"
                          onClick={() => toggleSeverity("slack", severity.id)}
                          title="Slack"
                        >
                          <Hash className="h-3 w-3" />
                        </Button>
                        <Button
                          variant={settings.teams.severities.includes(severity.id) ? "default" : "outline"}
                          size="sm"
                          className="h-7 px-2"
                          onClick={() => toggleSeverity("teams", severity.id)}
                          title="Teams"
                        >
                          <MessageSquare className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Summary Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Configuration Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-orange-600" />
                        <span className="font-medium">Email</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {settings.email.enabled ? (
                          <>
                            <Badge variant="secondary">{countEnabledEvents("email")} events</Badge>
                            <Badge variant="outline" className="text-green-600">Active</Badge>
                          </>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">Disabled</Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <Hash className="h-4 w-4 text-purple-600" />
                        <span className="font-medium">Slack</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {settings.slack.enabled ? (
                          <>
                            <Badge variant="secondary">{countEnabledEvents("slack")} events</Badge>
                            <Badge variant="outline" className="text-green-600">Active</Badge>
                          </>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">Disabled</Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">Teams</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {settings.teams.enabled ? (
                          <>
                            <Badge variant="secondary">{countEnabledEvents("teams")} events</Badge>
                            <Badge variant="outline" className="text-green-600">Active</Badge>
                          </>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">Disabled</Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-green-600" />
                        <span className="font-medium">SMS</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {settings.sms.enabled ? (
                          <>
                            <Badge variant="secondary">{countEnabledEvents("sms")} events</Badge>
                            <Badge variant="outline" className="text-green-600">Active</Badge>
                          </>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground">Disabled</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Schedule Tab */}
        <TabsContent value="schedule" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quiet Hours */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Quiet Hours</CardTitle>
                    <CardDescription>Suppress non-critical notifications during specified hours</CardDescription>
                  </div>
                  <Switch
                    checked={settings.schedule.quietHoursEnabled}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      schedule: { ...prev.schedule, quietHoursEnabled: checked }
                    }))}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Time Window</Label>
                  <div className="flex items-center gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Start</Label>
                      <Input
                        type="time"
                        className="w-32"
                        value={settings.schedule.quietHoursStart}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          schedule: { ...prev.schedule, quietHoursStart: e.target.value }
                        }))}
                        disabled={!settings.schedule.quietHoursEnabled}
                      />
                    </div>
                    <span className="text-muted-foreground mt-5">to</span>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">End</Label>
                      <Input
                        type="time"
                        className="w-32"
                        value={settings.schedule.quietHoursEnd}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          schedule: { ...prev.schedule, quietHoursEnd: e.target.value }
                        }))}
                        disabled={!settings.schedule.quietHoursEnabled}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Non-critical alerts will be queued and delivered after quiet hours end
                  </p>
                </div>

                <Separator />

                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <div className="font-medium text-sm">Override for Critical</div>
                    <div className="text-xs text-muted-foreground">
                      Send critical alerts immediately, even during quiet hours
                    </div>
                  </div>
                  <Switch
                    checked={settings.schedule.overrideForCritical}
                    onCheckedChange={(checked) => setSettings(prev => ({
                      ...prev,
                      schedule: { ...prev.schedule, overrideForCritical: checked }
                    }))}
                    disabled={!settings.schedule.quietHoursEnabled}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Select
                    value={settings.schedule.timezone}
                    onValueChange={(value) => setSettings(prev => ({
                      ...prev,
                      schedule: { ...prev.schedule, timezone: value }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                      <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                      <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                      <SelectItem value="UTC">UTC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Notification Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Schedule Preview</CardTitle>
                <CardDescription>Visual representation of your notification schedule</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* 24-hour timeline */}
                  <div className="relative">
                    <div className="flex justify-between text-xs text-muted-foreground mb-2">
                      <span>12 AM</span>
                      <span>6 AM</span>
                      <span>12 PM</span>
                      <span>6 PM</span>
                      <span>12 AM</span>
                    </div>
                    <div className="h-8 bg-green-100 rounded-lg relative overflow-hidden">
                      {settings.schedule.quietHoursEnabled && (
                        <>
                          {/* Calculate quiet hours position */}
                          {(() => {
                            const startHour = parseInt(settings.schedule.quietHoursStart.split(":")[0]);
                            const endHour = parseInt(settings.schedule.quietHoursEnd.split(":")[0]);

                            if (startHour > endHour) {
                              // Spans midnight
                              return (
                                <>
                                  <div
                                    className="absolute top-0 bottom-0 bg-amber-200"
                                    style={{
                                      left: `${(startHour / 24) * 100}%`,
                                      right: "0%",
                                    }}
                                  />
                                  <div
                                    className="absolute top-0 bottom-0 bg-amber-200"
                                    style={{
                                      left: "0%",
                                      width: `${(endHour / 24) * 100}%`,
                                    }}
                                  />
                                </>
                              );
                            } else {
                              return (
                                <div
                                  className="absolute top-0 bottom-0 bg-amber-200"
                                  style={{
                                    left: `${(startHour / 24) * 100}%`,
                                    width: `${((endHour - startHour) / 24) * 100}%`,
                                  }}
                                />
                              );
                            }
                          })()}
                        </>
                      )}
                    </div>
                    <div className="flex gap-4 mt-3 text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-green-100 border border-green-300" />
                        <span className="text-muted-foreground">All notifications</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-amber-200 border border-amber-300" />
                        <span className="text-muted-foreground">Quiet hours (critical only)</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Current Status</h4>
                    {(() => {
                      const now = new Date();
                      const currentHour = now.getHours();
                      const startHour = parseInt(settings.schedule.quietHoursStart.split(":")[0]);
                      const endHour = parseInt(settings.schedule.quietHoursEnd.split(":")[0]);

                      let isQuietHours = false;
                      if (settings.schedule.quietHoursEnabled) {
                        if (startHour > endHour) {
                          isQuietHours = currentHour >= startHour || currentHour < endHour;
                        } else {
                          isQuietHours = currentHour >= startHour && currentHour < endHour;
                        }
                      }

                      return (
                        <div className={`p-3 rounded-lg border ${isQuietHours ? "bg-amber-50 border-amber-200" : "bg-green-50 border-green-200"}`}>
                          <div className="flex items-center gap-2">
                            {isQuietHours ? (
                              <>
                                <Clock className="h-4 w-4 text-amber-600" />
                                <span className="text-sm text-amber-800">
                                  Quiet hours active - Only critical alerts will be sent
                                </span>
                              </>
                            ) : (
                              <>
                                <Bell className="h-4 w-4 text-green-600" />
                                <span className="text-sm text-green-800">
                                  All notifications enabled
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
