"use client";

import { useState } from "react";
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
  const [feedback, setFeedback] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName,
    },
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

  return (
    <section
      aria-labelledby="edit-profile-heading"
      className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
    >
      <h2
        id="edit-profile-heading"
        className="text-xl font-semibold text-foreground"
      >
        Edit profile
      </h2>

      <p className="mt-2 text-sm text-muted">
        Update the name displayed on your account.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => {
          setFeedback("");
          clearErrors("root");
        }}
        className="mt-6 max-w-lg space-y-5"
      >
        <div>
          <label
            htmlFor="profile-full-name"
            className="block text-sm font-medium text-foreground"
          >
            Full name
          </label>

          <input
            {...register("fullName")}
            id="profile-full-name"
            type="text"
            autoComplete="name"
            maxLength={80}
            readOnly={isSubmitting}
            required
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={
              errors.fullName ? "profile-name-error" : undefined
            }
            className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-red-500"
          />

          {errors.fullName && (
            <p
              id="profile-name-error"
              role="alert"
              className="mt-2 text-sm text-red-600"
            >
              {errors.fullName.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save changes"}
        </button>

        {errors.root && (
          <p role="alert" className="text-sm text-red-600">
            {errors.root.message}
          </p>
        )}

        {feedback && (
          <p role="status" className="text-sm text-emerald-700">
            {feedback}
          </p>
        )}
      </form>
    </section>
  );
}