"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useSession } from "@/components/auth/SessionProvider";
import { Button } from "@/components/shared/Button";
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
  "h-11 w-full rounded-xl border border-line bg-app px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20";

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
  const text = copy[mode];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      if (mode === "login") {
        await login(identifier, password);
      } else {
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
    <div className="mx-auto w-full max-w-md rounded-card border border-line bg-card p-6 shadow-card">
      <h1 className="text-xl font-semibold tracking-tight text-ink">
        {text.title}
      </h1>
      <p className="mt-1 text-sm text-muted">{text.description}</p>

      {isMock ? (
        <p className="mt-4 rounded-xl bg-soft-teal px-3 py-2 text-xs text-primary">
          Local demo mode: any credentials will sign you in with the demo user.
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === "login" ? (
          <div className="space-y-1.5">
            <label htmlFor="auth-identifier" className="text-sm font-medium text-ink">
              Username or email
            </label>
            <input
              id="auth-identifier"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              autoComplete="username"
              required
              className={fieldClasses}
            />
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="text-sm font-medium text-ink">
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
                className={fieldClasses}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="auth-username" className="text-sm font-medium text-ink">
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
                className={fieldClasses}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="text-sm font-medium text-ink">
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
                className={fieldClasses}
              />
            </div>
          </>
        )}

        <div className="space-y-1.5">
          <label htmlFor="auth-password" className="text-sm font-medium text-ink">
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "login" ? 1 : 8}
            maxLength={72}
            required
            className={fieldClasses}
          />
        </div>

        {error ? (
          <p role="alert" className="text-sm text-like">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Please wait..." : text.submit}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        {text.alternate}{" "}
        <Link
          href={text.alternateHref}
          className="font-medium text-primary transition-colors hover:text-primary-hover hover:underline"
        >
          {text.alternateLabel}
        </Link>
      </p>
    </div>
  );
}
