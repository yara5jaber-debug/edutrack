"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import LogoutButton from "@/components/auth/logout-button";
import type { User } from "@/types/user";

type AccountMenuProps = {
  user: Pick<User, "fullName" | "role" | "avatar">;
};

export default function AccountMenu({
  user,
}: AccountMenuProps) {
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [failedAvatar, setFailedAvatar] = useState<string | null>(
    null,
  );

  const avatar = user.avatar.trim();

  const hasValidAvatar =
    /^https?:\/\//i.test(avatar) ||
    (avatar.startsWith("/") && !avatar.startsWith("//"));

  const showAvatar =
    hasValidAvatar && failedAvatar !== avatar;

  const initials =
    user.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U";

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown,
      );
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const linkClassName =
    "block rounded-lg px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-primary";

  return (
    <div ref={containerRef} className="relative min-w-0">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Account menu"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((current) => !current)}
        className="flex min-w-0 items-center gap-2.5 rounded-sm border-l border-border pl-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-xs font-semibold text-primary">
          {showAvatar ? (
            <Image
              src={avatar}
              alt=""
              fill
              sizes="36px"
              unoptimized
              onError={() => setFailedAvatar(avatar)}
              className="object-cover"
            />
          ) : (
            <span aria-hidden="true">{initials}</span>
          )}
        </span>

        <span className="hidden min-w-0 sm:block">
          <span className="block max-w-40 truncate text-sm font-semibold text-foreground">
            {user.fullName}
          </span>

          <span className="block text-xs capitalize text-muted">
            {user.role}
          </span>
        </span>

        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`size-4 shrink-0 text-muted motion-safe:transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div
          id={panelId}
          className="absolute right-0 top-full z-50 mt-4 w-60 overflow-hidden rounded-xl border border-border bg-surface shadow-xl"
        >
          <div className="border-b border-border px-4 py-3">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.fullName}
            </p>

            <p className="mt-1 text-xs capitalize text-muted">
              {user.role}
            </p>
          </div>

          <nav aria-label="Account navigation" className="p-2">
            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className={linkClassName}
            >
              Profile
            </Link>

            <Link
              href="/settings"
              onClick={() => setIsOpen(false)}
              className={linkClassName}
            >
              Settings
            </Link>
          </nav>

          <div className="border-t border-border p-3">
            <LogoutButton />
          </div>
        </div>
      )}
    </div>
  );
}