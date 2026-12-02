import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/dashboard/app-shell";
import type { RoleLayoutProps } from "@/types/ui";

export default async function DashboardLayout({ children }: RoleLayoutProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <AppShell
      role={session.user.role}
      user={{
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      }}
    >
      {children}
    </AppShell>
  );
}
