"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import {
  loginSchema,
  signupSchema,
  type SignupInput,
} from "@/lib/validators/auth";
import { Button } from "@/components/ui/button";
import { TurnstileCheck } from "@/components/auth/turnstile-check";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type Props = { mode: "login" | "signup" };

const googleEnabled =
  process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

export function AuthForm({ mode }: Props) {
  const isSignup = mode === "signup";
  const [googleLoading, setGoogleLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  async function onGoogle() {
    setGoogleLoading(true);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
    if (error) {
      setGoogleLoading(false);
      toast.error(error.message ?? "Couldn't sign in with Google.");
    }
  }

  // The form always carries the signup shape (name is unused in login mode);
  // the resolver swaps schema by mode, so we cast it to the wider type.
  const form = useForm<SignupInput>({
    resolver: zodResolver(
      isSignup ? signupSchema : loginSchema,
    ) as unknown as Resolver<SignupInput>,
    defaultValues: { name: "", email: "", password: "" },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  async function onSubmit(values: SignupInput) {
    if (isSignup && !turnstileToken) {
      toast.error("Please wait for the security check and try again.");
      return;
    }

    const { error } = isSignup
      ? await authClient.signUp.email({
          name: values.name,
          email: values.email,
          password: values.password,
          callbackURL: "/dashboard",
          fetchOptions: {
            headers: { "x-captcha-response": turnstileToken! },
          },
        })
      : await authClient.signIn.email({
          email: values.email,
          password: values.password,
        });

    if (error) {
      if (isSignup) setTurnstileReset((value) => value + 1);
      toast.error(error.message ?? "Something went wrong. Please try again.");
      return;
    }

    toast.success(isSignup ? "Welcome to Cookd." : "Welcome back.");
    // A document navigation clears any Activity-preserved state left by a
    // previous authenticated session before rendering private data.
    window.location.replace("/dashboard");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="ledger-label">
          {isSignup ? "Get started" : "Welcome back"}
        </p>
        <h1 className="font-display text-3xl font-medium tracking-tight">
          {isSignup ? "Create your account" : "Sign in to Cookd"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isSignup
            ? "Two minutes when something ships. A case when it counts."
            : "Sign in to pick up where you left off."}
        </p>
      </div>

      {googleEnabled && (
        <>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={onGoogle}
            disabled={googleLoading}
          >
            {googleLoading ? (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            ) : (
              <GoogleIcon />
            )}
            Continue with Google
          </Button>
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          {isSignup && (
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                autoComplete="name"
                placeholder="Jordan Rivera"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError errors={errors.name ? [errors.name] : undefined} />
            </Field>
          )}

          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            <FieldError errors={errors.email ? [errors.email] : undefined} />
          </Field>

          <Field data-invalid={!!errors.password}>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              {!isSignup && (
                <Link
                  href="/forgot-password"
                  className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            <Input
              id="password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              placeholder={isSignup ? "At least 8 characters" : "••••••••"}
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <FieldError
              errors={errors.password ? [errors.password] : undefined}
            />
            {isSignup && (
              <FieldDescription>
                Use 8 or more characters. You can change it later.
              </FieldDescription>
            )}
          </Field>

          {isSignup && (
            <TurnstileCheck
              onToken={setTurnstileToken}
              resetSignal={turnstileReset}
            />
          )}

          <Button
            type="submit"
            disabled={isSubmitting || (isSignup && !turnstileToken)}
            className="w-full"
          >
            {isSubmitting && (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            )}
            {isSignup ? "Create account" : "Sign in"}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {isSignup ? "Already have an account? " : "New to Cookd? "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}

/** Official Google "G" mark. Brand colors are required for the sign-in button. */
function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      data-icon="inline-start"
      className="size-4"
    >
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.57-5.17 3.57-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.95-2.91l-3.88-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.27v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.27a12 12 0 0 0 0 10.76l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.27 6.62l4 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}
