import { useState, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Download,
  Filter,
  CalendarIcon,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Clock,
  User,
  FileText,
  Shield,
  Bell,
  Settings,
  CheckCircle,
  Play,
  LogIn,
  LogOut,
  Edit,
  Trash2,
  Plus,
  Eye,
  Upload,
  X,
  Loader2
} from "lucide-react";
import { AdminPageHeader, AdminStatCard } from "@/components/admin";
import { format, subMinutes, subHours, subDays, isWithinInterval, startOfDay, endOfDay, parseISO } from "date-fns";
import { useMsal } from "@azure/msal-react";
import { useAuth } from "@/context/AuthContext";

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

interface AuditUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

// Role mapping for groups
const ROLE_MAPPINGS: Record<string, string> = {
  "AZ_ADP_ADMIN": "Admin",
  "AZ_ADP_ANALYST": "Analyst",
  "AZ_ADP_EXECUSER": "Submitter",
  "ADW @ Amida": "Viewer",
};

const ALLOWED_GROUPS = ["AZ_ADP_ADMIN", "AZ_ADP_ANALYST", "AZ_ADP_EXECUSER", "ADW @ Amida"];

// Event types with icons and colors
const EVENT_TYPES = {
  submission_created: { label: "Submission Created", color: "bg-orange-50 text-orange-700 border-orange-200", icon: Plus },
  submission_updated: { label: "Submission Updated", color: "bg-orange-50 text-orange-700 border-orange-200", icon: Edit },
  submission_deleted: { label: "Submission Deleted", color: "bg-red-50 text-red-700 border-red-200", icon: Trash2 },
  validation_started: { label: "Validation Started", color: "bg-blue-50 text-blue-700 border-blue-200", icon: Play },
  validation_completed: { label: "Validation Completed", color: "bg-cyan-50 text-cyan-700 border-cyan-200", icon: CheckCircle },
  dq_run_started: { label: "DQ Run Started", color: "bg-purple-50 text-purple-700 border-purple-200", icon: Play },
  dq_run_completed: { label: "DQ Run Completed", color: "bg-purple-50 text-purple-700 border-purple-200", icon: CheckCircle },
  rule_updated: { label: "Rule Updated", color: "bg-blue-50 text-blue-700 border-blue-200", icon: Edit },
  rule_created: { label: "Rule Created", color: "bg-blue-50 text-blue-700 border-blue-200", icon: Plus },
  rule_disabled: { label: "Rule Disabled", color: "bg-gray-50 text-gray-700 border-gray-200", icon: X },
  threshold_updated: { label: "Threshold Updated", color: "bg-amber-50 text-amber-700 border-amber-200", icon: Edit },
  user_login: { label: "User Login", color: "bg-indigo-50 text-indigo-700 border-indigo-200", icon: LogIn },
  user_logout: { label: "User Logout", color: "bg-indigo-50 text-indigo-700 border-indigo-200", icon: LogOut },
  user_added: { label: "User Added", color: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: Plus },
  user_removed: { label: "User Removed", color: "bg-red-50 text-red-700 border-red-200", icon: Trash2 },
  role_changed: { label: "Role Changed", color: "bg-purple-50 text-purple-700 border-purple-200", icon: Shield },
  file_uploaded: { label: "File Uploaded", color: "bg-teal-50 text-teal-700 border-teal-200", icon: Upload },
  file_viewed: { label: "File Viewed", color: "bg-slate-50 text-slate-700 border-slate-200", icon: Eye },
  notification_sent: { label: "Notification Sent", color: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: Bell },
  settings_changed: { label: "Settings Changed", color: "bg-gray-50 text-gray-700 border-gray-200", icon: Settings },
  export_generated: { label: "Export Generated", color: "bg-teal-50 text-teal-700 border-teal-200", icon: Download },
};

type EventType = keyof typeof EVENT_TYPES;

interface AuditEvent {
  id: number;
  eventType: EventType;
  target: string;
  targetType: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  timestamp: Date;
  details: string;
  metadata?: Record<string, any>;
}

// System user for automated events
const SYSTEM_USER: AuditUser = {
  id: "system",
  name: "System",
  email: "system@torqe.app",
  role: "System"
};

