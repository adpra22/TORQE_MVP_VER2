import * as React from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus, Target } from "lucide-react";

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    name: string;
    dataKey: string;
    payload: Record<string, unknown>;
    color?: string;
  }>;
  label?: string;
  formatter?: (value: number, name: string) => [string, string];
  labelFormatter?: (label: string) => string;
  target?: number;
  targetLabel?: string;
  previousValue?: number;
  previousLabel?: string;
  showComparison?: boolean;
  showTarget?: boolean;
  unit?: string;
  className?: string;
}

interface TooltipRowProps {
  label: string;
  value: string | number;
  color?: string;
  subtext?: string;
  icon?: React.ReactNode;
  valueClassName?: string;
}

const TooltipRow: React.FC<TooltipRowProps> = ({
  label,
  value,
  color,
  subtext,
  icon,
  valueClassName
}) => (
  <div className="flex items-center justify-between gap-4">
    <div className="flex items-center gap-2">
      {color && (
        <div
          className="h-2.5 w-2.5 rounded-full shrink-0"
          style={{ backgroundColor: color }}
        />
      )}
      {icon}
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
    <div className="text-right">
      <span className={cn("text-sm font-semibold tabular-nums", valueClassName)}>
        {value}
      </span>
      {subtext && (
        <span className="text-xs text-muted-foreground ml-1">{subtext}</span>
      )}
    </div>
  </div>
);

