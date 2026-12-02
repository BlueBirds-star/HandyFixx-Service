import { NextResponse } from "next/server";
import { supabaseConfig } from "@/lib/staff-auth";
import { consumeRateLimit, readJsonBody } from "@/lib/security";

type Session = { access_token?: unknown; refresh_token?: unknown; user?: { id?: unknown } };
type Profile = { id: string; full_name: string; role: string; active: boolean };

export async function POST(request: Request) {
  const parsed = await readJsonBody(request, 4_096);
  if (!parsed.ok) return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  const body = parsed.value;
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  const values = body as Record<string, unknown>;
  const email = typeof values.email === "string" ? values.email.trim().toLowerCase() : "";
  const password = typeof values.password === "string" ? values.password : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 1 || password.length > 256) {
    return NextResponse.json({ error: "Check your email and password." }, { status: 400 });
  }
  const rateLimit = await consumeRateLimit(request.headers, "login", 20, 600);
  if (rateLimit === "limited") return NextResponse.json({ error: "Too many sign-in attempts. Please wait a few minutes and try again." }, { status: 429 });
  if (rateLimit === "unavailable") {
    console.error("Custom staff sign-in rate limiting is unavailable; continuing with Supabase Auth rate limits.");
  }
  const config = supabaseConfig();
  if (!config) return NextResponse.json({ error: "Staff sign-in is temporarily unavailable." }, { status: 503 });

  try {
    const authResponse = await fetch(`${config.url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: config.anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
    if (!authResponse.ok) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    const session = (await authResponse.json()) as Session;
    if (typeof session.access_token !== "string" || typeof session.refresh_token !== "string" || typeof session.user?.id !== "string") {
      return NextResponse.json({ error: "Sign-in could not be completed." }, { status: 502 });
    }

    const query = new URLSearchParams({ select: "id,full_name,role,active", id: `eq.${session.user.id}`, limit: "1" });
    const profileResponse = await fetch(`${config.url}/rest/v1/profiles?${query}`, {
      headers: { apikey: config.anonKey, Authorization: `Bearer ${session.access_token}` }, cache: "no-store",
    });
    const profiles = profileResponse.ok ? ((await profileResponse.json()) as Profile[]) : [];
    const profile = profiles[0];
    if (!profile || !profile.active || !["admin", "technician"].includes(profile.role)) {
      return NextResponse.json({ error: "This account does not have active staff access." }, { status: 403 });
    }

    const response = NextResponse.json({ destination: profile.role === "admin" ? "/admin" : "/technician" });
    const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
    response.cookies.set("handyfix-access", session.access_token, { ...cookieOptions, maxAge: 60 * 60 });
    response.cookies.set("handyfix-refresh", session.refresh_token, { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });
    return response;
  } catch {
    return NextResponse.json({ error: "Staff sign-in is temporarily unavailable." }, { status: 503 });
  }
}
