"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, LogIn, UserRoundPlus } from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { Button } from "@/components/shared/Button";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { ApiError } from "@/lib/api";

type AuthMode = "login" | "register";

const copy = {
  login: {
    title: "Welcome back",
    description: "Log in to see your feed and profile.",
    submit: "Log in",
    alternate: "Need an account?",
    alternateLabel: "Register",
    alternateHref: "/register",
  },
  register: {
    title: "Create your account",
    description: "Join Scrollify and start sharing.",
    submit: "Create account",
    alternate: "Already have an account?",
    alternateLabel: "Log in",
    alternateHref: "/login",
  },
} as const;

const fieldClasses =
  "h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20";
const labelClasses = "text-sm font-medium text-ink";

function messageFrom(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Something went wrong. Please try again.";
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const { login, register, isMock } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const text = copy[mode];
  const passwordsMismatch = mode === "register" && confirmPassword.length > 0 && password !== confirmPassword;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      if (mode === "login") {
        await login(identifier, password);
      } else {
        if (password !== confirmPassword) {
          setError("Your passwords do not match. Please check and try again.");
          return;
        }
        await register({ name, username, email, password });
      }
      router.push("/profile");
    } catch (submitError) {
      setError(messageFrom(submitError));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col">
      <header className="mb-6 flex justify-center sm:mb-7">
        <BrandLogo className="gap-3 [&>span]:text-2xl" />
      </header>

      <section className="rounded-card border border-line bg-card p-6 shadow-card sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          {text.title}
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-muted">{text.description}</p>

      {isMock ? (
        <p className="mt-4 rounded-xl bg-soft-teal px-3 py-2 text-xs text-primary">
          Local demo mode: any credentials will sign you in with the demo user.
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "login" ? (
          <div className="space-y-1.5">
            <label htmlFor="auth-identifier" className={labelClasses}>
              Username or email
            </label>
            <input
              id="auth-identifier"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              autoComplete="username"
              required
              placeholder="Enter your username or email"
              className={fieldClasses}
            />
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className={labelClasses}>
                Name
              </label>
              <input
                id="auth-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                minLength={2}
                maxLength={50}
                required
                placeholder="Enter your name"
                className={fieldClasses}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="auth-username" className={labelClasses}>
                Username
              </label>
              <input
                id="auth-username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                pattern="[a-z0-9._]+"
                minLength={3}
                maxLength={30}
                required
                placeholder="Choose a username"
                className={fieldClasses}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className={labelClasses}>
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                maxLength={120}
                required
                placeholder="Enter your email address"
                className={fieldClasses}
              />
            </div>
          </>
        )}

        <div className="space-y-2">
          <label htmlFor="auth-password" className={labelClasses}>
            Password
          </label>
          <div className="relative">
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={mode === "login" ? 1 : 8}
              maxLength={72}
              required
              placeholder={mode === "login" ? "Enter your password" : "Create a password"}
              className={`${fieldClasses} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-lg text-muted transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {showPassword ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mode === "register" ? (
          <div className="space-y-2">
            <label htmlFor="auth-confirm-password" className={labelClasses}>Confirm password</label>
            <div className="relative">
              <input
                id="auth-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                maxLength={72}
                required
                placeholder="Re-enter your password"
                aria-invalid={passwordsMismatch}
                aria-describedby={passwordsMismatch ? "auth-password-match" : undefined}
                className={`${fieldClasses} pr-12 ${passwordsMismatch ? "border-like focus:border-like focus:ring-like/20" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                aria-pressed={showConfirmPassword}
                className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-lg text-muted transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                {showConfirmPassword ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
              </button>
            </div>
            {passwordsMismatch ? <p id="auth-password-match" className="text-xs text-like">Passwords don&apos;t match yet.</p> : null}
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="text-sm text-like">
            {error}
          </p>
        ) : null}

        <Button type="submit" size="md" className="h-11 w-full text-sm font-bold shadow-sm" disabled={pending}>
          {pending ? "Please wait..." : <>{mode === "login" ? <LogIn className="size-4" aria-hidden="true" /> : <UserRoundPlus className="size-4" aria-hidden="true" />}<span>{text.submit}</span></>}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        {text.alternate}{" "}
        <Link
          href={text.alternateHref}
          className="font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          {text.alternateLabel}
        </Link>
      </p>

      </section>

      <footer className="mt-6 flex flex-col items-center gap-4 text-sm text-muted sm:mt-7">
        <Link href="/" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to homepage
        </Link>
        <p className="text-center text-xs">© 2026 Scrollify. All rights reserved.</p>
      </footer>
    </div>
  );
}
