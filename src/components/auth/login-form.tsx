"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { ApiError, ApiTimeoutError } from "@/lib/api";
import { saveDemoSession } from "@/lib/auth-session";
import {
  loginSchema,
  type LoginFormValues,
} from "@/lib/validations/auth";
import {
  InvalidCredentialsError,
  loginUser,
} from "@/services/auth-service";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: false,
    },
    mode: "onBlur",
  });

  function clearFeedback() {
    clearErrors("root");
  }

  async function onSubmit(values: LoginFormValues) {
    clearFeedback();

    try {
      const user = await loginUser({
        email: values.email,
        password: values.password,
      });

      saveDemoSession(user.id, values.remember);
      window.location.replace("/dashboard");
    } catch (error) {
      let message = "Unable to sign in. Please try again.";

      if (error instanceof InvalidCredentialsError) {
        message = error.message;
      } else if (error instanceof ApiTimeoutError) {
        message =
          "The server took too long to respond. Please try again.";
      } else if (error instanceof ApiError) {
        message =
          "The server could not complete your request. Try again.";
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

  const inputClassName =
    "mt-2 min-h-11 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-red-500 aria-invalid:focus-visible:ring-red-500/20 disabled:opacity-60";

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, clearFeedback)}
      onChange={clearFeedback}
      aria-busy={isSubmitting}
      className="mt-8"
    >
      <fieldset
        disabled={isSubmitting}
        className="min-w-0 space-y-5"
      >
        <legend className="sr-only">
          Sign in to EduTrack
        </legend>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-foreground"
          >
            Email address
          </label>

          <input
            {...register("email")}
            id="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="you@example.com"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={
              errors.email ? "email-error" : undefined
            }
            className={inputClassName}
          />

          {errors.email && (
            <p
              id="email-error"
              role="alert"
              className="mt-2 text-sm text-red-600"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-foreground"
          >
            Password
          </label>

          <div className="relative">
            <input
              {...register("password")}
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              spellCheck={false}
              placeholder="Enter your password"
              required
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "password-error" : undefined
              }
              className={`${inputClassName} pr-20`}
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword((previous) => !previous)
              }
              aria-label="Show password"
              aria-pressed={showPassword}
              aria-controls="password"
              className="absolute inset-y-0 right-3 mt-2 rounded-md px-2 text-xs font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {errors.password && (
            <p
              id="password-error"
              role="alert"
              className="mt-2 text-sm text-red-600"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-muted">
          <input
            {...register("remember")}
            type="checkbox"
            className="size-4 accent-primary"
          />
          Remember me
        </label>

        {errors.root?.message && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {errors.root.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-11 w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </fieldset>
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          className="mt-0.5 size-4 shrink-0 text-primary"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v6M12 7h.01" />
        </svg>

        <div className="min-w-0 text-sm leading-6">
          <p className="text-muted">
            Demo account:{" "}
            <span className="font-medium text-foreground">
              sara@edutrack.dev / password123
            </span>
          </p>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              clearFeedback();
              setValue("email", "sara@edutrack.dev", {
                shouldDirty: true,
                shouldValidate: true,
              });
              setValue("password", "password123", {
                shouldDirty: true,
                shouldValidate: true,
              });
            }}
            className="mt-1 rounded font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
          >
            Use demo account
          </button>
        </div>
      </div>
    </form>
  );
}