import { NextResponse } from "next/server";
import { supabaseConfig } from "@/lib/staff-auth";
import { consumeRateLimit, readJsonBody } from "@/lib/security";

export async function POST(request: Request) {
  const parsed = await readJsonBody(request, 4_096);
  if (!parsed.ok) return NextResponse.json({ error: "Enter the account email address." }, { status: 400 });
  const body = parsed.value;
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Enter the account email address." }, { status: 400 });
  const email = (body as Record<string, unknown>).email;
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 254) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  const rateLimit = await consumeRateLimit(request.headers, "recovery", 5, 900);
  if (rateLimit === "limited") return NextResponse.json({ error: "Too many recovery requests. Please wait before trying again." }, { status: 429 });
  if (rateLimit === "unavailable") return NextResponse.json({ error: "Password recovery is temporarily unavailable." }, { status: 503 });

  const config = supabaseConfig();
  if (!config) return NextResponse.json({ error: "Password recovery is temporarily unavailable." }, { status: 503 });
  try {
    const siteUrl = process.env.SITE_URL || (process.env.NODE_ENV === "development" ? new URL(request.url).origin : null);
    if (!siteUrl) return NextResponse.json({ error: "Password recovery is temporarily unavailable." }, { status: 503 });
    const redirectTo = new URL("/reset-password", siteUrl);
    const recoverUrl = new URL(`${config.url}/auth/v1/recover`);
    recoverUrl.searchParams.set("redirect_to", redirectTo.toString());
    const response = await fetch(recoverUrl, {
      method: "POST",
      headers: { apikey: config.anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
      cache: "no-store",
    });
    if (!response.ok) return NextResponse.json({ error: "Could not send the reset link. Check that this website is allowed in Supabase Auth redirect settings and that Auth email delivery is configured." }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Password recovery is temporarily unavailable." }, { status: 503 });
  }
}
