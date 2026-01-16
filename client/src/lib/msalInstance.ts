// src/lib/msalInstance.ts
// MSAL (Microsoft Authentication Library) configuration for Azure AD / Entra ID

import { PublicClientApplication, LogLevel } from "@azure/msal-browser";

const clientId = import.meta.env.VITE_AZURE_CLIENT_ID || '';
const authority = import.meta.env.VITE_AZURE_AUTHORITY || 'https://login.microsoftonline.com/common';
const frontEndUrl = import.meta.env.VITE_FRONT_END_URL;
const redirectUri = frontEndUrl || window.location.origin;

// Warn if Azure AD is not configured
if (!import.meta.env.VITE_AZURE_CLIENT_ID) {
  console.warn('VITE_AZURE_CLIENT_ID is not set. Azure AD authentication will not work.');
}

// MSAL configuration
const msalConfig = {
  auth: {
    clientId: clientId,
    authority: authority,
    redirectUri: redirectUri,
    postLogoutRedirectUri: redirectUri,
    navigateToLoginRequestUrl: true,
  },
  cache: {
    cacheLocation: "sessionStorage", // Use sessionStorage for better security
    storeAuthStateInCookie: false,
  },
  system: {
    loggerOptions: {
      loggerCallback: (level: LogLevel, message: string, containsPii: boolean) => {
        if (containsPii) return;
        switch (level) {
          case LogLevel.Error:
            console.error(message);
            break;
          case LogLevel.Warning:
            console.warn(message);
            break;
          case LogLevel.Info:
            console.info(message);
            break;
          case LogLevel.Verbose:
            console.debug(message);
            break;
        }
      },
      logLevel: LogLevel.Warning,
    },
  },
};

// Login request scopes
export const loginRequest = {
  scopes: ["User.Read", "openid", "profile", "email"],
};

// Graph API scopes for fetching user profile and groups
export const graphScopes = {
  scopes: ["User.Read", "GroupMember.Read.All"],
};

// API scopes for backend calls (using MS Graph as proxy for demo)
export const apiScopes = {
  scopes: ["User.Read"],
};

// Create the MSAL instance
export const msalInstance = new PublicClientApplication(msalConfig);

// Initialize MSAL
msalInstance.initialize().then(() => {
  // Handle redirect response
  msalInstance.handleRedirectPromise().then((response) => {
    if (response) {
      msalInstance.setActiveAccount(response.account);
    }
  }).catch((error) => {
    console.error("MSAL redirect error:", error);
  });
});

export default msalInstance;
