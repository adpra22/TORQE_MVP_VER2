import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

/**
 * CardSkeleton - Generic card skeleton for loading states
 */
interface CardSkeletonProps {
  className?: string;
  hasHeader?: boolean;
  hasFooter?: boolean;
  contentLines?: number;
}

export function CardSkeleton({
  className,
  hasHeader = true,
  hasFooter = false,
  contentLines = 3,
}: CardSkeletonProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      {hasHeader && (
        <CardHeader className="pb-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2 mt-1" />
        </CardHeader>
      )}
      <CardContent className={cn(!hasHeader && "pt-6")}>
        <div className="space-y-2">
          {Array.from({ length: contentLines }).map((_, i) => (
            <Skeleton
              key={i}
              className={cn(
                "h-4",
                i === contentLines - 1 ? "w-2/3" : "w-full"
              )}
            />
          ))}
        </div>
      </CardContent>
      {hasFooter && (
        <div className="p-6 pt-0">
          <Skeleton className="h-9 w-24" />
        </div>
      )}
    </Card>
  );
}

/**
 * KPICardSkeleton - Skeleton for KPI/stat cards on dashboard
 */
interface KPICardSkeletonProps {
  className?: string;
}

export function KPICardSkeleton({ className }: KPICardSkeletonProps) {
  return (
    <Card className={cn("shadow-sm", className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-10 w-16 mt-2" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-3 w-32" />
      </CardContent>
    </Card>
  );
}

/**
 * DashboardSkeleton - Full dashboard page skeleton
 * Includes 4 KPI cards + chart area + alerts panel
 */
interface DashboardSkeletonProps {
  className?: string;
}

export function DashboardSkeleton({ className }: DashboardSkeletonProps) {
  return (
    <div className={cn("space-y-8", className)}>
      {/* Header skeleton */}
      <div>
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-80 mt-2" />
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <KPICardSkeleton key={i} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Area - 2 cols */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64 mt-1" />
            </div>
            <Skeleton className="h-9 w-28" />
          </CardHeader>
          <CardContent className="h-[280px] flex items-center justify-center">
            <div className="w-full h-full flex flex-col justify-end gap-2 px-4">
              {/* Chart bars skeleton */}
              <div className="flex items-end justify-between gap-2 h-[200px]">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton
                    key={i}
                    className="flex-1"
                    style={{ height: `${40 + Math.random() * 50}%` }}
                  />
                ))}
              </div>
              {/* X-axis labels */}
              <div className="flex justify-between gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-3 w-12" />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alerts Panel - 1 col */}
        <Card className="flex flex-col">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-5 rounded" />
                <Skeleton className="h-5 w-16" />
              </div>
              <Skeleton className="h-5 w-5 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="flex-1 space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-2 items-start p-2 rounded-lg border">
                <Skeleton className="h-4 w-4 rounded shrink-0 mt-0.5" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </CardContent>
          <div className="p-4 pt-2">
            <Skeleton className="h-8 w-full" />
          </div>
        </Card>
      </div>
    </div>
  );
}

/**
 * TableSkeleton - Skeleton for data tables
 */
interface TableSkeletonProps {
  className?: string;
  rows?: number;
  columns?: number;
  hasFilters?: boolean;
  hasPagination?: boolean;
}

export function TableSkeleton({
  className,
  rows = 5,
  columns = 6,
  hasFilters = true,
  hasPagination = true,
}: TableSkeletonProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      {/* Filters Bar */}
      {hasFilters && (
        <div className="p-4 border-b">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            {/* Search */}
            <Skeleton className="h-9 w-full max-w-sm" />
            {/* Filter Dropdowns */}
            <div className="flex gap-2">
              <Skeleton className="h-9 w-[140px]" />
              <Skeleton className="h-9 w-[160px]" />
            </div>
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="px-4 py-2 bg-muted/30 border-b">
        <Skeleton className="h-4 w-48" />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Table Header */}
          <thead className="border-b bg-muted/50">
            <tr>
              {Array.from({ length: columns }).map((_, i) => (
                <th key={i} className="px-4 py-3 text-left">
                  <Skeleton className="h-4 w-20" />
                </th>
              ))}
            </tr>
          </thead>
          {/* Table Body */}
          <tbody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <tr key={rowIndex} className="border-b">
                {Array.from({ length: columns }).map((_, colIndex) => (
                  <td key={colIndex} className="px-4 py-3">
                    <Skeleton
                      className={cn(
                        "h-4",
                        colIndex === 0 ? "w-32" : "w-16",
                        colIndex === columns - 1 && "w-8"
                      )}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {hasPagination && (
        <div className="p-4 border-t flex justify-between items-center">
          <Skeleton className="h-4 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-16" />
          </div>
        </div>
      )}
    </Card>
  );
}

/**
 * ListItemSkeleton - Skeleton for list items
 */
interface ListItemSkeletonProps {
  className?: string;
  hasAvatar?: boolean;
  hasAction?: boolean;
}

export function ListItemSkeleton({
  className,
  hasAvatar = false,
  hasAction = false,
}: ListItemSkeletonProps) {
  return (
    <div className={cn("flex items-center gap-3 p-3", className)}>
      {hasAvatar && <Skeleton className="h-10 w-10 rounded-full shrink-0" />}
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      {hasAction && <Skeleton className="h-8 w-8 rounded" />}
    </div>
  );
}

/**
 * FormSkeleton - Skeleton for form layouts
 */
interface FormSkeletonProps {
  className?: string;
  fields?: number;
  hasSubmit?: boolean;
}

export function FormSkeleton({
  className,
  fields = 4,
  hasSubmit = true,
}: FormSkeletonProps) {
  return (
    <div className={cn("space-y-6", className)}>
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
      {hasSubmit && (
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-20" />
        </div>
      )}
    </div>
  );
}

/**
 * PageHeaderSkeleton - Skeleton for page headers
 */
interface PageHeaderSkeletonProps {
  className?: string;
  hasDescription?: boolean;
  hasAction?: boolean;
}

export function PageHeaderSkeleton({
  className,
  hasDescription = true,
  hasAction = false,
}: PageHeaderSkeletonProps) {
  return (
    <div className={cn("flex flex-col md:flex-row justify-between items-start md:items-center gap-4", className)}>
      <div>
        <Skeleton className="h-9 w-48" />
        {hasDescription && <Skeleton className="h-4 w-80 mt-2" />}
      </div>
      {hasAction && <Skeleton className="h-9 w-28" />}
    </div>
  );
}

/**
 * StatCardsSkeleton - Grid of stat cards skeleton
 */
interface StatCardsSkeletonProps {
  className?: string;
  count?: number;
}

export function StatCardsSkeleton({
  className,
  count = 4,
}: StatCardsSkeletonProps) {
  return (
    <div className={cn("grid grid-cols-2 md:grid-cols-4 gap-4", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="h-8 w-12" />
            </div>
            <Skeleton className="h-3 w-20 mt-2" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
