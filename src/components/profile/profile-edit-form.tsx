"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  profileSchema,
  type ProfileFormValues,
} from "@/lib/validations/profile";
import {
  ProfileEmailExistsError,
  updateUserProfile,
} from "@/services/user-service";

type ProfileEditFormProps = {
  userId: string;
  fullName: string;
  email: string;
  bio: string;
};

const inputClassName =
  "mt-2 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-red-500 disabled:opacity-60";

export default function ProfileEditForm({
  userId,
  fullName,
  email,
  bio,
}: ProfileEditFormProps) {
  const router = useRouter();
  const formId = useId();
  const [feedback, setFeedback] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName, email, bio },
    mode: "onBlur",
  });

  const bioValue = useWatch({
    control,
    name: "bio",
  });

  function clearFeedback() {
    setFeedback("");
    clearErrors("root");
  }

  async function onSubmit(values: ProfileFormValues) {
    clearFeedback();

    try {
      const user = await updateUserProfile(userId, values);

      reset({
        fullName: user.fullName,
        email: user.email,
        bio: user.bio ?? "",
      });

      setFeedback("Your profile has been updated successfully.");
      router.refresh();
    } catch (error) {
      if (error instanceof ProfileEmailExistsError) {
        setError(
          "email",
          { type: "server", message: error.message },
          { shouldFocus: true },
        );
        return;
      }

      setError("root", {
        type: "server",
        message: "We could not save your profile. Please try again.",
      });
    }
  }

  function cancelChanges() {
    reset();
    setFeedback("");
  }

  return (
    <section
      aria-labelledby={`${formId}-heading`}
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
    >
      <h2
        id={`${formId}-heading`}
        className="text-base font-semibold text-foreground"
      >
        Personal information
      </h2>

      <p className="mt-1 text-sm leading-6 text-muted">
        Update your name, email and a short bio.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit, clearFeedback)}
        onChange={clearFeedback}
        aria-busy={isSubmitting}
        className="mt-5"
      >
        <fieldset
          disabled={isSubmitting}
          className="min-w-0 space-y-5"
        >
          <legend className="sr-only">
            Edit your personal information
          </legend>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor={`${formId}-name`}
                className="block text-sm font-medium text-foreground"
              >
                Full Name
              </label>

              <input
                {...register("fullName")}
                id={`${formId}-name`}
                type="text"
                autoComplete="name"
                required
                maxLength={80}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName ? `${formId}-name-error` : undefined
                }
                className={inputClassName}
              />

              {errors.fullName && (
                <p
                  id={`${formId}-name-error`}
                  role="alert"
                  className="mt-2 text-xs text-red-600 dark:text-red-400"
                >
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label
                htmlFor={`${formId}-email`}
                className="block text-sm font-medium text-foreground"
              >
                Email
              </label>

              <input
                {...register("email")}
                id={`${formId}-email`}
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? `${formId}-email-error` : undefined
                }
                className={inputClassName}
              />

              {errors.email && (
                <p
                  id={`${formId}-email-error`}
                  role="alert"
                  className="mt-2 text-xs text-red-600 dark:text-red-400"
                >
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor={`${formId}-bio`}
              className="block text-sm font-medium text-foreground"
            >
              Bio
            </label>

            <textarea
              {...register("bio")}
              id={`${formId}-bio`}
              rows={4}
              maxLength={280}
              aria-invalid={Boolean(errors.bio)}
              aria-describedby={`${formId}-bio-count${
                errors.bio ? ` ${formId}-bio-error` : ""
              }`}
              className={`${inputClassName} min-h-28 resize-y leading-6`}
            />

            <p
              id={`${formId}-bio-count`}
              className="mt-1 text-xs text-muted"
            >
              {(bioValue ?? "").length}/280 characters
            </p>

            {errors.bio && (
              <p
                id={`${formId}-bio-error`}
                role="alert"
                className="mt-2 text-xs text-red-600 dark:text-red-400"
              >
                {errors.bio.message}
              </p>
            )}
          </div>

          {errors.root?.message && (
            <p
              role="alert"
              className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"
            >
              {errors.root.message}
            </p>
          )}

          {feedback && (
            <p
              role="status"
              className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300"
            >
              {feedback}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
            <button
              type="button"
              onClick={cancelChanges}
              disabled={!isDirty || isSubmitting}
              className="min-h-10 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-muted shadow-sm transition-colors enabled:hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!isDirty || isSubmitting}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2Z" />
                <path d="M7 3v6h10V3M7 21v-8h10v8" />
              </svg>

              {isSubmitting ? "Saving..." : "Save changes"}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}