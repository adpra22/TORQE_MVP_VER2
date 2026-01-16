import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FormSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Reusable form section wrapper for grouping related form fields.
 *
 * @example
 * <FormSection
 *   title="Basic Information"
 *   description="Enter the primary details for this item."
 * >
 *   <div className="grid grid-cols-2 gap-4">
 *     <Input label="Name" />
 *     <Input label="Email" />
 *   </div>
 * </FormSection>
 */
export function FormSection({
  title,
  description,
  children,
  className,
}: FormSectionProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div>
        <h3 className="font-medium">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

/**
 * A setting row component that displays a label with a value and optional control.
 * Commonly used inside SettingsCard for toggle settings.
 *
 * @example
 * <SettingRow
 *   label="Enable feature"
 *   description="Turn on the new feature"
 * >
 *   <Switch checked={enabled} onCheckedChange={setEnabled} />
 * </SettingRow>
 */
interface SettingRowProps {
  label: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function SettingRow({
  label,
  description,
  children,
  className,
}: SettingRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between p-3 bg-muted/50 rounded-lg",
        className
      )}
    >
      <div>
        <div className="font-medium text-sm">{label}</div>
        {description && (
          <div className="text-xs text-muted-foreground">{description}</div>
        )}
      </div>
      {children}
    </div>
  );
}

export default FormSection;
