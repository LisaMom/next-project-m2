"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// 1. Define Zod Schema
const loginSchema = z
  .object({
    gmail: z
      .string()
      .trim()
      .email({
        message: "Invalid email address",
        pattern:
          /^(?!\.)(?!.*\.\.)([a-z0-9_'+\-\.]*)[a-z0-9_+-]@([a-z0-9][a-z0-9\-]*\.)+[a-z]{2,}$/i,
      })
      .min(5, "Email must be at least 5 characters.")
      .max(120, "Email must be at most 120 characters."),
    password: z
      .string()
      .regex(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
        "Password at least one uppercase English letter, at least one lowercase English letter, at least one digit, and at least one special character"
      )
      .min(8, "At least minimum 8 characters in length"),
    confirmPassword: z
      .string()
      .regex(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
        "Password at least one uppercase English letter, at least one lowercase English letter, at least one digit, and at least one special character"
      )
      .min(8, "At least minimum 8 characters in length"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// 2. Generate TypeScript Type
type LoginFormData = z.infer<typeof loginSchema>;

// 3. Login Component
export default function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  // 4. Initialize React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      gmail: "",
      password: "",
      confirmPassword: "",
    },
  });

  // 5. Handle Form Submission
  const onHandleLoginForm = async (formData: LoginFormData) => {
    setServerError(null);

    const { confirmPassword, ...loginData } = formData;

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || "Login failed");
      }

      router.push("/dashboard");
      router.refresh();
      return responseData;
    } catch (error) {
      console.error("Login Error:", error);
      setServerError(
        error instanceof Error ? error.message : "Something went wrong"
      );
    }
  };

  // 6. Render Form
  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-6 space-y-1.5">
        <h3 className="text-2xl font-semibold tracking-tight text-zinc-950">
          Login
        </h3>
        <p className="text-sm text-zinc-500">
          Enter your email and password to continue.
        </p>
      </div>

      <form onSubmit={handleSubmit(onHandleLoginForm)} className="space-y-4">
        {/* Gmail */}
        <div className="space-y-2">
          <label
            htmlFor="gmail"
            className={`text-sm font-medium ${
              errors.gmail ? "text-red-500" : "text-zinc-950"
            }`}
          >
            Email
          </label>
          <input
            id="gmail"
            type="email"
            placeholder="m@example.com"
            {...register("gmail")}
            className={`w-full rounded-md border px-3 py-2 text-sm outline-none ${
              errors.gmail ? "border-red-500" : "border-zinc-200"
            }`}
          />
          {errors.gmail && (
            <p className="text-sm text-red-500">{errors.gmail.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <label
            htmlFor="password"
            className={`text-sm font-medium ${
              errors.password ? "text-red-500" : "text-zinc-950"
            }`}
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            {...register("password")}
            className={`w-full rounded-md border px-3 py-2 text-sm outline-none ${
              errors.password ? "border-red-500" : "border-zinc-200"
            }`}
          />
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <label
            htmlFor="confirmPassword"
            className={`text-sm font-medium ${
              errors.confirmPassword ? "text-red-500" : "text-zinc-950"
            }`}
          >
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            placeholder="Re-enter your password"
            {...register("confirmPassword")}
            className={`w-full rounded-md border px-3 py-2 text-sm outline-none ${
              errors.confirmPassword ? "border-red-500" : "border-zinc-200"
            }`}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-red-500">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {serverError && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
            {serverError}
          </p>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow transition-colors hover:bg-zinc-800 disabled:opacity-50"
          >
            {isSubmitting ? "Logging in..." : "Login"}
          </button>
        </div>
      </form>

      <p className="mt-4 text-center text-sm text-zinc-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-zinc-900 hover:underline"
        >
          Register
        </Link>
      </p>
    </div>
  );
}
