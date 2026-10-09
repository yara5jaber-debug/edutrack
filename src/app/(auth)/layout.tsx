import type { ReactNode } from "react";

import AuthBrandPanel from "@/components/auth/auth-brand-panel";

type AuthLayoutProps = {
  children: ReactNode;
};

export default function AuthLayout({
  children,
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <AuthBrandPanel />

      <main className="flex min-w-0 items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          {children}
        </div>
      </main>
    </div>
  );
}