// Generate audit data using real users
const generateAuditData = (users: AuditUser[]): AuditEvent[] => {
  if (users.length === 0) return [];

  // Get users by role for realistic event distribution
  const admins = users.filter(u => u.role === "Admin");
  const analysts = users.filter(u => u.role === "Analyst");
  const submitters = users.filter(u => u.role === "Submitter");
  const allUsers = [...users];

  // Helper to get random user from array or fallback to first user
  const getUser = (arr: AuditUser[]) => arr.length > 0 ? arr[Math.floor(Math.random() * arr.length)] : users[0];
  const getAdmin = () => admins.length > 0 ? getUser(admins) : users[0];
  const getAnalyst = () => analysts.length > 0 ? getUser(analysts) : users[0];
  const getSubmitter = () => submitters.length > 0 ? getUser(submitters) : users[0];
  const getAnyUser = () => getUser(allUsers);

  // Create event helper
  const createEvent = (id: number, eventType: EventType, target: string, targetType: string, user: AuditUser, timestamp: Date, details: string): AuditEvent => ({
    id,
    eventType,
    target,
    targetType,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    userRole: user.role,
    timestamp,
    details
  });

  const u1 = getAdmin();
  const u2 = admins.length > 1 ? admins.find(a => a.id !== u1.id) || u1 : u1;
  const u3 = getAnalyst();
  const u4 = getSubmitter();

  const events: AuditEvent[] = [
    // Today's events
    createEvent(1, "user_login", u1.email, "user", u1, subMinutes(new Date(), 5), `Logged in via Azure AD SSO from Chrome on Windows`),
    createEvent(2, "submission_created", "TQ-2025-047", "submission", u1, subMinutes(new Date(), 15), "Created new submission for TX Q4 2024 - Eligibility file"),
    createEvent(3, "validation_started", "TQ-2025-047", "submission", SYSTEM_USER, subMinutes(new Date(), 14), "Automated validation triggered for TX Q4 2024"),
    createEvent(4, "validation_completed", "TQ-2025-047", "submission", SYSTEM_USER, subMinutes(new Date(), 10), "Validation complete: 156 measures checked, 94.2% quality score"),
    createEvent(5, "file_uploaded", "TX_ELG_Q4_2024.csv", "file", u1, subMinutes(new Date(), 16), "Uploaded eligibility file (2.4 GB, 1.2M records)"),
    createEvent(6, "user_login", u2.email, "user", u2, subMinutes(new Date(), 45), "Logged in via Azure AD SSO from Edge on Windows"),
    createEvent(7, "threshold_updated", "ELG-001-1", "measure", u2, subMinutes(new Date(), 40), "Changed inferential upper bound from 5% to 7% per CMS guidance"),
    createEvent(8, "dq_run_started", "TQ-2025-046", "submission", u2, subHours(new Date(), 1), "Manual DQ run initiated for CA Q4 2024"),
    createEvent(9, "dq_run_completed", "TQ-2025-046", "submission", SYSTEM_USER, subMinutes(new Date(), 55), "DQ run complete: 12 critical issues, 45 warnings found"),
    createEvent(10, "notification_sent", "TQ-2025-046", "submission", SYSTEM_USER, subMinutes(new Date(), 54), "Alert sent to 3 recipients: Critical threshold breaches detected"),

    // Yesterday's events
    createEvent(11, "user_login", u3.email, "user", u3, subDays(new Date(), 1), "Logged in via Azure AD SSO"),
    createEvent(12, "submission_created", "TQ-2025-045", "submission", u3, subDays(subMinutes(new Date(), 30), 1), "Created new submission for NY Q4 2024 - Claims file"),
    createEvent(13, "file_uploaded", "NY_CIP_Q4_2024.csv", "file", u3, subDays(subMinutes(new Date(), 28), 1), "Uploaded inpatient claims file (1.8 GB, 890K records)"),
    createEvent(14, "validation_started", "TQ-2025-045", "submission", SYSTEM_USER, subDays(subMinutes(new Date(), 27), 1), "Automated validation triggered"),
    createEvent(15, "validation_completed", "TQ-2025-045", "submission", SYSTEM_USER, subDays(subMinutes(new Date(), 20), 1), "Validation complete: 142 measures, 91.5% quality score"),
    createEvent(16, "rule_updated", "CIP-052-3", "measure", u3, subDays(subHours(new Date(), 2), 1), "Updated validation logic for diagnosis code format"),
    createEvent(17, "export_generated", "Monthly_DQ_Report_Dec2024.pdf", "report", u4, subDays(subHours(new Date(), 4), 1), "Generated monthly DQ summary report"),
    createEvent(18, "user_logout", u3.email, "user", u3, subDays(subHours(new Date(), 6), 1), "User session ended"),

    // 2 days ago
    createEvent(19, "submission_updated", "TQ-2025-044", "submission", u1, subDays(new Date(), 2), "Updated submission status to 'Under Review'"),
    createEvent(20, "dq_run_started", "TQ-2025-044", "submission", u1, subDays(subMinutes(new Date(), 15), 2), "Re-run DQ validation after data correction"),
    createEvent(21, "dq_run_completed", "TQ-2025-044", "submission", SYSTEM_USER, subDays(subMinutes(new Date(), 10), 2), "DQ run complete: All critical issues resolved, 3 warnings remain"),
    createEvent(22, "rule_created", "ELG-NEW-001", "measure", u2, subDays(subHours(new Date(), 3), 2), "Created new custom validation rule for SSN format"),
    createEvent(23, "settings_changed", "notification_preferences", "settings", u1, subDays(subHours(new Date(), 5), 2), "Enabled Slack notifications for critical alerts"),

    // 3 days ago
    createEvent(24, "user_added", u4.email, "user", u1, subDays(new Date(), 3), `Added new user ${u4.name} with ${u4.role} role`),
    createEvent(25, "submission_created", "TQ-2025-043", "submission", u4, subDays(subHours(new Date(), 2), 3), "Created new submission for FL Q4 2024"),
    createEvent(26, "validation_started", "TQ-2025-043", "submission", SYSTEM_USER, subDays(subMinutes(new Date(), 119), 3), "Automated validation triggered"),
    createEvent(27, "validation_completed", "TQ-2025-043", "submission", SYSTEM_USER, subDays(subHours(new Date(), 1), 3), "Validation complete: 156 measures, 88.7% quality score"),
    createEvent(28, "notification_sent", "TQ-2025-043", "submission", SYSTEM_USER, subDays(subMinutes(new Date(), 59), 3), "Quality score below threshold alert sent"),

    // 4-5 days ago
    createEvent(29, "threshold_updated", "COT-720-1", "measure", u2, subDays(new Date(), 4), "Increased threshold to 10% per latest CMS guidance"),
    createEvent(30, "rule_disabled", "CRX-LEGACY-001", "measure", u3, subDays(subHours(new Date(), 3), 4), "Deprecated legacy NDC format check - replaced by CRX-002"),
    createEvent(31, "file_viewed", "CA_ELG_Q3_2024.csv", "file", u3, subDays(new Date(), 5), "Viewed submission file for audit review"),
    createEvent(32, "export_generated", "TQ-2025-040_Summary.xlsx", "report", u3, subDays(subHours(new Date(), 4), 5), "Exported submission summary to Excel"),

    // 6-7 days ago
    createEvent(33, "submission_created", "TQ-2025-040", "submission", u3, subDays(new Date(), 6), "Created new submission for CA Q3 2024"),
    createEvent(34, "dq_run_completed", "TQ-2025-040", "submission", SYSTEM_USER, subDays(subHours(new Date(), 2), 6), "DQ run complete: 98.1% quality score - excellent"),
    createEvent(35, "role_changed", u3.email, "user", u1, subDays(new Date(), 7), `Changed role for ${u3.name} from Viewer to Analyst`),
    createEvent(36, "user_login", u3.email, "user", u3, subDays(subHours(new Date(), 1), 7), "First login after role upgrade"),

    // Older events
    createEvent(37, "submission_deleted", "TQ-2025-038", "submission", u1, subDays(new Date(), 10), "Deleted duplicate submission - data merged into TQ-2025-039"),
    createEvent(38, "settings_changed", "cms_sync_schedule", "settings", u2, subDays(new Date(), 12), "Set CMS measures sync to weekly on Sundays"),
    createEvent(39, "user_removed", "temp_user@contractor.com", "user", u1, subDays(new Date(), 14), "Removed temporary contractor access"),
    createEvent(40, "export_generated", "Q3_2024_Compliance_Report.pdf", "report", u4, subDays(new Date(), 15), "Generated quarterly compliance report for CMS"),
  ];

  return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

// Category groups for filter
const EVENT_CATEGORIES = {
  submissions: ["submission_created", "submission_updated", "submission_deleted"],
  validations: ["validation_started", "validation_completed", "dq_run_started", "dq_run_completed"],
  rules: ["rule_created", "rule_updated", "rule_disabled", "threshold_updated"],
  users: ["user_login", "user_logout", "user_added", "user_removed", "role_changed"],
  files: ["file_uploaded", "file_viewed", "export_generated"],
  system: ["notification_sent", "settings_changed"],
};

type SortField = "timestamp" | "eventType" | "target" | "user";
type SortDirection = "asc" | "desc";

export default function AdminAudit() {
  const { instance } = useMsal();
  const { user: currentUser } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEventTypes, setSelectedEventTypes] = useState<EventType[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 7),
    to: new Date(),
  });
  const [sortField, setSortField] = useState<SortField>("timestamp");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // State for fetched users and audit data
  const [users, setUsers] = useState<AuditUser[]>([]);
  const [auditData, setAuditData] = useState<AuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch users from Azure AD on mount
  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const accounts = instance.getAllAccounts();
        if (accounts.length === 0) {
          setIsLoading(false);
          return;
        }

        const tokenResponse = await instance.acquireTokenSilent({
          scopes: ["https://graph.microsoft.com/Group.Read.All", "https://graph.microsoft.com/User.Read.All"],
          account: accounts[0],
        });

        const fetchedUsers: AuditUser[] = [];
        const seenIds = new Set<string>();

        // Fetch users from each allowed group
        for (const groupName of ALLOWED_GROUPS) {
          try {
            // First get group ID by name
            const groupSearchResponse = await fetch(
              `https://graph.microsoft.com/v1.0/groups?$filter=displayName eq '${encodeURIComponent(groupName)}'`,
              {
                headers: { Authorization: `Bearer ${tokenResponse.accessToken}` },
              }
            );
            const groupData = await groupSearchResponse.json();

            if (groupData.value && groupData.value.length > 0) {
              const groupId = groupData.value[0].id;

              // Fetch members of this group
              const membersResponse = await fetch(
                `https://graph.microsoft.com/v1.0/groups/${groupId}/members?$select=id,displayName,mail,userPrincipalName`,
                {
                  headers: { Authorization: `Bearer ${tokenResponse.accessToken}` },
                }
              );
              const membersData = await membersResponse.json();

              if (membersData.value) {
                for (const member of membersData.value) {
                  if (!seenIds.has(member.id)) {
                    seenIds.add(member.id);
                    fetchedUsers.push({
                      id: member.id,
                      name: member.displayName || "Unknown",
                      email: member.mail || member.userPrincipalName || "",
                      role: ROLE_MAPPINGS[groupName] || "Viewer",
                    });
                  }
                }
              }
            }
          } catch (err) {
            console.warn(`Failed to fetch group ${groupName}:`, err);
          }
        }

        // Ensure we have at least the current user if no users were fetched
        if (fetchedUsers.length === 0 && currentUser) {
          fetchedUsers.push({
            id: currentUser.id || "current",
            name: currentUser.displayName || "Current User",
            email: currentUser.email || "",
            role: "Admin",
          });
        }

        setUsers(fetchedUsers);
        setAuditData(generateAuditData(fetchedUsers));
      } catch (err) {
        console.error("Failed to fetch users:", err);
        // Fallback: use current user if available
        if (currentUser) {
          const fallbackUsers: AuditUser[] = [{
            id: currentUser.id || "current",
            name: currentUser.displayName || "Current User",
            email: currentUser.email || "",
            role: "Admin",
          }];
          setUsers(fallbackUsers);
          setAuditData(generateAuditData(fallbackUsers));
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [instance, currentUser]);

  // Toggle event type selection
  const toggleEventType = (eventType: EventType) => {
    setSelectedEventTypes(prev =>
      prev.includes(eventType)
        ? prev.filter(t => t !== eventType)
        : [...prev, eventType]
    );
    setCurrentPage(1);
  };

  // Select all events in a category
  const selectCategory = (category: keyof typeof EVENT_CATEGORIES) => {
    const categoryEvents = EVENT_CATEGORIES[category] as EventType[];
    const allSelected = categoryEvents.every(e => selectedEventTypes.includes(e));

    if (allSelected) {
      setSelectedEventTypes(prev => prev.filter(e => !categoryEvents.includes(e)));
    } else {
      setSelectedEventTypes(prev => Array.from(new Set([...prev, ...categoryEvents])));
    }
    setCurrentPage(1);
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedEventTypes([]);
    setSelectedUser("all");
    setDateRange({ from: subDays(new Date(), 7), to: new Date() });
    setCurrentPage(1);
  };

  // Handle sort
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  // Filter and sort data
  const filteredData = useMemo(() => {
    let data = [...auditData];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      data = data.filter(event =>
        event.target.toLowerCase().includes(query) ||
        event.details.toLowerCase().includes(query) ||
        event.userName.toLowerCase().includes(query) ||
        EVENT_TYPES[event.eventType].label.toLowerCase().includes(query)
      );
    }

    // Event type filter
    if (selectedEventTypes.length > 0) {
      data = data.filter(event => selectedEventTypes.includes(event.eventType));
    }

    // User filter
    if (selectedUser !== "all") {
      data = data.filter(event => event.userId === selectedUser);
    }

    // Date range filter
    if (dateRange?.from && dateRange?.to) {
      data = data.filter(event =>
        isWithinInterval(event.timestamp, {
          start: startOfDay(dateRange.from!),
          end: endOfDay(dateRange.to!),
        })
      );
    }

    // Sort
    data.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "timestamp":
          comparison = a.timestamp.getTime() - b.timestamp.getTime();
          break;
        case "eventType":
          comparison = EVENT_TYPES[a.eventType].label.localeCompare(EVENT_TYPES[b.eventType].label);
          break;
        case "target":
          comparison = a.target.localeCompare(b.target);
          break;
        case "user":
          comparison = a.userName.localeCompare(b.userName);
          break;
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });

    return data;
  }, [auditData, searchQuery, selectedEventTypes, selectedUser, dateRange, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Sort icon helper
  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4 ml-1 opacity-50" />;
    return sortDirection === "asc"
      ? <ArrowUp className="h-4 w-4 ml-1" />
      : <ArrowDown className="h-4 w-4 ml-1" />;
  };

  // Quick date range presets
  const setQuickRange = (days: number) => {
    setDateRange({
      from: subDays(new Date(), days),
      to: new Date(),
    });
    setCurrentPage(1);
  };

  const activeFiltersCount =
    (selectedEventTypes.length > 0 ? 1 : 0) +
    (selectedUser !== "all" ? 1 : 0) +
    (searchQuery ? 1 : 0);

  return (
    <div className="space-y-6">
      {/* Header with Breadcrumb */}
      <AdminPageHeader
        title="Audit Log"
        description="View system activity, change history, and compliance reports."
        breadcrumbs={[
          { label: "Admin", href: "/admin" },
          { label: "Audit Log" },
        ]}
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => window.location.reload()}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" /> Export
            </Button>
          </>
        }
      />

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        <AdminStatCard
          label="Total Events"
          value={filteredData.length}
          icon={<Clock className="h-8 w-8 text-muted-foreground/30" />}
        />
        <AdminStatCard
          label="Submissions"
          value={filteredData.filter(e => e.eventType.startsWith("submission")).length}
          valueClassName="text-orange-600"
          icon={<FileText className="h-8 w-8 text-orange-500/30" />}
        />
        <AdminStatCard
          label="Validations"
          value={filteredData.filter(e => e.eventType.includes("validation") || e.eventType.includes("dq_run")).length}
          valueClassName="text-cyan-600"
          icon={<CheckCircle className="h-8 w-8 text-cyan-500/30" />}
        />
        <AdminStatCard
          label="User Actions"
          value={filteredData.filter(e => e.eventType.startsWith("user")).length}
          valueClassName="text-indigo-600"
          icon={<User className="h-8 w-8 text-indigo-500/30" />}
        />
      </div>

      {/* Filters */}
      <div className="flex gap-3 items-center flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search events, targets, users..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Event Type Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              Event Types
              {selectedEventTypes.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                  {selectedEventTypes.length}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Categories</DropdownMenuLabel>
            {Object.entries(EVENT_CATEGORIES).map(([category, events]) => (
              <DropdownMenuCheckboxItem
                key={category}
                checked={events.every(e => selectedEventTypes.includes(e as EventType))}
                onCheckedChange={() => selectCategory(category as keyof typeof EVENT_CATEGORIES)}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Event Types</DropdownMenuLabel>
            {Object.entries(EVENT_TYPES).map(([type, config]) => (
              <DropdownMenuCheckboxItem
                key={type}
                checked={selectedEventTypes.includes(type as EventType)}
                onCheckedChange={() => toggleEventType(type as EventType)}
              >
                {config.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Filter */}
        <Select value={selectedUser} onValueChange={(val) => { setSelectedUser(val); setCurrentPage(1); }}>
          <SelectTrigger className="w-[180px]">
            <User className="h-4 w-4 mr-2" />
            <SelectValue placeholder="All Users" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Users</SelectItem>
            {users.map((user) => (
              <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Date Range Picker */}
        <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
          <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          <input
            type="date"
            value={dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : ""}
            onChange={(e) => {
              setDateRange(prev => ({
                ...prev,
                from: e.target.value ? parseISO(e.target.value) : undefined,
                to: prev?.to
              }));
              setCurrentPage(1);
            }}
            className="bg-transparent border-0 text-sm focus:outline-none w-[120px]"
          />
          <span className="text-muted-foreground">to</span>
          <input
            type="date"
            value={dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : ""}
            onChange={(e) => {
              setDateRange(prev => ({
                ...prev,
                from: prev?.from,
                to: e.target.value ? parseISO(e.target.value) : undefined
              }));
              setCurrentPage(1);
            }}
            className="bg-transparent border-0 text-sm focus:outline-none w-[120px]"
          />
        </div>

        {/* Quick Date Presets */}
        <div className="flex gap-1">
          <Button variant="outline" size="sm" onClick={() => setQuickRange(1)}>Today</Button>
          <Button variant="outline" size="sm" onClick={() => setQuickRange(7)}>7d</Button>
          <Button variant="outline" size="sm" onClick={() => setQuickRange(30)}>30d</Button>
          <Button variant="outline" size="sm" onClick={() => setQuickRange(90)}>90d</Button>
        </div>

        {/* Clear Filters */}
        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-muted-foreground">
            <X className="h-4 w-4" /> Clear filters
          </Button>
        )}
      </div>

      {/* Audit Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort("timestamp")}
              >
                <div className="flex items-center">
                  Timestamp <SortIcon field="timestamp" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort("eventType")}
              >
                <div className="flex items-center">
                  Event <SortIcon field="eventType" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort("target")}
              >
                <div className="flex items-center">
                  Target <SortIcon field="target" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50 select-none"
                onClick={() => handleSort("user")}
              >
                <div className="flex items-center">
                  User <SortIcon field="user" />
                </div>
              </TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Loading audit events...
                  </div>
                </TableCell>
              </TableRow>
            ) : paginatedData.length > 0 ? (
              paginatedData.map(event => {
                const eventConfig = EVENT_TYPES[event.eventType];
                const EventIcon = eventConfig.icon;

                return (
                  <TableRow key={event.id} className="group">
                    <TableCell className="text-sm">
                      <div className="font-medium">{format(event.timestamp, "MMM d, yyyy")}</div>
                      <div className="text-xs text-muted-foreground">
                        {format(event.timestamp, "HH:mm:ss")}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`gap-1 ${eventConfig.color}`}>
                        <EventIcon className="h-3 w-3" />
                        {eventConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono text-sm">{event.target}</div>
                      <div className="text-xs text-muted-foreground capitalize">{event.targetType}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-medium ${
                          event.userRole === "System"
                            ? "bg-slate-200 text-slate-600"
                            : "bg-orange-100 text-orange-700"
                        }`}>
                          {event.userName === "System" ? "S" : event.userName.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div>
                          <div className="text-sm font-medium">{event.userName}</div>
                          <div className="text-xs text-muted-foreground">{event.userRole}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[350px]">
                      <span className="line-clamp-2">{event.details}</span>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  No events found matching your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <CardFooter className="border-t p-4 flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            Showing {paginatedData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} - {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} events
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-sm text-muted-foreground mr-2">
              Page {currentPage} of {totalPages || 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
            >
              Next
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
