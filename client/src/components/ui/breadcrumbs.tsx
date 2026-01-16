import * as React from "react";
import { Link } from "wouter";
import { ChevronRight, Home, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  showHomeIcon?: boolean;
}

export function Breadcrumbs({
  items,
  className,
  showHomeIcon = true
}: BreadcrumbsProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  if (items.length === 0) return null;

  // Determine which items to show on mobile (collapse middle items)
  const getDisplayItems = () => {
    if (isExpanded || items.length <= 3) {
      return items;
    }

    // Show first, ellipsis, and last two items
    return [
      items[0],
      { label: "...", href: "", isEllipsis: true } as BreadcrumbItem & { isEllipsis?: boolean },
      ...items.slice(-2),
    ];
  };

  const displayItems = getDisplayItems();

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex items-center", className)}
    >
      <ol className="flex items-center gap-1 text-sm">
        {displayItems.map((item, index) => {
          const isLast = index === displayItems.length - 1;
          const isFirst = index === 0;
          const isEllipsis = (item as BreadcrumbItem & { isEllipsis?: boolean }).isEllipsis;
          const Icon = item.icon;

          return (
            <li key={item.href || `ellipsis-${index}`} className="flex items-center gap-1">
              {/* Separator */}
              {index > 0 && (
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 flex-shrink-0" />
              )}

              {/* Ellipsis button for collapsed items */}
              {isEllipsis ? (
                <button
                  type="button"
                  onClick={() => setIsExpanded(true)}
                  className="flex items-center justify-center h-6 w-6 rounded hover:bg-muted transition-colors"
                  aria-label="Show all breadcrumbs"
                >
                  <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </button>
              ) : isLast ? (
                /* Current page - not clickable, bolder */
                <span
                  className="font-medium text-foreground truncate max-w-[200px]"
                  aria-current="page"
                >
                  {Icon && <Icon className="h-3.5 w-3.5 mr-1.5 inline-block" />}
                  {item.label}
                </span>
              ) : (
                /* Clickable link */
                <Link href={item.href}>
                  <span className="flex items-center text-muted-foreground hover:text-foreground transition-colors truncate max-w-[150px]">
                    {isFirst && showHomeIcon ? (
                      <Home className="h-3.5 w-3.5" />
                    ) : (
                      <>
                        {Icon && <Icon className="h-3.5 w-3.5 mr-1.5" />}
                        {item.label}
                      </>
                    )}
                  </span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default Breadcrumbs;
