import * as React from "react"
import { AreaChart, Area, ResponsiveContainer } from "recharts"

import { cn } from "@/lib/utils"

export interface SparklineProps {
  data: number[]
  color?: string
  className?: string
  width?: number
  height?: number
  showGradient?: boolean
}

const Sparkline = React.forwardRef<
  HTMLDivElement,
  SparklineProps
>(({ data, color = "#f97316", className, width = 80, height = 24, showGradient = true }, ref) => {
  // Transform array of numbers into recharts-compatible data
  const chartData = React.useMemo(() =>
    data.map((value, index) => ({ index, value })),
    [data]
  )

  // Generate unique gradient ID
  const gradientId = React.useId()

  if (data.length === 0) {
    return null
  }

  return (
    <div
      ref={ref}
      className={cn("inline-block", className)}
      style={{ width, height }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
        >
          {showGradient && (
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
          )}
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            fill={showGradient ? `url(#${gradientId})` : "none"}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
})
Sparkline.displayName = "Sparkline"

export { Sparkline }
