// app/(core)/layout.tsx
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { RoleLayoutProps } from "@/types/ui";

export default async function CoreLayout({ children }: RoleLayoutProps) {
  const session = await auth();

  if (session?.user) {
    if (session.user.role === "ADMIN") redirect("/admin");
    if (session.user.role === "SUPERVISOR") redirect("/supervisor");
    redirect("/attache");
  }

  return <main className="min-h-screen bg-background">{children}</main>;
}
