"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { ApiError, ApiTimeoutError } from "@/lib/api";import {
  signupSchema,
  type SignupFormValues,
} from "@/lib/validations/auth";
import {
  EmailAlreadyExistsError,
  signupUser,
} from "@/services/auth-service";

const fields = [
  {
    name: "fullName",
    label: "Full name",
    type: "text",
    autoComplete: "name",
    maxLength: 80,
  },
  {
    name: "email",
    label: "Email address",
    type: "email",
    autoComplete: "email",
    maxLength: 254,
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
    maxLength: 128,
  },
  {
    name: "confirmPassword",
    label: "Confirm password",
    type: "password",
    autoComplete: "new-password",
    maxLength: 128,
  },
] as const;

export default function SignupForm() {
  const formId = useId();
  const [isCreated, setIsCreated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onBlur",
  });

  async function onSubmit(values: SignupFormValues) {
    clearErrors("root");

    try {
      await signupUser(values);
      setIsCreated(true);
    } catch (error) {
      if (error instanceof EmailAlreadyExistsError) {
        setError(
          "email",
          {
            type: "server",
            message: error.message,
          },
          { shouldFocus: true },
        );
        return;
      }

      let message =
        "We could not create your account. Please try again.";

        if (error instanceof ApiTimeoutError) {
        message =
            "The server took too long to respond. Your account may have been created. Try signing in before submitting again.";
        } else if (error instanceof ApiError) {
        message =
            "The server could not complete your request. Please try again.";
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

  if (isCreated) {
    return (
      <section
        className="mt-8 rounded-2xl border border-border bg-surface p-6"
        aria-labelledby={`${formId}-success`}
      >
        <h2
          id={`${formId}-success`}
          className="text-xl font-semibold text-foreground"
        >
          Your account is ready
        </h2>

        <p role="status" className="mt-3 text-sm leading-7 text-muted">
          Account created successfully. You can now sign in
          using your email and password.
        </p>

        <Link
          href="/login"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Go to sign in
        </Link>
      </section>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      onChange={() => clearErrors("root")}
      className="mt-8 space-y-5"
      aria-busy={isSubmitting}
    >
      {fields.map((field) => {
        const inputId = `${formId}-${field.name}`;
        const error = errors[field.name];
        const isPassword = field.type === "password";

        return (
          <div key={field.name}>
            <label
              htmlFor={inputId}
              className="block text-sm font-medium text-foreground"
            >
              {field.label}
            </label>

            <input
              {...register(field.name)}
              id={inputId}
              type={
                isPassword && showPassword
                  ? "text"
                  : field.type
              }
              autoComplete={field.autoComplete}
              maxLength={field.maxLength}
              readOnly={isSubmitting}
              required
              aria-invalid={Boolean(error)}
              aria-describedby={[
                field.name === "password"
                  ? `${formId}-password-hint`
                  : "",
                error ? `${inputId}-error` : "",
              ]
                .filter(Boolean)
                .join(" ") || undefined}
              className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-red-500"
            />

            {field.name === "password" && (
              <p
                id={`${formId}-password-hint`}
                className="mt-2 text-xs leading-6 text-muted"
              >
                Use at least 8 characters and a demo-only password.
              </p>
            )}

            {error && (
              <p
                id={`${inputId}-error`}
                role="alert"
                className="mt-2 text-sm text-red-600"
              >
                {error.message}
              </p>
            )}
          </div>
        );
      })}

      <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-muted">
        <input
          type="checkbox"
          checked={showPassword}
          onChange={(event) =>
            setShowPassword(event.target.checked)
          }
          className="size-4 accent-primary"
        />
        Show passwords
      </label>

      {errors.root?.message && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {errors.root.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="min-h-11 w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="rounded font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}