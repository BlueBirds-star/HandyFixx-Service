import { NextResponse } from "next/server";
import { readJsonBody } from "@/lib/security";
import { privacyConsentCookieName, privacyPolicyVersion } from "@/lib/privacy-consent";

export async function POST(request: Request) {
  const parsed = await readJsonBody(request, 1_024);
  if (!parsed.ok || !parsed.value || typeof parsed.value !== "object") {
    return NextResponse.json({ error: "Choose whether to accept or decline the Privacy Policy." }, { status: 400 });
  }

  const choice = (parsed.value as Record<string, unknown>).choice;
  if (choice !== "accept" && choice !== "decline") {
    return NextResponse.json({ error: "Choose whether to accept or decline the Privacy Policy." }, { status: 400 });
  }

  const response = NextResponse.json({ destination: choice === "accept" ? "/request" : "/" });
  if (choice === "accept") {
    response.cookies.set(privacyConsentCookieName, privacyPolicyVersion, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 180,
    });
  } else {
    response.cookies.delete(privacyConsentCookieName);
  }
  return response;
}
