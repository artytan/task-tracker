"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ClipboardCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";

import { LoginSchema, type LoginInput } from "@/schemas/auth.schema";
import { LoaderButton } from "@/components/ui/loader-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const features = [
  { icon: ShieldCheck, text: "Secure, role-based access" },
  { icon: ClipboardCheck, text: "Clear task assignment & tracking" },
  { icon: Users, text: "Real-time progress updates" },
];

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<LoginInput>({ resolver: zodResolver(LoginSchema) });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: LoginInput) {
    setError(null);
    const res = await signIn("credentials", { ...values, redirect: false });
    if (res?.error) {
      setError("Invalid email or password. Please try again.");
      return;
    }
    queryClient.clear();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Branding panel */}
      <div
        className="relative hidden w-[48%] flex-col justify-between overflow-hidden bg-cover bg-center p-12 text-white lg:flex"
        style={{ backgroundImage: "url(/login-bg.svg)" }}
      >
        <div className="absolute inset-0 bg-linear-to-b from-[#1f3f3c]/80 via-[#1f3f3c]/35 to-[#1f3f3c]/70" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-lg font-bold ring-1 ring-white/30 backdrop-blur">
            ML
          </div>
          <div className="leading-tight">
            <h2 className="text-lg font-semibold">Ministry of Lands</h2>
            <p className="text-sm text-white/75">
              Attachment Programme
            </p>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold leading-[1.15] tracking-tight xl:text-5xl">
              Task assignment &amp; progress monitoring
            </h1>
            <p className="max-w-md text-base leading-relaxed text-white/80">
              Coordinate daily work, assign tasks and follow the progress of
              attachment students across every department.
            </p>
          </div>

          <ul className="space-y-3">
            {features.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-3 rounded-xl bg-white/12 px-4 py-3 ring-1 ring-white/20 backdrop-blur-md"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-medium">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-white/70">
          &copy; {new Date().getFullYear()} Ministry of Lands and Physical
          Planning.
        </p>
      </div>

      {/* Form panel */}
      <div className="relative flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <Link
          href="/"
          className="absolute left-6 top-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="w-full max-w-100">
          {/* Mobile logo */}
          <div className="mb-8 flex flex-col items-center gap-2 lg:hidden">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-lg shadow-primary/30">
              ML
            </div>
            <h1 className="text-lg font-semibold">Ministry of Lands</h1>
            <p className="text-sm text-muted-foreground">
              Attachment Programme
            </p>
          </div>

          <div className="mb-8 space-y-2">
            <div className="mb-4 hidden h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary lg:flex">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight">Welcome back</h2>
            <p className="text-sm text-muted-foreground">
              Sign in with your staff account to access your dashboard.
            </p>
          </div>

          <form method="post" onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email address
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@lands.go.ke"
                  {...form.register("email")}
                  disabled={isSubmitting}
                  className="h-12 pl-10"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password
                </Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...form.register("password")}
                  disabled={isSubmitting}
                  className="h-12 pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            <LoaderButton
              type="submit"
              className="h-12 w-full rounded-xl text-base"
              isLoading={isSubmitting}
              loadingText="Authenticating..."
            >
              Sign in
            </LoaderButton>
          </form>

          <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
            Having trouble signing in? Contact the HR Department for
            assistance.
          </p>
        </div>
      </div>
    </div>
  );
}
