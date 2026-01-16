import * as React from "react"
import { cn } from "@/lib/utils"
import { Check, Minus } from "lucide-react"

export interface CheckboxProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  onCheckedChange?: (checked: boolean) => void
  indeterminate?: boolean
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, onCheckedChange, checked, indeterminate, onChange, ...props }, ref) => {
    const internalRef = React.useRef<HTMLInputElement>(null)
    const resolvedRef = (ref as React.RefObject<HTMLInputElement>) || internalRef

    // Set indeterminate property on the input element
    React.useEffect(() => {
      if (resolvedRef.current) {
        resolvedRef.current.indeterminate = indeterminate || false
      }
    }, [indeterminate, resolvedRef])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(e)
      onCheckedChange?.(e.target.checked)
    }

    const isChecked = checked || indeterminate

    return (
      <div className="relative inline-flex items-center">
        <input
          type="checkbox"
          ref={resolvedRef}
          checked={checked}
          onChange={handleChange}
          className="sr-only peer"
          {...props}
        />
        <div
          className={cn(
            "h-4 w-4 shrink-0 rounded-sm border border-primary shadow peer-focus-visible:outline-none peer-focus-visible:ring-1 peer-focus-visible:ring-ring peer-disabled:cursor-not-allowed peer-disabled:opacity-50 flex items-center justify-center cursor-pointer transition-colors",
            isChecked && "bg-primary text-primary-foreground",
            className
          )}
          onClick={() => {
            if (resolvedRef.current) {
              resolvedRef.current.click()
            }
          }}
        >
          {indeterminate ? (
            <Minus className="h-3 w-3 text-white" />
          ) : checked ? (
            <Check className="h-3 w-3 text-white" />
          ) : null}
        </div>
      </div>
    )
  }
)
Checkbox.displayName = "Checkbox"

export { Checkbox }
