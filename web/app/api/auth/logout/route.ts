import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseConfig } from "@/lib/staff-auth";

export async function POST(request: Request) {
  const config = supabaseConfig();
  const store = await cookies();
  const accessToken = store.get("handyfix-access")?.value;
  if (config && accessToken) {
    try {
      await fetch(`${config.url}/auth/v1/logout`, { method: "POST", headers: { apikey: config.anonKey, Authorization: `Bearer ${accessToken}` }, cache: "no-store" });
    } catch { /* Local session cookies are still cleared if sign-out is unreachable. */ }
  }
  const response = NextResponse.redirect(new URL("/login", request.url), 303);
  response.cookies.delete("handyfix-access");
  response.cookies.delete("handyfix-refresh");
  return response;
}
