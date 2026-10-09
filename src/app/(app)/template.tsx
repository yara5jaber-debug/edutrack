"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

type AppTemplateProps = {
  children: ReactNode;
};

export default function AppTemplate({
  children,
}: AppTemplateProps) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="page-enter min-w-0">
      {children}
    </div>
  );
}