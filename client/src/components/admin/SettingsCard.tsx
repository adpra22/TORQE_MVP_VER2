import { ReactNode } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SettingsCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
  icon?: ReactNode;
  headerRight?: ReactNode;
  className?: string;
  contentClassName?: string;
}

/**
 * Reusable settings card component for admin configuration sections.
 *
 * @example
 * <SettingsCard
 *   title="Email Notifications"
 *   description="Configure email alert settings"
 *   icon={<Mail className="h-5 w-5" />}
 *   headerRight={<Switch checked={enabled} />}
 *   actions={<Button>Save Changes</Button>}
 * >
 *   <div className="space-y-4">
 *     <Input label="Recipients" />
 *   </div>
 * </SettingsCard>
 */
export function SettingsCard({
  title,
  description,
  children,
  actions,
  icon,
  headerRight,
  className,
  contentClassName,
}: SettingsCardProps) {
  return (
    <Card className={cn(className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {icon}
            <div>
              <CardTitle className="text-lg">{title}</CardTitle>
              {description && (
                <CardDescription>{description}</CardDescription>
              )}
            </div>
          </div>
          {headerRight}
        </div>
      </CardHeader>
      <CardContent className={cn("space-y-4", contentClassName)}>
        {children}
      </CardContent>
      {actions && (
        <CardFooter className="border-t flex justify-end gap-2">
          {actions}
        </CardFooter>
      )}
    </Card>
  );
}

export default SettingsCard;
