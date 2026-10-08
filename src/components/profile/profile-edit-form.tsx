"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  profileSchema,
  type ProfileFormValues,
} from "@/lib/validations/profile";
import { updateUserFullName } from "@/services/user-service";

type ProfileEditFormProps = {
  userId: string;
  fullName: string;
};

export default function ProfileEditForm({
  userId,
  fullName,
}: ProfileEditFormProps) {
  const router = useRouter();
  const formId = useId();
  const [feedback, setFeedback] = useState("");

  const nameId = `${formId}-name`;
  const hintId = `${formId}-hint`;
  const errorId = `${formId}-error`;
  const headingId = `${formId}-heading`;

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName },
    mode: "onBlur",
  });

  async function onSubmit(values: ProfileFormValues) {
    setFeedback("");
    clearErrors("root");

    try {
      await updateUserFullName(userId, values.fullName);

      reset(values);
      setFeedback("Your name has been updated successfully.");
      router.refresh();
    } catch {
      setError("root", {
        type: "server",
        message: "We could not save your name. Please try again.",
      });
    }
  }

  function discardChanges() {
    reset();
    setFeedback("");
  }

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      <header className="border-b border-border p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id={headingId}
            className="text-xl font-semibold text-foreground"
          >
            Edit profile
          </h2>

          {isDirty && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
              Unsaved changes
            </span>
          )}
        </div>

        <p className="mt-2 text-sm leading-7 text-muted">
          Update the name shown on your profile and throughout
          the platform.
        </p>
      </header>

      <form
        noValidate
        aria-busy={isSubmitting}
        onSubmit={handleSubmit(onSubmit, () => setFeedback(""))}
        onChange={() => {
          setFeedback("");
          clearErrors("root");
        }}
        className="space-y-6 p-5 sm:p-6"
      >
        <div className="max-w-xl">
          <label
            htmlFor={nameId}
            className="block text-sm font-semibold text-foreground"
          >
            Full name
          </label>

          <input
            {...register("fullName")}
            id={nameId}
            type="text"
            autoComplete="name"
            maxLength={80}
            readOnly={isSubmitting}
            required
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={
              errors.fullName
                ? `${hintId} ${errorId}`
                : hintId
            }
            className="mt-2 min-h-12 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-red-500 aria-invalid:focus-visible:ring-red-500/20"
          />

          <p
            id={hintId}
            className="mt-2 text-xs leading-6 text-muted"
          >
            Enter a name between 2 and 80 characters.
          </p>

          {errors.fullName && (
            <p
              id={errorId}
              role="alert"
              className="mt-2 text-sm text-red-700"
            >
              {errors.fullName.message}
            </p>
          )}
        </div>

        {errors.root && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
          >
            {errors.root.message}
          </p>
        )}

        {feedback && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-700"
          >
            {feedback}
          </p>
        )}

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row">
          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="min-h-11 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "Save changes"}
          </button>

          <button
            type="button"
            onClick={discardChanges}
            disabled={isSubmitting || !isDirty}
            className="min-h-11 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-medium text-foreground transition-colors enabled:hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            Discard changes
          </button>
        </div>
      </form>
    </section>
  );
}