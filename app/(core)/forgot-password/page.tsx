"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Clipboard,
  ClipboardCheck,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  Timer,
} from "lucide-react";

import {
  RequestPasswordResetSchema,
  ResetPasswordSchema,
  VerifyResetTokenSchema,
  type RequestPasswordResetInput,
  type ResetPasswordInput,
  type VerifyResetTokenInput,
} from "@/schemas/auth.schema";
import {
  useRequestPasswordReset,
  useResetPassword,
  useVerifyResetToken,
} from "@/client/mutations/auth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoaderButton } from "@/components/ui/loader-button";

type Stage = "request" | "reveal" | "reset";

const REVEAL_SECONDS = 2 * 60;

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("request");
  const [devToken, setDevToken] = useState<string | null>(null);
  const [emailNotFound, setEmailNotFound] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(REVEAL_SECONDS);
  const [copied, setCopied] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const requestMut = useRequestPasswordReset();
  const verifyMut = useVerifyResetToken();
  const resetMut = useResetPassword();

  const requestForm = useForm<RequestPasswordResetInput>({
    resolver: zodResolver(RequestPasswordResetSchema),
  });

  const verifyForm = useForm<VerifyResetTokenInput>({
    resolver: zodResolver(VerifyResetTokenSchema),
    defaultValues: { token: "" },
  });

  const resetForm = useForm<ResetPasswordInput>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: { token: "" },
  });

  useEffect(() => {
    if (stage !== "reveal" || !devToken || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [stage, devToken, secondsLeft]);

  useEffect(() => {
    if (stage === "reveal" && secondsLeft === 0 && devToken) {
      setDevToken(null);
      verifyForm.setValue("token", "");
    }
  }, [secondsLeft, stage, devToken, verifyForm]);

  function onRequest(values: RequestPasswordResetInput) {
    setEmailNotFound(false);
    requestMut.mutate(values, {
      onSuccess: (data) => {
        if (data.found === false) {
          setEmailNotFound(true);
          return;
        }
        if (data.devToken) {
          setDevToken(data.devToken);
          setSecondsLeft(REVEAL_SECONDS);
          verifyForm.setValue("token", data.devToken);
          resetForm.setValue("token", data.devToken);
        } else {
          setDevToken(null);
        }
        setStage("reveal");
      },
    });
  }

  function onVerify(values: VerifyResetTokenInput) {
    verifyMut.mutate(values, {
      onSuccess: (data) => {
        if (!data.valid) {
          verifyForm.setError("token", {
            message: "Token is invalid or expired",
          });
          return;
        }
        resetForm.setValue("token", values.token);
        setStage("reset");
      },
    });
  }

  function onReset(values: ResetPasswordInput) {
    resetMut.mutate(values, {
      onSuccess: () => {
        router.push("/login");
        router.refresh();
      },
    });
  }

  async function copyToken() {
    if (!devToken) return;
    await navigator.clipboard.writeText(devToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const heading = {
    request: {
      title: "Forgot your password?",
      text: "Enter your work email and we'll generate a reset token.",
    },
    reveal: {
      title: "Verify your token",
      text: "Copy your reset token and paste it below to continue.",
    },
    reset: {
      title: "Set a new password",
      text: "Choose a strong password you haven't used before.",
    },
  }[stage];
  const stepIndex = { request: 1, reveal: 2, reset: 3 }[stage];

  const fieldIcon =
    "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground";
  const submitCls = "h-12 w-full rounded-xl text-base";

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Image panel */}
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
            <p className="text-sm text-white/75">Attachment Programme</p>
          </div>
        </div>

        <div className="relative z-10 space-y-4">
          <h1 className="text-4xl font-bold leading-[1.15] tracking-tight xl:text-5xl">
            Recover access to your account
          </h1>
          <p className="max-w-md text-base leading-relaxed text-white/80">
            Generate a one-time reset token, verify it and set a new password
            in just a few steps.
          </p>
        </div>

        <p className="relative z-10 text-xs text-white/70">
          &copy; {new Date().getFullYear()} Ministry of Lands and Physical
          Planning.
        </p>
      </div>

      {/* Form panel */}
      <div className="relative flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <Link
          href="/login"
          className="absolute left-6 top-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>

        <div className="w-full max-w-100">
          <div className="mb-8 space-y-2">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <KeyRound className="h-5 w-5" />
            </div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Step {stepIndex} of 3
            </p>
            <h2 className="text-3xl font-bold tracking-tight">
              {heading.title}
            </h2>
            <p className="text-sm text-muted-foreground">{heading.text}</p>
            <div className="flex gap-1.5 pt-2">
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    n <= stepIndex ? "bg-primary" : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* STAGE 1 */}
          {stage === "request" && (
            <form
              onSubmit={requestForm.handleSubmit(onRequest)}
              className="space-y-5"
            >
              {emailNotFound && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>No account found for that email address.</p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <div className="relative">
                  <Mail className={fieldIcon} />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@lands.go.ke"
                    className="h-12 pl-10"
                    {...requestForm.register("email")}
                    disabled={requestMut.isPending}
                  />
                </div>
                {requestForm.formState.errors.email && (
                  <p className="text-xs text-destructive">
                    {requestForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <LoaderButton
                type="submit"
                className={submitCls}
                isLoading={requestMut.isPending}
                loadingText="Checking..."
              >
                Generate reset token
              </LoaderButton>
            </form>
          )}

          {/* STAGE 2 */}
          {stage === "reveal" && (
            <div className="space-y-5">
              {devToken && secondsLeft > 0 && (
                <div className="overflow-hidden rounded-2xl border border-primary/25 bg-primary/5">
                  <div className="flex items-center justify-between border-b border-primary/15 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                      <Timer className="h-4 w-4" />
                      Reset token
                    </div>
                    <span className="rounded-md bg-primary/10 px-2 py-1 font-mono text-xs text-primary">
                      {formatTime(secondsLeft)}
                    </span>
                  </div>
                  <div className="space-y-3 p-4">
                    <p className="break-all rounded-lg bg-background p-3 font-mono text-xs leading-relaxed">
                      {devToken}
                    </p>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-muted-foreground">
                        Hidden in {formatTime(secondsLeft)}. Copy it now.
                      </p>
                      <button
                        type="button"
                        onClick={copyToken}
                        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                      >
                        {copied ? (
                          <>
                            <ClipboardCheck className="h-4 w-4" /> Copied
                          </>
                        ) : (
                          <>
                            <Clipboard className="h-4 w-4" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {secondsLeft === 0 && (
                <div className="space-y-3 rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-sm">
                  <div className="flex items-center gap-2 font-medium text-destructive">
                    <ShieldAlert className="h-4 w-4" />
                    Token hidden
                  </div>
                  <p className="text-muted-foreground">
                    The token was hidden for security. If you copied it, paste
                    it below. Otherwise, request a new one.
                  </p>
                  <LoaderButton
                    type="button"
                    variant="outline"
                    className="w-full rounded-xl"
                    onClick={() => {
                      setStage("request");
                      setDevToken(null);
                      setSecondsLeft(REVEAL_SECONDS);
                    }}
                  >
                    Request a new token
                  </LoaderButton>
                </div>
              )}

              <form
                onSubmit={verifyForm.handleSubmit(onVerify)}
                className="space-y-5"
              >
                <div className="space-y-2">
                  <Label htmlFor="token">Reset token</Label>
                  <div className="relative">
                    <KeyRound className={fieldIcon} />
                    <Input
                      id="token"
                      placeholder="Paste reset token"
                      className="h-12 pl-10 font-mono text-sm"
                      {...verifyForm.register("token")}
                      disabled={verifyMut.isPending}
                    />
                  </div>
                  {verifyForm.formState.errors.token && (
                    <p className="text-xs text-destructive">
                      {verifyForm.formState.errors.token.message}
                    </p>
                  )}
                </div>
                <LoaderButton
                  type="submit"
                  className={submitCls}
                  isLoading={verifyMut.isPending}
                  loadingText="Verifying..."
                >
                  Verify token
                </LoaderButton>
              </form>
            </div>
          )}

          {/* STAGE 3 */}
          {stage === "reset" && (
            <form
              onSubmit={resetForm.handleSubmit(onReset)}
              className="space-y-5"
            >
              <div className="space-y-2">
                <Label htmlFor="password">New password</Label>
                <div className="relative">
                  <Lock className={fieldIcon} />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className="h-12 pl-10 pr-10"
                    {...resetForm.register("password")}
                    disabled={resetMut.isPending}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {resetForm.formState.errors.password && (
                  <p className="text-xs text-destructive">
                    {resetForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <div className="relative">
                  <Lock className={fieldIcon} />
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className="h-12 pl-10"
                    {...resetForm.register("confirmPassword")}
                    disabled={resetMut.isPending}
                  />
                </div>
                {resetForm.formState.errors.confirmPassword && (
                  <p className="text-xs text-destructive">
                    {resetForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <LoaderButton
                type="submit"
                className={submitCls}
                isLoading={resetMut.isPending}
                loadingText="Updating..."
              >
                Update password
              </LoaderButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
