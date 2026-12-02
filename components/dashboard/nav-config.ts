import {
  Building2,
  ClipboardList,
  LayoutDashboard,
  UserCog,
  Users,
} from "lucide-react";
import type { AppRole, NavMap } from "@/types/ui";

export const NAV: NavMap = {
  ADMIN: [
    {
      items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true }],
    },
    {
      label: "Manage",
      items: [
        { href: "/admin/supervisors", label: "Supervisors", icon: UserCog },
        { href: "/admin/attaches", label: "Attachés", icon: Users },
        { href: "/admin/tasks", label: "Tasks", icon: ClipboardList },
        { href: "/admin/departments", label: "Departments", icon: Building2 },
      ],
    },
  ],
  SUPERVISOR: [
    {
      items: [{ href: "/supervisor", label: "Dashboard", icon: LayoutDashboard, exact: true }],
    },
    {
      label: "Supervision",
      items: [
        { href: "/supervisor/attaches", label: "My Attachés", icon: Users },
        { href: "/supervisor/tasks", label: "Tasks", icon: ClipboardList },
      ],
    },
  ],
  ATTACHE: [
    {
      items: [
        { href: "/attache", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/attache/tasks", label: "My Tasks", icon: ClipboardList },
      ],
    },
  ],
};

export const ROLE_LABEL: Record<AppRole, string> = {
  ADMIN: "Administrator",
  SUPERVISOR: "Supervisor",
  ATTACHE: "Attaché",
};
