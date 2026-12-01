import "server-only";
import { cookies } from "next/headers";

export type StaffProfile = {
  id: string;
  full_name: string;
  role: "admin" | "technician";
  skill: "plumbing" | "electrical" | "both";
  active: boolean;
};

export type StaffContext = { profile: StaffProfile; accessToken: string };

const apiBase = () => process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const anonKey = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function getStaffContext(): Promise<StaffContext | null> {
  const store = await cookies();
  const accessToken = store.get("handyfix-access")?.value;
  if (!accessToken || !apiBase() || !anonKey()) return null;

  try {
    const userResponse = await fetch(`${apiBase()}/auth/v1/user`, {
      headers: { apikey: anonKey()!, Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!userResponse.ok) return null;
    const user = (await userResponse.json()) as { id?: unknown };
    if (typeof user.id !== "string") return null;

    const query = new URLSearchParams({
      select: "id,full_name,role,skill,active",
      id: `eq.${user.id}`,
      limit: "1",
    });
    const profileResponse = await fetch(`${apiBase()}/rest/v1/profiles?${query}`, {
      headers: { apikey: anonKey()!, Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!profileResponse.ok) return null;
    const profiles = (await profileResponse.json()) as StaffProfile[];
    const profile = profiles[0];
    if (!profile || !profile.active || !["admin", "technician"].includes(profile.role)) return null;
    return { profile, accessToken };
  } catch {
    return null;
  }
}

export async function staffSessionNeedsRefresh() {
  const store = await cookies();
  const accessToken = store.get("handyfix-access")?.value;
  const refreshToken = store.get("handyfix-refresh")?.value;
  if (!accessToken || !refreshToken) return false;
  try {
    const payload = accessToken.split(".")[1];
    if (!payload) return true;
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: unknown };
    return typeof decoded.exp !== "number" || decoded.exp * 1000 <= Date.now() + 30_000;
  } catch {
    return true;
  }
}

export function supabaseConfig() {
  const url = apiBase();
  const key = anonKey();
  return url && key ? { url, anonKey: key } : null;
}