const ChartTooltip: React.FC<ChartTooltipProps> = ({
  active,
  payload,
  label,
  formatter,
  labelFormatter,
  target,
  targetLabel = "Target",
  previousValue,
  previousLabel = "Last Period",
  showComparison = false,
  showTarget = false,
  unit = "%",
  className
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const currentValue = payload[0]?.value;
  const formattedLabel = labelFormatter ? labelFormatter(label || "") : label;

  // Calculate comparison metrics
  const vsTarget = showTarget && target !== undefined ? currentValue - target : undefined;
  const vsPrevious = showComparison && previousValue !== undefined
    ? currentValue - previousValue
    : undefined;

  // Get trend indicator
  const getTrendIcon = (diff: number | undefined) => {
    if (diff === undefined) return null;
    if (diff > 0.1) return <TrendingUp className="h-3 w-3 text-emerald-500" />;
    if (diff < -0.1) return <TrendingDown className="h-3 w-3 text-red-500" />;
    return <Minus className="h-3 w-3 text-gray-400" />;
  };

  const getTrendColor = (diff: number | undefined) => {
    if (diff === undefined) return "";
    if (diff > 0.1) return "text-emerald-600";
    if (diff < -0.1) return "text-red-600";
    return "text-gray-500";
  };

  return (
    <div
      className={cn(
        "bg-card border border-border rounded-lg shadow-lg p-3 min-w-[180px]",
        "animate-in fade-in-0 zoom-in-95 duration-200",
        className
      )}
    >
      {/* Header with label */}
      {formattedLabel && (
        <div className="mb-2 pb-2 border-b border-border/50">
          <span className="text-sm font-semibold text-foreground">
            {formattedLabel}
          </span>
        </div>
      )}

      {/* Main values */}
      <div className="space-y-2">
        {payload.map((entry, index) => {
          const [formattedValue, formattedName] = formatter
            ? formatter(entry.value, entry.name)
            : [`${entry.value}${unit}`, entry.name];

          return (
            <TooltipRow
              key={`${entry.name}-${index}`}
              label={formattedName}
              value={formattedValue}
              color={entry.color}
            />
          );
        })}

        {/* Target comparison */}
        {showTarget && target !== undefined && (
          <>
            <div className="my-2 border-t border-border/50" />
            <TooltipRow
              label={targetLabel}
              value={`${target}${unit}`}
              icon={<Target className="h-3 w-3 text-muted-foreground" />}
            />
            {vsTarget !== undefined && (
              <TooltipRow
                label="vs Target"
                value={`${vsTarget > 0 ? "+" : ""}${vsTarget.toFixed(1)}${unit}`}
                icon={getTrendIcon(vsTarget)}
                valueClassName={getTrendColor(vsTarget)}
              />
            )}
          </>
        )}

        {/* Previous period comparison */}
        {showComparison && previousValue !== undefined && (
          <>
            <div className="my-2 border-t border-border/50" />
            <TooltipRow
              label={previousLabel}
              value={`${previousValue}${unit}`}
            />
            {vsPrevious !== undefined && (
              <TooltipRow
                label="Change"
                value={`${vsPrevious > 0 ? "+" : ""}${vsPrevious.toFixed(1)}${unit}`}
                icon={getTrendIcon(vsPrevious)}
                valueClassName={getTrendColor(vsPrevious)}
              />
            )}
          </>
        )}
      </div>

      {/* Additional context from payload */}
      {payload[0]?.payload && (
        <>
          {(payload[0].payload.context || payload[0].payload.description) && (
            <div className="mt-2 pt-2 border-t border-border/50">
              <p className="text-xs text-muted-foreground">
                {String(payload[0].payload.context || payload[0].payload.description)}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Quality Score specific tooltip
interface QualityTooltipProps extends Omit<ChartTooltipProps, 'formatter'> {
  showEnvironment?: boolean;
}

const QualityScoreTooltip: React.FC<QualityTooltipProps> = ({
  active,
  payload,
  label,
  showEnvironment = false,
  ...props
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const formattedLabel = label;

  return (
    <div
      className={cn(
        "bg-card border border-border rounded-lg shadow-lg p-3 min-w-[200px]",
        "animate-in fade-in-0 zoom-in-95 duration-200"
      )}
    >
      {/* Header */}
      <div className="mb-2 pb-2 border-b border-border/50">
        <span className="text-sm font-semibold text-foreground">
          {formattedLabel}
        </span>
      </div>

      {/* Quality scores */}
      <div className="space-y-2">
        {payload.map((entry, index) => {
          const name = entry.name === 'score' ? 'Quality Score' :
                      entry.name === 'production' ? 'Production' :
                      entry.name === 'test' ? 'Test' : entry.name;

          const color = entry.name === 'score' ? '#f97316' :
                        entry.name === 'production' ? '#10b981' :
                        entry.name === 'test' ? '#f59e0b' : entry.color;

          const qualityClass = entry.value >= 90 ? 'text-emerald-600' :
                              entry.value >= 80 ? 'text-amber-600' :
                              'text-red-600';

          return (
            <div key={`${entry.name}-${index}`} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs text-muted-foreground">{name}</span>
              </div>
              <span className={cn("text-sm font-semibold tabular-nums", qualityClass)}>
                {entry.value.toFixed(1)}%
              </span>
            </div>
          );
        })}

        {/* Quality target reference */}
        {props.showTarget && props.target !== undefined && (
          <>
            <div className="my-2 border-t border-border/50" />
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Target className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Target</span>
              </div>
              <span className="text-sm font-semibold tabular-nums text-blue-600">
                {props.target}%
              </span>
            </div>
            {payload[0] && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground pl-5">vs Target</span>
                <span className={cn(
                  "text-xs font-medium tabular-nums",
                  payload[0].value >= props.target ? "text-emerald-600" : "text-red-600"
                )}>
                  {payload[0].value >= props.target ? "+" : ""}
                  {(payload[0].value - props.target).toFixed(1)}%
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Error count tooltip
interface ErrorTooltipProps extends Omit<ChartTooltipProps, 'formatter'> {
  showSeverityBreakdown?: boolean;
}

const ErrorCountTooltip: React.FC<ErrorTooltipProps> = ({
  active,
  payload,
  label,
  showSeverityBreakdown = false
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const data = payload[0]?.payload || {};
  const totalErrors = payload[0]?.value || 0;

  return (
    <div
      className={cn(
        "bg-card border border-border rounded-lg shadow-lg p-3 min-w-[180px]",
        "animate-in fade-in-0 zoom-in-95 duration-200"
      )}
    >
      {/* Header */}
      <div className="mb-2 pb-2 border-b border-border/50">
        <span className="text-sm font-semibold text-foreground">{label}</span>
      </div>

      {/* Total errors */}
      <div className="flex items-center justify-between gap-4 mb-2">
        <span className="text-xs text-muted-foreground">Total Errors</span>
        <span className="text-sm font-semibold tabular-nums text-red-600">
          {totalErrors.toLocaleString()}
        </span>
      </div>

      {/* Severity breakdown if available */}
      {showSeverityBreakdown && ('criticalErrors' in data || 'highErrors' in data) && (
        <>
          <div className="my-2 border-t border-border/50" />
          <div className="space-y-1.5">
            {'criticalErrors' in data && Number(data.criticalErrors) > 0 && (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="text-xs text-muted-foreground">Critical</span>
                </div>
                <span className="text-xs font-medium tabular-nums">
                  {Number(data.criticalErrors).toLocaleString()}
                </span>
              </div>
            )}
            {'highErrors' in data && Number(data.highErrors) > 0 && (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-orange-500" />
                  <span className="text-xs text-muted-foreground">High</span>
                </div>
                <span className="text-xs font-medium tabular-nums">
                  {Number(data.highErrors).toLocaleString()}
                </span>
              </div>
            )}
            {'mediumErrors' in data && Number(data.mediumErrors) > 0 && (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className="text-xs text-muted-foreground">Medium</span>
                </div>
                <span className="text-xs font-medium tabular-nums">
                  {Number(data.mediumErrors).toLocaleString()}
                </span>
              </div>
            )}
            {'lowErrors' in data && Number(data.lowErrors) > 0 && (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span className="text-xs text-muted-foreground">Low</span>
                </div>
                <span className="text-xs font-medium tabular-nums">
                  {Number(data.lowErrors).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// Records count tooltip
const RecordsTooltip: React.FC<ChartTooltipProps> = ({
  active,
  payload,
  label
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const records = payload[0]?.value || 0;
  const data = payload[0]?.payload || {};

  return (
    <div
      className={cn(
        "bg-card border border-border rounded-lg shadow-lg p-3 min-w-[160px]",
        "animate-in fade-in-0 zoom-in-95 duration-200"
      )}
    >
      {/* Header */}
      <div className="mb-2 pb-2 border-b border-border/50">
        <span className="text-sm font-semibold text-foreground">{label}</span>
      </div>

      {/* Records count */}
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs text-muted-foreground">Records</span>
        <span className="text-sm font-semibold tabular-nums">
          {records.toLocaleString()}
        </span>
      </div>

      {/* Additional info if available */}
      {'qualityScore' in data && (
        <div className="flex items-center justify-between gap-4 mt-1.5">
          <span className="text-xs text-muted-foreground">Quality</span>
          <span className={cn(
            "text-sm font-semibold tabular-nums",
            Number(data.qualityScore) >= 90 ? "text-emerald-600" : "text-amber-600"
          )}>
            {String(data.qualityScore)}%
          </span>
        </div>
      )}
    </div>
  );
};

export {
  ChartTooltip,
  QualityScoreTooltip,
  ErrorCountTooltip,
  RecordsTooltip,
  type ChartTooltipProps,
  type QualityTooltipProps,
  type ErrorTooltipProps
};
