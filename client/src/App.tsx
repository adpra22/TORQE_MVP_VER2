import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { MsalProvider } from "@azure/msal-react";
import { msalInstance } from "@/lib/msalInstance";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { FilterProvider } from "@/context/FilterContext";
import { BrandingProvider } from "@/context/BrandingContext";
import { UsersProvider } from "@/context/UsersContext";
import Layout from "@/components/layout";
import { CommandPalette } from "@/components/command-palette";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import SubmissionsList from "@/pages/submissions-list";
import NewSubmission from "@/pages/new-submission";
import SubmissionDetail from "@/pages/submission-detail";
import Analytics from "@/pages/analytics";
import AdminOverview from "@/pages/settings";
import AdminMeasures from "@/pages/admin/measures";
import AdminCMSSync from "@/pages/admin/thresholds";
import AdminIdentityProviders from "@/pages/admin/identity-providers";
import AdminSecurity from "@/pages/admin/security";
import AdminNotifications from "@/pages/admin/notifications";
import AdminAudit from "@/pages/admin/audit";
import StateConfiguration from "@/pages/admin/state-configuration";
import ValidationConfig from "@/pages/admin/validation-config";
import SystemSettings from "@/pages/admin/system-settings";
import ChangeRequests from "@/pages/admin/change-requests";
import AdminIntegrations from "@/pages/admin/integrations";
import Incidents from "@/pages/incidents";
import IncidentDetailPage from "@/pages/incident-detail";
import IncidentsAnalytics from "@/pages/incidents-analytics";
import Help from "@/pages/help";
import LogoOptionsPreview from "@/components/LogoOptions";
import NotFound from "@/pages/not-found";
import { TorqeSpinner } from "@/components/TorqeLogo";

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <TorqeSpinner size={56} className="mx-auto mb-4" />
          <p className="text-slate-600 text-sm">Authenticating...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <TorqeSpinner size={64} className="mx-auto mb-4" />
          <p className="text-slate-600 text-sm font-medium">Loading TorQE...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/login">
        {isAuthenticated ? <Redirect to="/" /> : <Login />}
      </Route>
      <Route path="/">
        <ProtectedRoute>
          <Layout>
            <Dashboard />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/submissions">
        <ProtectedRoute>
          <Layout>
            <SubmissionsList />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/submissions/new">
        <ProtectedRoute>
          <Layout>
            <NewSubmission />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/submissions/:id">
        {(params) => (
          <ProtectedRoute>
            <Layout>
              <SubmissionDetail />
            </Layout>
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/analytics">
        <ProtectedRoute>
          <Layout>
            <Analytics />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/incidents">
        <ProtectedRoute>
          <Layout>
            <Incidents />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/incidents/analytics">
        <ProtectedRoute>
          <Layout>
            <IncidentsAnalytics />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/incidents/:id">
        <ProtectedRoute>
          <Layout>
            <IncidentDetailPage />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin">
        <ProtectedRoute>
          <Layout>
            <AdminOverview />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/measures">
        <ProtectedRoute>
          <Layout>
            <AdminMeasures />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/thresholds">
        <ProtectedRoute>
          <Layout>
            <AdminCMSSync />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/identity-providers">
        <ProtectedRoute>
          <Layout>
            <AdminIdentityProviders />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/security">
        <ProtectedRoute>
          <Layout>
            <AdminSecurity />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/notifications">
        <ProtectedRoute>
          <Layout>
            <AdminNotifications />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/audit">
        <ProtectedRoute>
          <Layout>
            <AdminAudit />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/state-configuration">
        <ProtectedRoute>
          <Layout>
            <StateConfiguration />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/validation-config">
        <ProtectedRoute>
          <Layout>
            <ValidationConfig />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/system-settings">
        <ProtectedRoute>
          <Layout>
            <SystemSettings />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/change-requests">
        <ProtectedRoute>
          <Layout>
            <ChangeRequests />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin/integrations">
        <ProtectedRoute>
          <Layout>
            <AdminIntegrations />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/help">
        <ProtectedRoute>
          <Layout>
            <Help />
          </Layout>
        </ProtectedRoute>
      </Route>
      <Route path="/logo-preview">
        <LogoOptionsPreview />
      </Route>
      <Route>
        <NotFound />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <MsalProvider instance={msalInstance}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <UsersProvider>
            <BrandingProvider>
              <FilterProvider>
                <TooltipProvider>
                <Toaster />
                <SonnerToaster
                  position="top-right"
                  richColors
                  closeButton
                  toastOptions={{
                    classNames: {
                      toast: 'font-sans',
                    }
                  }}
                />
                <CommandPalette />
                <AppRoutes />
                </TooltipProvider>
              </FilterProvider>
            </BrandingProvider>
          </UsersProvider>
        </AuthProvider>
      </QueryClientProvider>
    </MsalProvider>
  );
}

export default App;
