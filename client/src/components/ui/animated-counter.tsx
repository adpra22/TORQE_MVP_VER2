import * as React from "react"
import CountUp from "react-countup"

import { cn } from "@/lib/utils"

export interface AnimatedCounterProps {
  end: number
  decimals?: number
  suffix?: string
  prefix?: string
  duration?: number
  className?: string
}

const AnimatedCounter = React.forwardRef<
  HTMLSpanElement,
  AnimatedCounterProps
>(({ end, decimals = 0, suffix = "", prefix = "", duration = 2, className }, ref) => {
  const [key, setKey] = React.useState(0)
  const prevEndRef = React.useRef(end)

  // Re-animate when the value changes
  React.useEffect(() => {
    if (prevEndRef.current !== end) {
      setKey(prev => prev + 1)
      prevEndRef.current = end
    }
  }, [end])

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      <CountUp
        key={key}
        end={end}
        decimals={decimals}
        suffix={suffix}
        prefix={prefix}
        duration={duration}
        preserveValue
        useEasing
      />
    </span>
  )
})
AnimatedCounter.displayName = "AnimatedCounter"

export { AnimatedCounter }
