import { NextResponse } from "next/server";
import { supabaseConfig } from "@/lib/staff-auth";
import { consumeRateLimit, readJsonBody } from "@/lib/security";

export async function POST(request: Request) {
  const parsed = await readJsonBody(request, 12_288);
  if (!parsed.ok) return NextResponse.json({ error: "Use the reset link from your email and try again." }, { status: 400 });
  const body = parsed.value;
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Use the reset link from your email and try again." }, { status: 400 });
  const values = body as Record<string, unknown>;
  const accessToken = values.accessToken;
  const password = values.password;
  if (typeof accessToken !== "string" || accessToken.length < 20 || accessToken.length > 8192 || typeof password !== "string" || password.length < 10 || password.length > 128) {
    return NextResponse.json({ error: "Use a valid reset link and a password with at least 10 characters." }, { status: 400 });
  }
  const rateLimit = await consumeRateLimit(request.headers, "password_reset", 10, 3600);
  if (rateLimit === "limited") return NextResponse.json({ error: "Too many password reset attempts. Please try again later." }, { status: 429 });
  if (rateLimit === "unavailable") return NextResponse.json({ error: "Password recovery is temporarily unavailable." }, { status: 503 });

  const config = supabaseConfig();
  if (!config) return NextResponse.json({ error: "Password recovery is temporarily unavailable." }, { status: 503 });
  const headers = { apikey: config.anonKey, Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" };
  try {
    const userResponse = await fetch(`${config.url}/auth/v1/user`, { headers, cache: "no-store" });
    if (!userResponse.ok) return NextResponse.json({ error: "This reset link is invalid or expired. Request a new one." }, { status: 401 });
    const updateResponse = await fetch(`${config.url}/auth/v1/user`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ password }),
      cache: "no-store",
    });
    if (!updateResponse.ok) return NextResponse.json({ error: "The password could not be updated. Request a new reset link and try again." }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Password recovery is temporarily unavailable." }, { status: 503 });
  }
}
