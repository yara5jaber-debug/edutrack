"use client";

import { useEffect, useRef, useState } from "react";

import AppNavigation from "@/components/layout/app-navigation";

export default function MobileNavigation() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    function closeOnDesktop() {
      if (desktopQuery.matches) {
        dialog?.close();
      }
    }

    function closeAfterNavigation(event: MouseEvent) {
      const target = event.target;

      if (target instanceof Element && target.closest("a[href]")) {
        dialog?.close();
      }
    }

    desktopQuery.addEventListener("change", closeOnDesktop);
    dialog.addEventListener("click", closeAfterNavigation);

    return () => {
      desktopQuery.removeEventListener("change", closeOnDesktop);
      dialog.removeEventListener("click", closeAfterNavigation);
    };
  }, []);

  function openNavigation() {
    const dialog = dialogRef.current;

    if (!dialog || dialog.open) {
      return;
    }

    dialog.showModal();
    setIsOpen(true);
    closeButtonRef.current?.focus();
  }

  function closeNavigation() {
    dialogRef.current?.close();
  }

  return (
    <>      <button
        type="button"
        onClick={openNavigation}
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
        aria-controls="mobile-navigation"
        aria-expanded={isOpen}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          className="size-5"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        id="mobile-navigation"
        aria-labelledby="mobile-navigation-title"
        onClose={() => setIsOpen(false)}
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(320px,90vw)] max-w-none overflow-y-auto border-0 border-r border-border bg-surface p-0 text-foreground shadow-xl backdrop:bg-black/40"
      >
        <div className="flex min-h-full flex-col p-5">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="mobile-navigation-title"
              className="text-xl font-bold tracking-tight text-primary"
            >
              EduTrack
            </h2>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeNavigation}
              className="min-h-11 rounded-xl border border-border px-3 text-sm font-medium transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Close
            </button>
          </div>

          <p className="mt-3 text-sm text-muted">
            Your learning space.
          </p>

          <div className="mt-8">
            <AppNavigation />
          </div>

          <p className="mt-auto border-t border-border pt-5 text-xs leading-6 text-muted">
            One lesson closer to your goals.
          </p>
        </div>
      </dialog>
    </>
  );
}