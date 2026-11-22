import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { RoleLayoutProps } from "@/types/ui";

export default async function AttacheLayout({ children }: RoleLayoutProps) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ATTACHE") redirect("/");
  return <>{children}</>;
}
