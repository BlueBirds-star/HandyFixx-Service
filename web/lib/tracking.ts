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
const phonePattern = /^[+0-9() .-]{7,30}$/;
const activeTechnicianStatuses = new Set(["assigned", "confirmed", "on_the_way", "on_site", "payment_confirmed", "working", "approval_pending", "completion_approved"]);
const statuses = new Set(["new", "accepted", "assigned", "confirmed", "reassignment_needed", "on_the_way", "on_site", "payment_confirmed", "working", "approval_pending", "completion_approved", "done", "declined", "deleted"]);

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

  const latestReassignmentTimestamp = updates.reduce<number>(
    (latest, update) => update.status === "reassignment_needed" ? Math.max(latest, Date.parse(update.created_at)) : latest,
    Number.NEGATIVE_INFINITY
  );
  const publicUpdates = updates.filter((update) => {
    if (update.status === "reassignment_needed") return false;
    if (update.status === "assigned" && Date.parse(update.created_at) <= latestReassignmentTimestamp) return false;
    return true;
  });
  const publicStatus = record.status === "reassignment_needed" ? "accepted" : record.status;

  return {
    code: record.code,
    status: publicStatus,
    service: record.service,
    is_emergency: record.is_emergency,
    created_at: record.created_at,
    technician_name: publicStatus === "accepted" ? null : (typeof record.technician_name === "string" ? record.technician_name : null),
    technician_phone: publicStatus === "accepted" ? null : (typeof record.technician_phone === "string" ? record.technician_phone : null),
    updates: publicUpdates,
  };
}

async function fetchAssignedTechnicianContact(
  baseUrl: string,
  serviceKey: string,
  code: string
): Promise<{ technicianName: string | null; technicianPhone: string | null }> {
  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  try {
    const enquiryQuery = new URLSearchParams({ select: "assigned_to", code: `eq.${code}`, limit: "1" });
    const enquiryResponse = await fetch(`${baseUrl}/rest/v1/enquiries?${enquiryQuery}`, { headers, cache: "no-store" });
    if (!enquiryResponse.ok) return { technicianName: null, technicianPhone: null };
    const enquiryRows = (await enquiryResponse.json()) as { assigned_to?: unknown }[];
    const assignedTo = enquiryRows[0]?.assigned_to;
    if (typeof assignedTo !== "string" || !assignedTo) return { technicianName: null, technicianPhone: null };

    const profileQuery = new URLSearchParams({
      select: "full_name,phone",
      id: `eq.${assignedTo}`,
      role: "eq.technician",
      active: "eq.true",
      limit: "1",
    });
    const profileResponse = await fetch(`${baseUrl}/rest/v1/profiles?${profileQuery}`, { headers, cache: "no-store" });
    if (!profileResponse.ok) return { technicianName: null, technicianPhone: null };
    const profiles = (await profileResponse.json()) as { full_name?: unknown; phone?: unknown }[];
    const profile = profiles[0];
    if (!profile) return { technicianName: null, technicianPhone: null };

    const technicianName = typeof profile.full_name === "string" && profile.full_name.trim() ? profile.full_name.trim() : null;
    const rawPhone = typeof profile.phone === "string" ? profile.phone.trim() : "";
    const technicianPhone = phonePattern.test(rawPhone) ? rawPhone : null;
    return { technicianName, technicianPhone };
  } catch {
    return { technicianName: null, technicianPhone: null };
  }
}

export async function lookupEnquiry(rawCode: string): Promise<LookupResult> {
  const code = rawCode.trim().toUpperCase();
  if (!codePattern.test(code)) return { kind: "not-found" };

  const rateLimit = await consumeRateLimit(await headers(), "tracking", 120, 600);
  if (rateLimit !== "allowed") return { kind: "unavailable" };

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return { kind: "unavailable" };

  const baseUrl = supabaseUrl.replace(/\/$/, "");
  try {
    const response = await fetch(`${baseUrl}/rest/v1/rpc/lookup_enquiry`, {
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
    if (!enquiry) return { kind: "not-found" };

    if (activeTechnicianStatuses.has(enquiry.status) && (!enquiry.technician_name || !enquiry.technician_phone)) {
      const contact = await fetchAssignedTechnicianContact(baseUrl, serviceKey, enquiry.code);
      if (!enquiry.technician_name && contact.technicianName) enquiry.technician_name = contact.technicianName;
      if (!enquiry.technician_phone && contact.technicianPhone) enquiry.technician_phone = contact.technicianPhone;
    }

    return { kind: "found", enquiry };
  } catch {
    return { kind: "unavailable" };
  }
}
