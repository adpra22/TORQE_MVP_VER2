import { Link } from "wouter";
import { cn } from "@/lib/utils";

interface AdminCardProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  to: string;
  iconColor?: string;
  bgColor?: string;
  className?: string;
}

/**
 * Navigation card for admin dashboard.
 * Used to create a grid of admin sections.
 *
 * @example
 * <AdminCard
 *   icon={FileText}
 *   title="DQ Measures"
 *   description="Manage CMS data quality measures and validation rules."
 *   to="/admin/measures"
 *   iconColor="text-orange-600"
 *   bgColor="bg-orange-50"
 * />
 */
export function AdminCard({
  icon: Icon,
  title,
  description,
  to,
  iconColor = "text-orange-600",
  bgColor = "bg-orange-50",
  className,
}: AdminCardProps) {
  return (
    <Link to={to} className="block h-full">
      <div
        className={cn(
          "h-full p-5 flex flex-col justify-start rounded-lg bg-card border border-border shadow-sm",
          "hover:shadow-md hover:border-orange-200 transition-all duration-200 cursor-pointer group",
          className
        )}
      >
        <div
          className={cn(
            "mb-4 w-10 h-10 rounded-lg flex items-center justify-center",
            "group-hover:scale-105 transition-transform",
            bgColor
          )}
        >
          <Icon className={cn("w-5 h-5", iconColor)} />
        </div>
        <h3 className="font-semibold text-foreground mb-1 group-hover:text-orange-600 transition-colors">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground mt-auto">{description}</p>
      </div>
    </Link>
  );
}

export default AdminCard;
