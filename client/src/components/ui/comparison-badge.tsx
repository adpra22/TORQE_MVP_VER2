import * as React from "react"

import { cn } from "@/lib/utils"

export interface ComparisonBadgeProps {
  value: number
  label?: string
  className?: string
}

const ComparisonBadge = React.forwardRef<
  HTMLDivElement,
  ComparisonBadgeProps
>(({ value, label = "vs last month", className }, ref) => {
  const isPositive = value > 0
  const isNeutral = value === 0
  const formattedValue = Math.abs(value).toFixed(1)

  return (
    <div
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium",
        isNeutral
          ? "text-muted-foreground"
          : isPositive
            ? "text-emerald-600"
            : "text-red-600",
        className
      )}
    >
      <span>
        {isNeutral ? "−" : isPositive ? "↑" : "↓"} {isPositive ? "+" : isNeutral ? "" : "-"}{formattedValue}%
      </span>
      <span className="text-muted-foreground font-normal">{label}</span>
    </div>
  )
})
ComparisonBadge.displayName = "ComparisonBadge"

export { ComparisonBadge }
