"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface ProgressRingProps {
  /** Progress value from 0 to 100 */
  value: number
  /** Size of the ring in pixels */
  size?: number
  /** Stroke width in pixels */
  strokeWidth?: number
  /** Custom color override (otherwise uses value-based coloring) */
  color?: string
  /** Label to show below the ring */
  label?: string
  /** Whether to show the percentage value in the center */
  showValue?: boolean
  /** Additional class names */
  className?: string
}

/**
 * Get color based on value thresholds
 * - Green (emerald): > 80%
 * - Amber: 50-80%
 * - Red (rose): < 50%
 */
function getColorByValue(value: number): { stroke: string; text: string } {
  if (value > 80) {
    return { stroke: "stroke-emerald-500", text: "text-emerald-600" }
  } else if (value >= 50) {
    return { stroke: "stroke-amber-500", text: "text-amber-600" }
  } else {
    return { stroke: "stroke-rose-500", text: "text-rose-600" }
  }
}

const ProgressRing = React.forwardRef<HTMLDivElement, ProgressRingProps>(
  (
    {
      value,
      size = 80,
      strokeWidth = 8,
      color,
      label,
      showValue = true,
      className,
    },
    ref
  ) => {
    const [animatedValue, setAnimatedValue] = React.useState(0)

    // Calculate ring dimensions
    const radius = (size - strokeWidth) / 2
    const circumference = radius * 2 * Math.PI
    const normalizedValue = Math.min(Math.max(value, 0), 100)
    const strokeDashoffset = circumference - (animatedValue / 100) * circumference

    // Get colors based on value
    const colors = getColorByValue(normalizedValue)

    // Animate on mount
    React.useEffect(() => {
      // Start animation after a brief delay for smoother mount
      const timer = setTimeout(() => {
        setAnimatedValue(normalizedValue)
      }, 100)

      return () => clearTimeout(timer)
    }, [normalizedValue])

    return (
      <div
        ref={ref}
        className={cn("flex flex-col items-center gap-2", className)}
      >
        <div className="relative" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            className="transform -rotate-90"
          >
            {/* Background circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              className="stroke-muted"
              strokeWidth={strokeWidth}
            />
            {/* Progress circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              className={cn(
                "transition-all duration-1000 ease-out",
                color ? "" : colors.stroke
              )}
              style={color ? { stroke: color } : undefined}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          {/* Center content */}
          {showValue && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span
                className={cn(
                  "font-bold transition-colors duration-300",
                  color ? "" : colors.text
                )}
                style={{
                  fontSize: size * 0.2,
                  color: color || undefined,
                }}
              >
                {Math.round(animatedValue)}%
              </span>
            </div>
          )}
        </div>
        {/* Label below the ring */}
        {label && (
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {label}
          </span>
        )}
      </div>
    )
  }
)

ProgressRing.displayName = "ProgressRing"

export { ProgressRing }
export type { ProgressRingProps }
