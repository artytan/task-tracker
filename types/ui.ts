// types/ui.ts

export type AppRole = "ADMIN" | "SUPERVISOR" | "ATTACHE";

export type NavItem = {
  href: string;
  label: string;
  icon: React.ElementType;
  /** Highlight only on this exact path (for each role's dashboard root). */
  exact?: boolean;
};

export type NavGroup = {
  label?: string;
  items: NavItem[];
};

export type NavMap = Record<AppRole, NavGroup[]>;

export type DashboardUser = {
  name?: string | null;
  email?: string | null;
  role: AppRole;
};

export type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
};

export type LoadingStateProps = {
  label?: string;
};

export type EmptyStateProps = {
  title?: string;
  description?: string;
  action?: React.ReactNode;
};

export type ErrorStateProps = {
  message?: string;
  onRetry?: () => void;
};

export type TableSkeletonProps = {
  rows?: number;
  cols?: number;
};

export type LoaderButtonProps = React.ComponentProps<
  typeof import("@/components/ui/button").Button
> & {
  isLoading?: boolean;
  loadingText?: string;
  loaderSize?: number;
};

export type RoleLayoutProps = {
  children: React.ReactNode;
};
