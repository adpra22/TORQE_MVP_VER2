import { useState, useEffect, useCallback } from "react";

// Storage key must match the one in state-configuration.tsx
const STORAGE_KEY = "torqe_state_configuration";

export interface StateConfig {
  stateCode: string;
  stateName: string;
  cmsRegion: string;
  tmsisVersion: string;
  reportingFrequency: "quarterly" | "monthly";
  fiscalYearStart: string;
  submissionWindowDays: number;
  autoLockEnabled: boolean;
  autoLockDays: number;
  submissionDeadlineDay: number;
  submissionDeadlineType: "fixed" | "custom";
  submissionDeadlineBusinessDay?: number;
  qualityScoreTarget: number;
  // CMS Priority Category Targets
  qualityTargetCritical: number;    // Critical Priority: Issues making data unusable/affecting TAF (Target: 100%)
  qualityTargetHigh: number;        // High Priority: Accuracy/completeness issues impacting research (Target: 99%)
  qualityTargetExpenditures: number; // Expenditures: Specific focus area for data quality (Target: 95%)
  fileTypes: Record<string, {
    enabled: boolean;
    deadlineDays: number;
    required: boolean;
  }>;
  contacts: Array<{
    id: string;
    name: string;
    role: string;
    email: string;
    phone: string;
    isPrimary: boolean;
  }>;
}

const DEFAULT_CONFIG: StateConfig = {
  stateCode: "NC",
  stateName: "North Carolina",
  cmsRegion: "4",
  tmsisVersion: "4.1.0",
  reportingFrequency: "monthly",
  fiscalYearStart: "10",
  submissionWindowDays: 30,
  autoLockEnabled: true,
  autoLockDays: 14,
  submissionDeadlineDay: 10,
  submissionDeadlineType: "fixed",
  submissionDeadlineBusinessDay: 10,
  qualityScoreTarget: 90,
  // CMS Priority Category Targets
  qualityTargetCritical: 100,     // Critical Priority: Issues making data unusable/affecting TAF
  qualityTargetHigh: 99,          // High Priority: Accuracy/completeness issues
  qualityTargetExpenditures: 95,  // Expenditures: Specific focus area
  fileTypes: {
    ELG: { enabled: true, deadlineDays: 45, required: true },
    CLT: { enabled: true, deadlineDays: 60, required: true },
    CIP: { enabled: true, deadlineDays: 60, required: true },
    COT: { enabled: true, deadlineDays: 60, required: true },
    CRX: { enabled: true, deadlineDays: 60, required: true },
    PRV: { enabled: true, deadlineDays: 45, required: true },
    MCO: { enabled: true, deadlineDays: 45, required: false },
    TPL: { enabled: false, deadlineDays: 60, required: false },
  },
  contacts: [],
};

/**
 * Hook to access state configuration from localStorage
 * Used by dashboard, charts, and other components that need config values
 */
export function useStateConfig() {
  const [config, setConfig] = useState<StateConfig>(DEFAULT_CONFIG);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load config from localStorage on mount
  useEffect(() => {
    const loadConfig = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          // Merge with defaults to handle missing fields from older saved configs
          setConfig({ ...DEFAULT_CONFIG, ...parsed });
        }
      } catch (e) {
        console.error("Failed to load state configuration:", e);
      }
      setIsLoaded(true);
    };

    loadConfig();

    // Listen for storage changes (e.g., when admin updates config in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        loadConfig();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Helper to get the submission deadline date for the current month
  const getNextDeadline = useCallback(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const deadlineDay = config.submissionDeadlineDay;

    // Create deadline for this month
    let deadline = new Date(currentYear, currentMonth, deadlineDay);

    // If we're past this month's deadline, use next month
    if (today > deadline) {
      deadline = new Date(currentYear, currentMonth + 1, deadlineDay);
    }

    return deadline;
  }, [config.submissionDeadlineDay]);

  // Helper to get days until deadline
  const getDaysUntilDeadline = useCallback(() => {
    const today = new Date();
    const deadline = getNextDeadline();
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }, [getNextDeadline]);

  // Helper to get deadline urgency
  const getDeadlineUrgency = useCallback((): "critical" | "warning" | "normal" => {
    const days = getDaysUntilDeadline();
    if (days <= 3) return "critical";
    if (days <= 7) return "warning";
    return "normal";
  }, [getDaysUntilDeadline]);

  return {
    config,
    isLoaded,
    // Convenience getters
    submissionDeadlineDay: config.submissionDeadlineDay,
    qualityScoreTarget: config.qualityScoreTarget,
    // CMS Priority Category Targets
    qualityTargetCritical: config.qualityTargetCritical,
    qualityTargetHigh: config.qualityTargetHigh,
    qualityTargetExpenditures: config.qualityTargetExpenditures,
    stateCode: config.stateCode,
    stateName: config.stateName,
    tmsisVersion: config.tmsisVersion,
    // Helper functions
    getNextDeadline,
    getDaysUntilDeadline,
    getDeadlineUrgency,
  };
}
