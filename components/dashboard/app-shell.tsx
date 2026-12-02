"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Logo, SidebarContent } from "./sidebar";
import type { AppRole, DashboardUser } from "@/types/ui";

export function AppShell({
  role,
  user,
  children,
}: {
  role: AppRole;
  user: DashboardUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;

  return (
    <div className="min-h-dvh bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r bg-card lg:block">
        <SidebarContent role={role} user={user} />
      </aside>

      <div className="lg:pl-64">
        {/* Mobile / tablet top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation"
            onClick={() => setOpenedAt(pathname)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <Logo role={role} />
          <Link href="/settings/profile" aria-label="Profile" className="ml-auto">
            <Avatar className="h-8 w-8">
              <AvatarFallback>
                {(user.name ?? user.email ?? "U")
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>
        </header>

        <main className="mx-auto w-full max-w-350 min-w-0 overflow-x-clip px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <Sheet open={open} onOpenChange={(o) => setOpenedAt(o ? pathname : null)}>
        <SheetContent>
          <SheetTitle>Navigation</SheetTitle>
          <SidebarContent role={role} user={user} onNavigate={() => setOpenedAt(null)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
