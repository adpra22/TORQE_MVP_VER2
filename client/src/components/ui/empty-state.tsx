import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  /** Icon to display */
  icon?: LucideIcon;
  /** Main title text */
  title: string;
  /** Optional description text */
  description?: string;
  /** Optional action button label */
  actionLabel?: string;
  /** Optional action button callback */
  onAction?: () => void;
  /** Optional secondary action button label */
  secondaryActionLabel?: string;
  /** Optional secondary action callback */
  onSecondaryAction?: () => void;
  /** Optional className for custom styling */
  className?: string;
  /** Size variant */
  size?: "sm" | "md" | "lg";
  /** Optional children for custom content */
  children?: React.ReactNode;
}

/**
 * EmptyState - A beautiful centered empty state component
 * Use this when there's no data to display in a list, table, or page section
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className,
  size = "md",
  children,
}: EmptyStateProps) {
  const sizeClasses = {
    sm: {
      container: "py-8",
      icon: "h-8 w-8",
      title: "text-sm font-medium",
      description: "text-xs",
    },
    md: {
      container: "py-12",
      icon: "h-12 w-12",
      title: "text-lg font-semibold",
      description: "text-sm",
    },
    lg: {
      container: "py-16",
      icon: "h-16 w-16",
      title: "text-xl font-bold",
      description: "text-base",
    },
  };

  const sizes = sizeClasses[size];

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        sizes.container,
        className
      )}
    >
      {Icon && (
        <div className="mb-4 rounded-full bg-muted p-4">
          <Icon className={cn(sizes.icon, "text-muted-foreground")} />
        </div>
      )}

      <h3 className={cn(sizes.title, "text-foreground mb-1")}>
        {title}
      </h3>

      {description && (
        <p className={cn(sizes.description, "text-muted-foreground max-w-sm mb-4")}>
          {description}
        </p>
      )}

      {children}

      {(actionLabel || secondaryActionLabel) && (
        <div className="flex items-center gap-2 mt-4">
          {actionLabel && onAction && (
            <Button onClick={onAction} size={size === "sm" ? "sm" : "default"}>
              {actionLabel}
            </Button>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <Button
              variant="outline"
              onClick={onSecondaryAction}
              size={size === "sm" ? "sm" : "default"}
            >
              {secondaryActionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * EmptyStateCard - Empty state wrapped in a card with optional border
 */
interface EmptyStateCardProps extends EmptyStateProps {
  /** Show border around the card */
  bordered?: boolean;
}

export function EmptyStateCard({
  bordered = true,
  className,
  ...props
}: EmptyStateCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg",
        bordered && "border bg-card",
        className
      )}
    >
      <EmptyState {...props} />
    </div>
  );
}

/**
 * NoResultsState - Pre-configured empty state for search/filter with no results
 */
interface NoResultsStateProps {
  /** Optional search query to display */
  query?: string;
  /** Optional callback to clear filters */
  onClearFilters?: () => void;
  /** Optional className */
  className?: string;
  /** Size variant */
  size?: "sm" | "md" | "lg";
}

export function NoResultsState({
  query,
  onClearFilters,
  className,
  size = "md",
}: NoResultsStateProps) {
  return (
    <EmptyState
      title="No results found"
      description={
        query
          ? `We couldn't find anything matching "${query}". Try adjusting your search or filters.`
          : "Try adjusting your search or filters to find what you're looking for."
      }
      actionLabel={onClearFilters ? "Clear all filters" : undefined}
      onAction={onClearFilters}
      className={className}
      size={size}
    />
  );
}

/**
 * ErrorState - Pre-configured empty state for error conditions
 */
interface ErrorStateProps {
  /** Error message to display */
  message?: string;
  /** Optional callback to retry the action */
  onRetry?: () => void;
  /** Optional className */
  className?: string;
  /** Size variant */
  size?: "sm" | "md" | "lg";
}

export function ErrorState({
  message = "Something went wrong",
  onRetry,
  className,
  size = "md",
}: ErrorStateProps) {
  return (
    <EmptyState
      title="Error"
      description={message}
      actionLabel={onRetry ? "Try again" : undefined}
      onAction={onRetry}
      className={className}
      size={size}
    />
  );
}
