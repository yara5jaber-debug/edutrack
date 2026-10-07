export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-background px-6"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="size-5 rounded-full border-2 border-border border-t-primary motion-safe:animate-spin"
        />

        <p className="text-sm text-muted">
          Loading your learning space...
        </p>
      </div>
    </div>
  );
}