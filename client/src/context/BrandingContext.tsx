import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface BrandingSettings {
  // App Identity
  appName: string;
  appTagline: string;
  appDescription: string;

  // State/Agency Branding
  stateName: string;
  stateCode: string;
  agencyName: string;
  agencyAbbreviation: string;

  // Logos
  logoLight: string; // URL or base64
  logoDark: string;
  logoIcon: string; // Small icon version
  favicon: string;

  // Colors (hex values)
  primaryColor: string;
  primaryColorLight: string;
  primaryColorDark: string;
  accentColor: string;

  // Footer & Legal
  footerText: string;
  copyrightText: string;
  supportEmail: string;
  supportPhone: string;

  // Help & Documentation
  helpTitle: string;
  helpIntro: string;

  // Feature Flags
  showPoweredBy: boolean;
}

const DEFAULT_BRANDING: BrandingSettings = {
  // App Identity
  appName: "TorQE",
  appTagline: "T-MSIS Outcome Review & Quality Engine",
  appDescription: "Streamline your T-MSIS data quality management with intelligent validation, real-time analytics, and automated compliance tracking.",

  // State/Agency Branding
  stateName: "North Carolina",
  stateCode: "NC",
  agencyName: "Department of Health and Human Services",
  agencyAbbreviation: "DHHS",

  // Logos (defaults - TorQE Sliced Shield V1)
  logoLight: "/images/torqe-logo.svg",
  logoDark: "/images/torqe-logo-white.svg",
  logoIcon: "/images/torqe-icon.svg",
  favicon: "/images/torqe-favicon.svg",

  // Colors
  primaryColor: "#ea580c", // orange-600
  primaryColorLight: "#fed7aa", // orange-200
  primaryColorDark: "#9a3412", // orange-800
  accentColor: "#2563eb", // blue-600

  // Footer & Legal
  footerText: "T-MSIS Data Quality Management Platform",
  copyrightText: `© ${new Date().getFullYear()} All rights reserved.`,
  supportEmail: "support@example.gov",
  supportPhone: "(555) 123-4567",

  // Help & Documentation
  helpTitle: "Help & Documentation",
  helpIntro: "Welcome to the help center. Find answers to common questions and learn how to use the platform effectively.",

  // Feature Flags
  showPoweredBy: true,
};

const STORAGE_KEY = "torqe_branding_settings";

interface BrandingContextType {
  branding: BrandingSettings;
  updateBranding: (updates: Partial<BrandingSettings>) => void;
  resetBranding: () => void;
  saveBranding: () => Promise<void>;
  isLoading: boolean;
  hasChanges: boolean;
}

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

export function BrandingProvider({ children }: { children: ReactNode }) {
  const [branding, setBranding] = useState<BrandingSettings>(DEFAULT_BRANDING);
  const [originalBranding, setOriginalBranding] = useState<BrandingSettings>(DEFAULT_BRANDING);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  // Load saved branding on mount
  useEffect(() => {
    const loadBranding = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          // Migrate old TORQE -> TorQE
          if (parsed.appName === "TORQE") {
            parsed.appName = "TorQE";
          }
          const merged = { ...DEFAULT_BRANDING, ...parsed };
          setBranding(merged);
          setOriginalBranding(merged);
          // Save migrated values
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        }
      } catch (error) {
        console.error("Failed to load branding settings:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadBranding();
  }, []);

  // Track changes
  useEffect(() => {
    setHasChanges(JSON.stringify(branding) !== JSON.stringify(originalBranding));
  }, [branding, originalBranding]);

  // Apply CSS custom properties for colors
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--brand-primary", branding.primaryColor);
    root.style.setProperty("--brand-primary-light", branding.primaryColorLight);
    root.style.setProperty("--brand-primary-dark", branding.primaryColorDark);
    root.style.setProperty("--brand-accent", branding.accentColor);

    // Update favicon if set
    if (branding.favicon) {
      const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (link) {
        link.href = branding.favicon;
      }
    }

    // Update document title
    document.title = branding.appName;
  }, [branding]);

  const updateBranding = (updates: Partial<BrandingSettings>) => {
    setBranding(prev => ({ ...prev, ...updates }));
  };

  const resetBranding = () => {
    setBranding(originalBranding);
  };

  const saveBranding = async () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(branding));
      setOriginalBranding(branding);
    } catch (error) {
      console.error("Failed to save branding settings:", error);
      throw error;
    }
  };

  return (
    <BrandingContext.Provider value={{
      branding,
      updateBranding,
      resetBranding,
      saveBranding,
      isLoading,
      hasChanges,
    }}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  const context = useContext(BrandingContext);
  if (context === undefined) {
    throw new Error("useBranding must be used within a BrandingProvider");
  }
  return context;
}

// Helper hook to get just the branding values (for components that don't need to update)
export function useBrandingValues() {
  const { branding } = useBranding();
  return branding;
}
