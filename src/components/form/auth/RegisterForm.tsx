
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters"),

    phoneNumber: z
      .string()
      .trim()
      .min(9, "Phone number must be at least 9 characters"),

    email: z
      .string()
      .trim()
      .email("Please enter a valid email address"),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/,
        "Password must include uppercase, lowercase, number, and special character"
      ),

    confirmPassword: z
      .string()
      .min(8, "Please confirm your password")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/,
        "Password must include uppercase, lowercase, number, and special character"
      ),

    profile: z
      .string()
      .url("Please enter a valid profile URL"),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

type RegisterFormData = z.infer<typeof registerSchema>;


// 3. Register Component
export default function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  // 4. Initialize React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      username: "",
      phoneNumber: "",
      email: "",
      password: "",
      confirmPassword: "",
      profile:
        "https://i.pinimg.com/736x/f7/34/a7/f734a768d85c2a743c35d667e3cde441.jpg",
    },
  });

  // 5. Handle Form Submission
  const onHandleRegisterForm = async (
    registerData: RegisterFormData
  ) => {
    setServerError(null);
    const { confirmPassword: _confirmPassword, ...payload } = registerData;

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message || "Registration failed"
        );
      }

      router.push("/login");

    } catch (error) {
      console.error("Registration Error:", error);

      setServerError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    }
  };

  // 6. Render Form
  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">

      <div className="mb-6 space-y-1.5">
        <h3 className="text-2xl font-semibold tracking-tight text-zinc-950">
          Create an account
        </h3>

        <p className="text-sm text-zinc-500">
          Enter your details below to register your account
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onHandleRegisterForm)}
        className="space-y-4"
      >

        {/* Username */}
        <div className="space-y-2">
          <label htmlFor="username" className="text-sm font-medium">
            Username
          </label>

          <input
            id="username"
            type="text"
            placeholder="johndoe"
            {...register("username")}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />

          {errors.username && (
            <p className="text-sm text-red-500">
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Phone Number */}
        <div className="space-y-2">
          <label htmlFor="phoneNumber" className="text-sm font-medium">
            Phone Number
          </label>

          <input
            id="phoneNumber"
            type="tel"
            placeholder="0123456789"
            {...register("phoneNumber")}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />

          {errors.phoneNumber && (
            <p className="text-sm text-red-500">
              {errors.phoneNumber.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>

          <input
            id="email"
            type="email"
            placeholder="m@example.com"
            {...register("email")}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />

          {errors.email && (
            <p className="text-sm text-red-500">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>

          <input
            id="password"
            type="password"
            {...register("password")}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />

          {errors.password && (
            <p className="text-sm text-red-500">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="text-sm font-medium">
            Confirm Password
          </label>

          <input
            id="confirmPassword"
            type="password"
            {...register("confirmPassword")}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />

          {errors.confirmPassword && (
            <p className="text-sm text-red-500">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Profile URL */}
        <div className="space-y-2">
          <label htmlFor="profile" className="text-sm font-medium">
            Profile Image URL
          </label>

          <input
            id="profile"
            type="url"
            placeholder="https://example.com/avatar.jpg"
            {...register("profile")}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />

          {errors.profile && (
            <p className="text-sm text-red-500">
              {errors.profile.message}
            </p>
          )}
        </div>

        {serverError && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
            {serverError}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-9 w-full items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow transition-colors hover:bg-zinc-800 disabled:opacity-50"
        >
          {isSubmitting ? "Registering..." : "Register"}
        </button>

      </form>

      <p className="mt-4 text-center text-sm text-zinc-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-zinc-900 hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}
