import Link from "next/link";
import { ArrowLeft, Compass, LayoutDashboard } from "lucide-react";
import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/types/ui";

const HOME: Record<AppRole, string> = {
  ADMIN: "/admin",
  SUPERVISOR: "/supervisor",
  ATTACHE: "/attache",
};

export default async function NotFound() {
  // A 404 must still render if the session check fails (e.g. database down).
  const session = await auth().catch(() => null);
  const dashboard = session?.user ? HOME[session.user.role] : null;

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-primary/10 via-background to-background" />
      <div
        className="absolute inset-0 -z-10 opacity-[0.35] mask-[radial-gradient(ellipse_at_top,black,transparent_70%)]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, color-mix(in oklch, var(--primary) 30%, transparent) 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="absolute left-1/2 top-0 -z-10 h-72 w-160 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />

      <header className="border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground shadow-md shadow-primary/30">
              ML
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">Ministry of Lands</span>
              <span className="text-xs text-muted-foreground">
                Attachment Programme
              </span>
            </div>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="mx-auto max-w-xl text-center">
          <Badge variant="secondary" className="mb-6 gap-1.5 px-3 py-1">
            <Compass className="h-3.5 w-3.5" />
            Error 404
          </Badge>

          <p className="bg-linear-to-r from-primary to-primary/60 bg-clip-text text-8xl font-extrabold tracking-tight text-transparent sm:text-9xl">
            404
          </p>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Page not found
          </h1>
          <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted-foreground">
            The page you are looking for doesn&apos;t exist, has been moved, or
            you may not have access to it.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {dashboard ? (
              <Link
                href={dashboard}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 w-full px-8 text-base shadow-lg shadow-primary/25 sm:w-auto",
                )}
              >
                <LayoutDashboard className="size-4" />
                Back to dashboard
              </Link>
            ) : (
              <Link
                href="/"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 w-full px-8 text-base shadow-lg shadow-primary/25 sm:w-auto",
                )}
              >
                <ArrowLeft className="size-4" />
                Back to home
              </Link>
            )}
            {!dashboard && (
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "lg" }),
                  "h-12 w-full px-8 text-base sm:w-auto",
                )}
              >
                Staff Login
              </Link>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t bg-card py-6">
        <p className="text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Ministry of Lands and Physical
          Planning. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
