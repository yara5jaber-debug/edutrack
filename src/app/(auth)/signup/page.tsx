import type { Metadata } from "next";
import { redirect } from "next/navigation";

import SignupForm from "@/components/auth/signup-form";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Create account",
};

export default async function SignupPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div>
      <p className="text-sm font-semibold text-primary">
        Start your learning journey
      </p>

      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
        Create your account
      </h1>

      <p className="mt-3 text-sm leading-7 text-muted">
        Join EduTrack to organise your courses and follow your
        progress.
      </p>

      <SignupForm />
    </div>
  );
}