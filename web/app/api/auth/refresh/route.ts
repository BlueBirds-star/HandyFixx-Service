import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseConfig } from "@/lib/staff-auth";

function safeDestination(value: string | null) {
  return value === "/admin" || value === "/technician" ? value : "/login";
}

export async function GET(request: Request) {
  const config = supabaseConfig();
  const store = await cookies();
  const refreshToken = store.get("handyfix-refresh")?.value;
  const target = safeDestination(new URL(request.url).searchParams.get("next"));
  const response = NextResponse.redirect(new URL(refreshToken && config ? target : "/login?expired=1", request.url));
  if (!refreshToken || !config) {
    response.cookies.delete("handyfix-access"); response.cookies.delete("handyfix-refresh");
    return response;
  }
  try {
    const refreshed = await fetch(`${config.url}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST", headers: { apikey: config.anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }), cache: "no-store",
    });
    if (!refreshed.ok) throw new Error("Refresh rejected");
    const session = (await refreshed.json()) as { access_token?: unknown; refresh_token?: unknown };
    if (typeof session.access_token !== "string" || typeof session.refresh_token !== "string") throw new Error("Invalid session");
    const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
    response.cookies.set("handyfix-access", session.access_token, { ...options, maxAge: 60 * 60 });
    response.cookies.set("handyfix-refresh", session.refresh_token, { ...options, maxAge: 60 * 60 * 24 * 30 });
    return response;
  } catch {
    response.cookies.delete("handyfix-access"); response.cookies.delete("handyfix-refresh");
    response.headers.set("location", new URL("/login?expired=1", request.url).toString());
    return response;
  }
}
