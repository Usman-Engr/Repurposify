"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import {
  authRateLimiter,
  passwordResetRateLimiter,
} from "@/lib/middleware/rate-limiter";

// ─── Validation Helpers ──────────────────────────────────────────────────────

function validateEmail(email: string): string | null {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) return "Email is required.";
  if (!trimmed.includes("@") || !trimmed.includes(".")) {
    return "Please enter a valid email address.";
  }
  if (trimmed.length > 254) return "Email is too long.";
  return null;
}

function validatePassword(password: string): string | null {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 128) return "Password is too long.";
  return null;
}

async function getClientIP(): Promise<string> {
  const headersList = await headers();
  return (
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headersList.get("x-real-ip") ||
    "unknown"
  );
}

// ─── Login ───────────────────────────────────────────────────────────────────

export async function login(
  formData: FormData
): Promise<{ error?: string; success?: string } | undefined> {
  const ip = await getClientIP();
  const rateLimit = authRateLimiter.check(ip);

  if (!rateLimit.allowed) {
    const retrySeconds = Math.ceil(rateLimit.retryAfterMs / 1000);
    return {
      error: `Too many login attempts. Please try again in ${retrySeconds} seconds.`,
    };
  }

  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  // Server-side validation
  const emailError = validateEmail(email);
  if (emailError) return { error: emailError };

  const passwordError = validatePassword(password);
  if (passwordError) return { error: passwordError };

  let shouldRedirect = false;

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: error.message };
    }

    shouldRedirect = true;
  } catch {
    return { error: "Unable to connect to authentication service." };
  }

  // Redirect OUTSIDE try/catch — Next.js requirement
  if (shouldRedirect) {
    revalidatePath("/", "layout");
    redirect("/dashboard");
  }
}

// ─── Signup ──────────────────────────────────────────────────────────────────

export async function signup(
  formData: FormData
): Promise<{ error?: string; success?: string } | undefined> {
  const ip = await getClientIP();
  const rateLimit = authRateLimiter.check(ip);

  if (!rateLimit.allowed) {
    const retrySeconds = Math.ceil(rateLimit.retryAfterMs / 1000);
    return {
      error: `Too many attempts. Please try again in ${retrySeconds} seconds.`,
    };
  }

  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  // Server-side validation
  const emailError = validateEmail(email);
  if (emailError) return { error: emailError };

  const passwordError = validatePassword(password);
  if (passwordError) return { error: passwordError };

  try {
    const supabase = await createClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // Tell Supabase to send the confirmation code to our handler
        emailRedirectTo: `${siteUrl}/auth/confirm`,
      },
    });

    if (error) {
      return { error: error.message };
    }

    return {
      success:
        "Account created! Please check your email to verify your account.",
    };
  } catch {
    return { error: "Unable to connect to authentication service." };
  }
}

// ─── Password Reset ─────────────────────────────────────────────────────────

export async function resetPassword(
  formData: FormData
): Promise<{ error?: string; success?: string } | undefined> {
  const ip = await getClientIP();
  const rateLimit = passwordResetRateLimiter.check(ip);

  if (!rateLimit.allowed) {
    const retryMinutes = Math.ceil(rateLimit.retryAfterMs / 60_000);
    return {
      error: `Too many reset attempts. Please try again in ${retryMinutes} minute(s).`,
    };
  }

  const email = (formData.get("email") as string)?.trim().toLowerCase();

  const emailError = validateEmail(email);
  if (emailError) return { error: emailError };

  try {
    const supabase = await createClient();

    // Use site URL from env — never hardcode domains
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl}/auth/reset-password`,
    });

    if (error) {
      return { error: error.message };
    }

    // Always return success even if email doesn't exist (security best practice)
    return undefined; // Signals success to the calling component
  } catch {
    return { error: "Unable to connect to authentication service." };
  }
}
