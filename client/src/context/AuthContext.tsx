// src/context/AuthContext.tsx
// MSAL-based authentication context for Azure AD / Entra ID

import React, { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from 'react';
import { useMsal, useIsAuthenticated } from '@azure/msal-react';
import { InteractionStatus, type AccountInfo } from '@azure/msal-browser';
import { loginRequest, graphScopes } from '@/lib/msalInstance';

// Demo mode for testing without Azure AD
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

// User profile from MS Graph
export interface UserGroup {
  id: string;
  displayName: string;
  description?: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  jobTitle?: string;
  department?: string;
  officeLocation?: string;
  groups: UserGroup[];
  uiRoles: string[];
}

interface AuthContextType {
  // User state
  user: UserProfile | null;
  account: AccountInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Role-based access
  role: string | null;
  uiRoles: string[];
  hasAnyRole: (roles: string | string[]) => boolean;
  hasAllRoles: (roles: string[]) => boolean;

  // Actions
  login: () => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// TorQE-specific admin groups (Azure AD group names)
const ADMIN_GROUPS = ['AZ_ADP_ADMIN'];
const ANALYST_GROUPS = ['AZ_ADP_ANALYST'];
const SUBMITTER_GROUPS = ['AZ_ADP_EXECUSER'];
const VIEWER_GROUPS = ['ADW @ Amida'];

// Demo user for testing
const DEMO_USER: UserProfile = {
  id: 'demo-user-001',
  displayName: 'Demo Admin',
  email: 'demo@nc.gov',
  jobTitle: 'T-MSIS Analyst',
  department: 'NC Medicaid',
  officeLocation: 'Raleigh, NC',
  groups: [{ id: 'g1', displayName: 'AZ_ADP_ADMIN' }],
  uiRoles: ['admin', 'analyst', 'submitter', 'viewer'],
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const { instance, accounts, inProgress } = useMsal();
  const msalIsAuthenticated = useIsAuthenticated();

  // In demo mode, always authenticated
  const isAuthenticated = DEMO_MODE ? true : msalIsAuthenticated;

  const [user, setUser] = useState<UserProfile | null>(DEMO_MODE ? DEMO_USER : null);
  const [role, setRole] = useState<string | null>(DEMO_MODE ? 'Admin' : null);
  const [loading, setLoading] = useState<boolean>(DEMO_MODE ? false : true);
  const [error, setError] = useState<string | null>(null);

  const account = DEMO_MODE ? null : (accounts[0] || null);
  const uiRoles = useMemo(() => user?.uiRoles ?? [], [user]);

  // Role checking helpers
  const normalize = (r: string) => r.trim().toLowerCase();
  const hasAnyRole = (roles: string | string[]) => {
    const want = Array.isArray(roles) ? roles : [roles];
    const have = new Set(uiRoles.map(normalize));
    return want.some((r) => have.has(normalize(r)));
  };
  const hasAllRoles = (roles: string[]) => {
    const have = new Set(uiRoles.map(normalize));
    return roles.every((r) => have.has(normalize(r)));
  };

  // Fetch user profile from MS Graph
  const fetchUserProfile = async (acc: AccountInfo): Promise<UserProfile | null> => {
    try {
      // Get access token for Graph API
      const tokenResponse = await instance.acquireTokenSilent({
        ...graphScopes,
        account: acc,
      });

      const accessToken = tokenResponse.accessToken;

      // Fetch user profile
      const profileResponse = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!profileResponse.ok) {
        throw new Error('Failed to fetch user profile');
      }

      const profile = await profileResponse.json();

      // Fetch user groups
      let groups: UserGroup[] = [];
      try {
        const groupsResponse = await fetch('https://graph.microsoft.com/v1.0/me/memberOf', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (groupsResponse.ok) {
          const groupsData = await groupsResponse.json();
          groups = (groupsData.value || [])
            .filter((obj: any) => obj['@odata.type'] === '#microsoft.graph.group')
            .map((g: any) => ({
              id: g.id,
              displayName: g.displayName,
              description: g.description,
            }));
        }
      } catch (groupError) {
        console.warn('Could not fetch groups:', groupError);
      }

      // Determine UI roles based on group membership
      const uiRoles: string[] = [];
      const groupNames = groups.map(g => g.displayName?.toLowerCase() || '');

      if (ADMIN_GROUPS.some(ag => groupNames.some(gn => gn.includes(ag.toLowerCase())))) {
        uiRoles.push('admin');
      }
      if (ANALYST_GROUPS.some(ag => groupNames.some(gn => gn.includes(ag.toLowerCase())))) {
        uiRoles.push('analyst');
      }
      if (SUBMITTER_GROUPS.some(sg => groupNames.some(gn => gn.includes(sg.toLowerCase())))) {
        uiRoles.push('submitter');
      }
      if (VIEWER_GROUPS.some(vg => groupNames.some(gn => gn.includes(vg.toLowerCase())))) {
        uiRoles.push('viewer');
      }

      // Default role if none matched
      if (uiRoles.length === 0) {
        uiRoles.push('viewer');
      }

      return {
        id: profile.id,
        displayName: profile.displayName,
        email: profile.mail || profile.userPrincipalName,
        jobTitle: profile.jobTitle,
        department: profile.department,
        officeLocation: profile.officeLocation,
        groups,
        uiRoles,
      };
    } catch (err) {
      console.error('Error fetching user profile:', err);
      return null;
    }
  };

  // Determine single display role
  const determineRole = (profile: UserProfile): string => {
    if (profile.uiRoles.includes('admin')) return 'Admin';
    if (profile.uiRoles.includes('analyst')) return 'Analyst';
    if (profile.uiRoles.includes('submitter')) return 'Submitter';
    return 'Viewer';
  };

  // Refresh user profile
  const refresh = async () => {
    if (!account) {
      setUser(null);
      setRole(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const profile = await fetchUserProfile(account);
      if (profile) {
        setUser(profile);
        setRole(determineRole(profile));
      } else {
        setUser(null);
        setRole('Viewer');
      }
    } catch (err: any) {
      console.error('Auth refresh failed:', err);
      setError(err?.message ?? 'Failed to load user profile');
      setRole('Viewer');
    } finally {
      setLoading(false);
    }
  };

  // Login handler
  const login = async () => {
    if (DEMO_MODE) {
      setUser(DEMO_USER);
      setRole('Admin');
      return;
    }
    try {
      await instance.loginRedirect(loginRequest);
    } catch (err: any) {
      console.error('Login failed:', err);
      setError(err?.message ?? 'Login failed');
    }
  };

  // Logout handler
  const logout = async () => {
    if (DEMO_MODE) {
      window.location.href = '/login';
      return;
    }
    try {
      await instance.logoutRedirect({
        postLogoutRedirectUri: window.location.origin,
      });
    } catch (err: any) {
      console.error('Logout failed:', err);
    }
  };

  // Effect to fetch profile when account changes
  useEffect(() => {
    // Skip in demo mode - user is already set
    if (DEMO_MODE) return;

    if (inProgress === InteractionStatus.None) {
      if (account) {
        refresh();
      } else {
        setUser(null);
        setRole(null);
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.homeAccountId, inProgress]);

  const value: AuthContextType = {
    user,
    account,
    isAuthenticated,
    isLoading: loading || inProgress !== InteractionStatus.None,
    error,
    role,
    uiRoles,
    hasAnyRole,
    hasAllRoles,
    login,
    logout,
    refresh,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
