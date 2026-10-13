"use client";

import { useId, useState } from "react";
import { useForm } from "react-hook-form";

import { ApiError, ApiTimeoutError } from "@/lib/api";
import {
  changePassword,
  IncorrectCurrentPasswordError,
  PasswordValidationError,
} from "@/services/password-service";

type ChangePasswordFormProps = {
  userId: string;
};

type PasswordValues = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

const fields = [
  {
    name: "currentPassword",
    label: "Current password",
    placeholder: "Enter your current password",
    autoComplete: "current-password",
  },
  {
    name: "newPassword",
    label: "New password",
    placeholder: "At least 8 characters",
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Confirm new password",
    placeholder: "Repeat new password",
    autoComplete: "new-password",
  },
] as const;

export default function ChangePasswordForm({
  userId,
}: ChangePasswordFormProps) {
  const formId = useId();
  const [feedback, setFeedback] = useState("");

  const [visiblePasswords, setVisiblePasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onBlur",
  });

  function clearFeedback() {
    setFeedback("");
    clearErrors("root");
  }

  async function onSubmit(values: PasswordValues) {
    clearFeedback();

    try {
      await changePassword({
        userId,
        ...values,
      });

      reset();
      setVisiblePasswords({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
      });

      setFeedback("Your password has been updated.");
    } catch (error) {
      if (error instanceof IncorrectCurrentPasswordError) {
        setError(
          "currentPassword",
          {
            type: "server",
            message: error.message,
          },
          { shouldFocus: true },
        );

        return;
      }

      let message =
        "We could not update your password. Please try again.";

      if (error instanceof PasswordValidationError) {
        message = error.message;
      } else if (error instanceof ApiTimeoutError) {
        message =
          "The server took too long to respond. Please try again.";
      } else if (error instanceof ApiError) {
        message =
          "The server could not update your password. Please try again.";
      } else if (error instanceof TypeError) {
        message =
          "Unable to reach the server. Check your connection.";
      }

      setError("root", {
        type: "server",
        message,
      });
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, clearFeedback)}
      onChange={clearFeedback}
      aria-busy={isSubmitting}
    >
      <fieldset disabled={isSubmitting} className="min-w-0">
        <legend className="text-base font-semibold text-foreground">
          Change password
        </legend>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {fields.map((field) => {
            const inputId = `${formId}-${field.name}`;
            const errorId = `${inputId}-error`;
            const fieldError = errors[field.name];
            const isVisible = visiblePasswords[field.name];

            return (
              <div
                key={field.name}
                className={
                  field.name === "currentPassword"
                    ? "sm:col-span-2"
                    : ""
                }
              >
                <label
                  htmlFor={inputId}
                  className="block text-sm font-medium text-foreground"
                >
                  {field.label}
                </label>

                <div className="relative mt-2">
                  <input
                    {...register(field.name, {
                      required: `${field.label} is required.`,
                      ...(field.name === "newPassword"
                        ? {
                            minLength: {
                              value: 8,
                              message:
                                "Use at least 8 characters.",
                            },
                            validate: (value: string) =>
                              value !==
                                getValues("currentPassword") ||
                              "Choose a different password.",
                          }
                        : {}),
                      ...(field.name === "confirmPassword"
                        ? {
                            validate: (value: string) =>
                              value === getValues("newPassword") ||
                              "The new passwords do not match.",
                          }
                        : {}),
                    })}
                    id={inputId}
                    type={isVisible ? "text" : "password"}
                    autoComplete={field.autoComplete}
                    placeholder={field.placeholder}
                    required
                    aria-invalid={Boolean(fieldError)}
                    aria-describedby={
                      fieldError ? errorId : undefined
                    }
                    className="min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2.5 pr-12 text-sm text-foreground outline-none placeholder:text-muted focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-red-500 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    aria-label={`${
                      isVisible ? "Hide" : "Show"
                    } ${field.label.toLowerCase()}`}
                    aria-controls={inputId}
                    aria-pressed={isVisible}
                    onClick={() =>
                      setVisiblePasswords((current) => ({
                        ...current,
                        [field.name]: !current[field.name],
                      }))
                    }
                    className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-lg text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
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
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                      {isVisible && (
                        <path d="m3 3 18 18" />
                      )}
                    </svg>
                  </button>
                </div>

                {fieldError?.message && (
                  <p
                    id={errorId}
                    role="alert"
                    className="mt-2 text-xs leading-6 text-red-600"
                  >
                    {fieldError.message}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {errors.root?.message && (
          <p
            role="alert"
            className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600"
          >
            {errors.root.message}
          </p>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 px-4 py-2 text-sm font-semibold text-white transition-opacity enabled:hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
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
              <circle cx="8" cy="15" r="5" />
              <path d="m11.5 11.5 9-9M16 7l3 3m-1-5 3 3" />
            </svg>

            {isSubmitting ? "Updating..." : "Update password"}
          </button>
        </div>
      </fieldset>

      {feedback && (
        <p
          role="status"
          className="mt-4 text-sm text-emerald-600"
        >
          {feedback}
        </p>
      )}
    </form>
  );
}