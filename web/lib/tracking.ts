import "server-only";

import { headers } from "next/headers";
import { consumeRateLimit } from "@/lib/security";

export type TrackingUpdate = {
  status: string;
  message: string;
  created_at: string;
};

export type TrackingEnquiry = {
  code: string;
  status: string;
  service: "Plumbing" | "Electrical";
  is_emergency: boolean;
  created_at: string;
  technician_name: string | null;
  technician_phone: string | null;
  updates: TrackingUpdate[];
};

export type LookupResult =
  | { kind: "found"; enquiry: TrackingEnquiry }
  | { kind: "not-found" }
  | { kind: "unavailable" };

const codePattern = /^HF-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{7}$/;
const statuses = new Set(["new", "accepted", "assigned", "confirmed", "reassignment_needed", "on_the_way", "working", "done", "declined", "deleted"]);

function isTimestamp(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}
function parseEnquiry(value: unknown): TrackingEnquiry | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (
    typeof record.code !== "string" || !codePattern.test(record.code) ||
    typeof record.status !== "string" || !statuses.has(record.status) ||
    (record.service !== "Plumbing" && record.service !== "Electrical") ||
    typeof record.is_emergency !== "boolean" ||
    !isTimestamp(record.created_at) ||
    !(record.technician_name === undefined || record.technician_name === null || typeof record.technician_name === "string") ||
    !(record.technician_phone === undefined || record.technician_phone === null || typeof record.technician_phone === "string") ||
    !Array.isArray(record.updates)
  ) return null;

  const updates: TrackingUpdate[] = [];
  for (const item of record.updates) {
    if (!item || typeof item !== "object") return null;
    const update = item as Record<string, unknown>;
    if (
      typeof update.status !== "string" || !statuses.has(update.status) ||
      typeof update.message !== "string" || update.message.length > 500 ||
      !isTimestamp(update.created_at)
    ) return null;
    updates.push({ status: update.status, message: update.message, created_at: update.created_at });
  }

  return {
    code: record.code,
    status: record.status,
    service: record.service,
    is_emergency: record.is_emergency,
    created_at: record.created_at,
    technician_name: typeof record.technician_name === "string" ? record.technician_name : null,
    technician_phone: typeof record.technician_phone === "string" ? record.technician_phone : null,
    updates,
  };
}

export async function lookupEnquiry(rawCode: string): Promise<LookupResult> {
  const code = rawCode.trim().toUpperCase();
  if (!codePattern.test(code)) return { kind: "not-found" };

  const rateLimit = await consumeRateLimit(await headers(), "tracking", 120, 600);
  if (rateLimit !== "allowed") return { kind: "unavailable" };

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return { kind: "unavailable" };

  try {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/rpc/lookup_enquiry`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_code: code }),
      cache: "no-store",
    });
    if (!response.ok) return { kind: "unavailable" };

    const enquiry = parseEnquiry(await response.json());
    return enquiry ? { kind: "found", enquiry } : { kind: "not-found" };
  } catch {
    return { kind: "unavailable" };
  }
}\n