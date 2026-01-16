import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AdminStatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  valueClassName?: string;
  className?: string;
  onClick?: () => void;
  isActive?: boolean;
  activeRingColor?: string;
}

/**
 * Reusable stat card component for admin pages.
 * Displays a statistic with optional icon, click handler, and active state.
 *
 * @example
 * <AdminStatCard
 *   label="Total Measures"
 *   value={1234}
 *   icon={<FileText className="h-8 w-8 text-muted-foreground/30" />}
 *   onClick={() => handleFilter()}
 *   isActive={activeFilter === "all"}
 * />
 */
export function AdminStatCard({
  label,
  value,
  icon,
  valueClassName,
  className,
  onClick,
  isActive,
  activeRingColor = "ring-primary",
}: AdminStatCardProps) {
  const isClickable = !!onClick;

  return (
    <Card
      className={cn(
        isClickable && "cursor-pointer transition-all hover:shadow-md",
        isActive && `ring-2 ${activeRingColor}`,
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className={cn("text-2xl font-bold", valueClassName)}>
              {typeof value === "number" ? value.toLocaleString() : value}
            </div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </div>
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

export default AdminStatCard;
