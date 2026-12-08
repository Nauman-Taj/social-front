import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Register",
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-app px-4 py-10">
      <AuthForm mode="register" />
    </main>
  );
}
