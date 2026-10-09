import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import LoginForm from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <section aria-labelledby="login-heading">
      <p className="mb-8 text-xl font-bold text-primary lg:hidden">
        EduTrack
      </p>

      <h1
        id="login-heading"
        className="text-3xl font-semibold tracking-tight text-foreground"
      >
        Welcome back
      </h1>

      <p className="mt-2 text-sm leading-6 text-muted">
        Sign in to continue your learning journey.
      </p>

      <LoginForm />

      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="rounded font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Create account
        </Link>
      </p>
    </section>
  );
}