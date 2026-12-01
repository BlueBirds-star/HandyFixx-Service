import { NextResponse } from "next/server";
import { supabaseConfig } from "@/lib/staff-auth";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Enter the account email address." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Enter the account email address." }, { status: 400 });
  const email = (body as Record<string, unknown>).email;
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 254) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const config = supabaseConfig();
  if (!config) return NextResponse.json({ error: "Password recovery is temporarily unavailable." }, { status: 503 });
  try {
    const redirectTo = new URL("/reset-password", request.url);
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
