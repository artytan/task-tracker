import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  Users,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: ShieldCheck,
    title: "Secure Access",
    description:
      "Role-based access ensures that HR, Supervisors, and Attachés only see what they need to.",
  },
  {
    icon: ClipboardList,
    title: "Clear Task Assignment",
    description:
      "Supervisors can create, assign, and track tasks with clear priorities and deadlines.",
  },
  {
    icon: Users,
    title: "Progress Monitoring",
    description:
      "Attachés submit progress updates and completed work directly for supervisor review.",
  },
];

const highlights = ["Role-based dashboards", "Deadline tracking", "Supervisor review"];

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground shadow-md shadow-primary/30">
              ML
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">Ministry of Lands</span>
              <span className="text-xs text-muted-foreground">
                Attachment Programme
              </span>
            </div>
          </div>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "secondary" }),
              "hidden h-10 rounded-full border-transparent px-5 sm:inline-flex",
            )}
          >
            Staff Login
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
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

          <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 lg:py-32">
            <Badge variant="secondary" className="mb-6 gap-1.5 px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              Official Government System
            </Badge>

            <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Attachment Programme{" "}
              <span className="bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Task Assignment &amp; Monitoring
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              A centralized platform for the Ministry of Lands to coordinate
              daily work, assign tasks, and monitor the progress of industrial
              attachment students across all departments.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 w-full px-8 text-base shadow-lg shadow-primary/25 sm:w-auto",
                )}
              >
                Access Portal
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {highlights.map((h) => (
                <li key={h} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Features */}
        <section className="border-t bg-muted/30 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight">
                Everything your attachment programme needs
              </h2>
              <p className="mt-3 text-muted-foreground">
                One place for HR, supervisors and attachés to stay aligned.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="group rounded-2xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Ministry of Lands and Physical
            Planning. All rights reserved.
          </p>
          <div className="flex gap-4">
            <Link
              href="/login"
              className="text-xs font-medium hover:text-primary sm:hidden"
            >
              Login
            </Link>
            <span className="text-xs text-muted-foreground">
              Terms of Service
            </span>
            <span className="text-xs text-muted-foreground">
              Privacy Policy
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
