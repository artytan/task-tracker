"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NAV, ROLE_LABEL } from "./nav-config";
import type { AppRole, DashboardUser } from "@/types/ui";

function initials(name?: string | null) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Logo({ role }: { role: AppRole }) {
  return (
    <Link href={`/${role.toLowerCase()}`} className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-sm shadow-primary/20">
        ML
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight">Lands Tracker</span>
        <span className="block text-[11px] text-muted-foreground">Attachment Programme</span>
      </span>
    </Link>
  );
}

/** The navigation itself; rendered in the fixed desktop sidebar and the mobile drawer. */
export function SidebarContent({
  role,
  user,
  onNavigate,
}: {
  role: AppRole;
  user: DashboardUser;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Logo role={role} />
      </div>

      <nav aria-label="Main" className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
        {NAV[role].map((group, i) => (
          <div key={i} className="space-y-1">
            {group.label && (
              <p className="px-3 pb-1 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                {group.label}
              </p>
            )}
            {group.items.map(({ href, label, icon: Icon, exact }) => {
              const active = isActive(href, exact);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors pointer-coarse:h-11",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t p-3">
        <div className="flex items-center gap-1">
          <Link
            href="/settings/profile"
            onClick={onNavigate}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 transition-colors hover:bg-accent",
              pathname.startsWith("/settings") && "bg-primary/10",
            )}
          >
            <Avatar className="h-9 w-9">
              <AvatarFallback>{initials(user.name)}</AvatarFallback>
            </Avatar>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-medium">{user.name ?? user.email}</span>
              <Badge variant="secondary" className="mt-1 h-4 px-1.5 text-[10px]">
                {ROLE_LABEL[role]}
              </Badge>
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Sign out"
            title="Sign out"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
