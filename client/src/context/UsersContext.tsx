import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useMsal } from "@azure/msal-react";

export interface EntraUser {
  id: string;
  email: string;
  full_name: string;
  role_name: string;
  is_active: boolean;
  last_login_at?: string;
  department?: string;
  auth_provider?: string;
  entra_oid?: string;
  groups?: string[];
}

interface UsersContextType {
  users: EntraUser[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const UsersContext = createContext<UsersContextType | null>(null);

// Azure AD groups that map to roles
const ROLE_GROUPS = ["AZ_ADP_ADMIN", "AZ_ADP_ANALYST", "AZ_ADP_SUBMITTER", "AZ_ADP_VIEWER", "AZ_ADP_EXECUSER"];
const GROUP_TO_ROLE: Record<string, string> = {
  "AZ_ADP_ADMIN": "Admin",
  "AZ_ADP_ANALYST": "Analyst",
  "AZ_ADP_SUBMITTER": "Submitter",
  "AZ_ADP_VIEWER": "Viewer",
  "AZ_ADP_EXECUSER": "Admin",
};

export function UsersProvider({ children }: { children: ReactNode }) {
  const { instance, accounts } = useMsal();
  const account = accounts[0];
  const [users, setUsers] = useState<EntraUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasSynced, setHasSynced] = useState(false);

  // Sync users directly from Azure AD via Microsoft Graph API
  const syncFromAzureAD = async (): Promise<boolean> => {
    if (!account) return false;

    try {
      // Get token with required scopes
      const tokenResponse = await instance.acquireTokenSilent({
        scopes: ["User.Read", "GroupMember.Read.All", "Group.Read.All"],
        account: account,
      });

      // First, get all relevant groups
      const groupsResponse = await fetch(
        "https://graph.microsoft.com/v1.0/groups?$filter=startswith(displayName,'AZ_ADP_')&$select=id,displayName,description",
        {
          headers: { Authorization: `Bearer ${tokenResponse.accessToken}` },
        }
      );

      if (!groupsResponse.ok) {
        console.warn("Failed to fetch groups from Azure AD");
        return false;
      }

      const groupsData = await groupsResponse.json();
      const groups = groupsData.value || [];

      // Build user map from group members
      const userMap = new Map<string, EntraUser>();

      for (const group of groups) {
        try {
          const membersResponse = await fetch(
            `https://graph.microsoft.com/v1.0/groups/${group.id}/members?$select=id,displayName,mail,userPrincipalName,jobTitle,department`,
            {
              headers: { Authorization: `Bearer ${tokenResponse.accessToken}` },
            }
          );

          if (membersResponse.ok) {
            const membersData = await membersResponse.json();
            const members = membersData.value || [];

            for (const member of members) {
              if (member["@odata.type"] !== "#microsoft.graph.user") continue;

              const existingUser = userMap.get(member.id);
              const userGroups = existingUser?.groups || [];

              // Determine role based on group priority
              let role = existingUser?.role_name || "Viewer";
              const groupRole = GROUP_TO_ROLE[group.displayName] || "Viewer";
              const rolePriority: Record<string, number> = { Admin: 4, Analyst: 3, Submitter: 2, Viewer: 1 };
              if (rolePriority[groupRole] > (rolePriority[role] || 0)) {
                role = groupRole;
              }

              userMap.set(member.id, {
                id: member.id,
                email: member.mail || member.userPrincipalName || "",
                full_name: member.displayName || "Unknown",
                role_name: role,
                is_active: true,
                department: member.department || "",
                auth_provider: "entra_id",
                entra_oid: member.id,
                groups: [...userGroups, group.displayName],
              });
            }
          }
        } catch (err) {
          console.warn(`Failed to fetch members for group ${group.displayName}:`, err);
        }
      }

      const fetchedUsers = Array.from(userMap.values());
      if (fetchedUsers.length > 0) {
        setUsers(fetchedUsers);
        return true;
      }
    } catch (err) {
      console.warn("Azure AD sync failed:", err);
    }
    return false;
  };

  // Sync users when account becomes available
  useEffect(() => {
    const doSync = async () => {
      if (!account || hasSynced) return;

      setIsLoading(true);
      setError(null);

      const success = await syncFromAzureAD();

      if (!success) {
        setError("Could not sync users from Azure AD");
      }

      setHasSynced(true);
      setIsLoading(false);
    };

    doSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account]);

  const refetch = async () => {
    setHasSynced(false);
    setUsers([]);
    setIsLoading(true);
    const success = await syncFromAzureAD();
    if (!success) {
      setError("Could not sync users from Azure AD");
    }
    setIsLoading(false);
  };

  return (
    <UsersContext.Provider value={{ users, isLoading, error, refetch }}>
      {children}
    </UsersContext.Provider>
  );
}

export function useUsers() {
  const context = useContext(UsersContext);
  if (!context) {
    throw new Error("useUsers must be used within a UsersProvider");
  }
  return context;
}
