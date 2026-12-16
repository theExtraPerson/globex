"use server";

/**
 * Hybrid BFF — admin auth via a Server Action.
 * Browser → Next.js Server Action → NestJS REST API (sole authority).
 * When the API is unreachable (offline dev / demo mode), the action returns
 * { ok: false, demo: true } and the client falls back to the local demo
 * store, clearly labelled in the UI. Never fabricates a real session.
 */
import { cookies } from "next/headers";
import { bearer } from "@globex/auth";
import { demoModeAllowed } from "@/lib/demo-mode";

const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:3000";
const ACCESS_COOKIE = "globex_access";

export type StaffLoginResult =
  | { ok: true; name: string; email: string; role: string }
  | { ok: false; demo: boolean; error: string };

export async function staffLogin(formData: FormData): Promise<StaffLoginResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { ok: false, demo: false, error: "Enter your email and password." };
  }

  try {
    const res = await fetch(`${API_ORIGIN}/api/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
      // Fail fast: a login form must never hang on a dead backend.
      signal: AbortSignal.timeout(4_000),
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { message?: string } | null;
      return { ok: false, demo: false, error: body?.message ?? "Invalid staff credentials." };
    }

    const data = (await res.json()) as {
      user?: { name?: string; email?: string; role?: string };
      accessToken?: string;
      access_token?: string;
    };
    const token = data.accessToken ?? data.access_token;
    if (token) {
      // httpOnly session cookie for subsequent BFF/server fetches.
      const jar = await cookies();
      jar.set(ACCESS_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 8,
      });
    }
    return {
      ok: true,
      name: data.user?.name ?? email,
      email: data.user?.email ?? email,
      role: data.user?.role ?? "SUPPORT",
    };
  } catch {
    // Demo fallback only when demo mode is allowed (dev or explicit opt-in).
    return { ok: false, demo: demoModeAllowed(), error: "API unreachable" };
  }
}

/** Server-side fetch helper for BFF calls that need the session cookie. */
export async function serverGet<T>(path: string): Promise<T | null> {
  const jar = await cookies();
  const token = jar.get(ACCESS_COOKIE)?.value;
  try {
    const res = await fetch(`${API_ORIGIN}${path}`, {
      headers: token ? { authorization: bearer(token) } : {},
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}