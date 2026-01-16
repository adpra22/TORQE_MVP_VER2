import { ReactNode } from "react";
import { Link } from "wouter";
import { ChevronLeft } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
}

/**
 * Reusable header component for admin pages with breadcrumb navigation.
 *
 * @example
 * <AdminPageHeader
 *   title="Users & Roles"
 *   description="Manage user accounts and role assignments."
 *   breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Users & Roles" }]}
 *   actions={<Button>Add User</Button>}
 * />
 */
export function AdminPageHeader({
  title,
  description,
  actions,
}: AdminPageHeaderProps) {
  // Breadcrumbs removed - Layout component handles breadcrumbs via useLocation
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export default AdminPageHeader;
