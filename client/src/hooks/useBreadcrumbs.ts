import { useMemo } from "react";
import { useLocation, useRoute } from "wouter";
import type { BreadcrumbItem } from "@/components/ui/breadcrumbs";

// Route name mappings
const routeNames: Record<string, string> = {
  "/": "Dashboard",
  "/submissions": "Submissions",
  "/submissions/new": "New Submission",
  "/analytics": "Analytics",
  "/admin": "Administration",
  "/admin/measures": "Measures",
  "/admin/thresholds": "Thresholds",
  "/admin/identity-providers": "Identity Providers",
  "/admin/security": "Security",
  "/admin/notifications": "Notifications",
  "/admin/audit": "Audit Log",
  "/admin/state-configuration": "State Configuration",
  "/admin/system-settings": "System Settings",
  "/help": "Help & Documentation",
};

// Dynamic route patterns and their name generators
interface DynamicRoute {
  pattern: RegExp;
  parentPath: string;
  getName: (params: string[]) => string;
}

const dynamicRoutes: DynamicRoute[] = [
  {
    pattern: /^\/submissions\/([^/]+)$/,
    parentPath: "/submissions",
    getName: (params) => `Submission ${params[0]}`,
  },
];

export function useBreadcrumbs(): BreadcrumbItem[] {
  const [location] = useLocation();

  const breadcrumbs = useMemo(() => {
    // Don't show breadcrumbs for root
    if (location === "/") {
      return [];
    }

    const items: BreadcrumbItem[] = [];

    // Always start with Dashboard/Home
    items.push({
      label: "Dashboard",
      href: "/",
    });

    // Split path into segments
    const segments = location.split("/").filter(Boolean);
    let currentPath = "";

    for (let i = 0; i < segments.length; i++) {
      currentPath += "/" + segments[i];

      // Check for static route name
      if (routeNames[currentPath]) {
        items.push({
          label: routeNames[currentPath],
          href: currentPath,
        });
      } else {
        // Check for dynamic routes
        let matched = false;
        for (const dynamicRoute of dynamicRoutes) {
          const match = currentPath.match(dynamicRoute.pattern);
          if (match) {
            const params = match.slice(1);
            items.push({
              label: dynamicRoute.getName(params),
              href: currentPath,
            });
            matched = true;
            break;
          }
        }

        // If no match, use a formatted version of the segment
        if (!matched) {
          const formattedLabel = segments[i]
            .split("-")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
          items.push({
            label: formattedLabel,
            href: currentPath,
          });
        }
      }
    }

    return items;
  }, [location]);

  return breadcrumbs;
}

// Helper to check if breadcrumbs should be shown
export function useShouldShowBreadcrumbs(): boolean {
  const [location] = useLocation();
  // Show breadcrumbs for any page deeper than root
  return location !== "/";
}

export default useBreadcrumbs;
