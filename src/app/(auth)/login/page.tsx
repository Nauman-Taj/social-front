import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-app px-4 py-10">
      <AuthForm mode="login" />
    </main>
  );
}
