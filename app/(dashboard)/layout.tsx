import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Navbar } from "@/components/dashboard/navbar";
import type { RoleLayoutProps } from "@/types/ui";

export default async function DashboardLayout({ children }: RoleLayoutProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar
        role={session.user.role}
        user={{
          name: session.user.name,
          email: session.user.email,
          role: session.user.role,
        }}
      />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
