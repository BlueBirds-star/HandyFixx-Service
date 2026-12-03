import { NextResponse } from "next/server";
import { getStaffContext, supabaseConfig } from "@/lib/staff-auth";
import { customerStatusSms, sendCustomerSms } from "@/lib/customer-sms";
import { readJsonBody } from "@/lib/security";

type Values = Record<string, unknown>;
const isId = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);

async function dbRequest(url: string, token: string, key: string, init: RequestInit) {
  return fetch(url, { ...init, headers: { apikey: key, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=representation", ...init.headers }, cache: "no-store" });
}

async function deleteEnquiryRecord(base: string, query: URLSearchParams, accessToken: string, anonKey: string) {
  let deleteResponse = await dbRequest(`${base}?${query}`, accessToken, anonKey, { method: "DELETE" });
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  let deletedRows: unknown[] | null = deleteResponse.ok ? (await deleteResponse.json()) as unknown[] : null;
  if ((!deleteResponse.ok && (deleteResponse.status === 401 || deleteResponse.status === 403) || deleteResponse.ok && !deletedRows?.length) && serviceKey) {
    deleteResponse = await dbRequest(`${base}?${query}`, serviceKey, serviceKey, { method: "DELETE" });
    deletedRows = deleteResponse.ok ? (await deleteResponse.json()) as unknown[] : null;
  }
  if (!deleteResponse.ok) {
    return NextResponse.json({ error: "The job details could not be deleted. Refresh the page and try again." }, { status: deleteResponse.status === 401 ? 401 : 409 });
  }
  if (!deletedRows?.length) return NextResponse.json({ error: "The job changed. Refresh the page and try again." }, { status: 409 });
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  const staff = await getStaffContext();
  if (!staff) return NextResponse.json({ error: "Your session has ended. Please sign in again." }, { status: 401 });
  const config = supabaseConfig();
  if (!config) return NextResponse.json({ error: "Staff updates are temporarily unavailable." }, { status: 503 });
  const parsed = await readJsonBody(request, 4_096);
  if (!parsed.ok || !parsed.value || typeof parsed.value !== "object") return NextResponse.json({ error: "Check the request update and try again." }, { status: 400 });
  const values = parsed.value as Values;
  const action = values.action;
  const enquiryId = values.enquiryId;
  if (!isId(enquiryId)) return NextResponse.json({ error: "That request could not be found." }, { status: 400 });
  const base = `${config.url}/rest/v1/enquiries`;
  const headers = { apikey: config.anonKey, Authorization: `Bearer ${staff.accessToken}` };
  const idQuery = new URLSearchParams({ select: "id,code,phone,sms_consent,status,assigned_to,service", id: `eq.${enquiryId}`, limit: "1" });
  const currentResponse = await fetch(`${base}?${idQuery}`, { headers, cache: "no-store" });
  if (!currentResponse.ok) return NextResponse.json({ error: "Could not check the current request status." }, { status: 502 });
  const currentRows = (await currentResponse.json()) as { id: string; code: string; phone: string; sms_consent: boolean; status: string; assigned_to: string | null; service: string }[];
  const current = currentRows[0];
  if (!current) return NextResponse.json({ error: "That request could not be found." }, { status: 404 });

  let patch: Record<string, unknown>;
  if (staff.profile.role === "admin") {
    if (action === "accept" && current.status === "new") patch = { status: "accepted" };
    else if (action === "decline" && ["new", "accepted", "assigned", "reassignment_needed"].includes(current.status)) {
      patch = { status: "declined", assigned_to: null };
    }
    else if (action === "delete" && current.status === "new") patch = { status: "deleted" };
    else if (action === "delete" && current.status === "reassignment_needed") {
      return deleteEnquiryRecord(base, new URLSearchParams({ id: `eq.${enquiryId}`, status: "eq.reassignment_needed" }), staff.accessToken, config.anonKey);
    }
    else if (action === "delete" && ["accepted", "assigned", "confirmed", "on_the_way", "on_site", "payment_confirmed", "working", "approval_pending", "completion_approved", "done", "declined"].includes(current.status)) {
      return deleteEnquiryRecord(base, new URLSearchParams({ id: `eq.${enquiryId}`, status: `eq.${current.status}` }), staff.accessToken, config.anonKey);
    }
    else if (action === "confirm_payment" && current.status === "on_site" && current.assigned_to) patch = { status: "payment_confirmed" };
    else if (action === "unassign" && current.assigned_to && ["assigned", "confirmed", "on_the_way", "on_site", "payment_confirmed", "working", "approval_pending", "completion_approved"].includes(current.status)) patch = { status: "reassignment_needed", assigned_to: null };
    else if (action === "assign" && ["accepted", "reassignment_needed"].includes(current.status) && isId(values.technicianId)) {
      const profileQuery = new URLSearchParams({ select: "id,skill,active,role", id: `eq.${values.technicianId}`, limit: "1" });
      const profileResponse = await fetch(`${config.url}/rest/v1/profiles?${profileQuery}`, { headers, cache: "no-store" });
      const profiles = profileResponse.ok ? (await profileResponse.json()) as { id: string; skill: string; active: boolean; role: string }[] : [];
      const technician = profiles[0];
      const requiredSkill = current.service.toLowerCase();
      if (!technician || technician.role !== "technician" || !technician.active || ![requiredSkill, "both"].includes(technician.skill)) {
        return NextResponse.json({ error: "Choose an active technician with the matching service skill." }, { status: 400 });
      }
      patch = { status: "assigned", assigned_to: technician.id };
    } else return NextResponse.json({ error: "This request can no longer be changed that way." }, { status: 409 });
  } else {
    if (current.assigned_to !== staff.profile.id) {
      return NextResponse.json({ error: action === "delete" ? "You can only delete a job assigned to you." : "You can only update a job assigned to you." }, { status: 403 });
    }
    if (action === "delete") {
      if (current.status !== "done") return NextResponse.json({ error: "Only completed jobs can be deleted." }, { status: 409 });
      return deleteEnquiryRecord(base, new URLSearchParams({ id: `eq.${enquiryId}`, assigned_to: `eq.${staff.profile.id}`, status: "eq.done" }), staff.accessToken, config.anonKey);
    }
    if (action === "decline" && current.status === "assigned") patch = { status: "reassignment_needed", assigned_to: null };
    else if (action === "accept" && current.status === "assigned") patch = { status: "confirmed" };
    else if (action !== "advance") return NextResponse.json({ error: "This job cannot move to that step." }, { status: 409 });
    else {
      const nextByStatus: Record<string, string> = { confirmed: "on_the_way", on_the_way: "on_site", payment_confirmed: "working", working: "approval_pending", completion_approved: "done" };
      if (values.nextStatus !== nextByStatus[current.status]) return NextResponse.json({ error: "This job cannot move to that step." }, { status: 409 });
      patch = { status: nextByStatus[current.status] };
    }
  }

  const patchQuery = new URLSearchParams({ id: `eq.${enquiryId}`, status: `eq.${current.status}` });
  if (staff.profile.role === "technician") patchQuery.set("assigned_to", `eq.${staff.profile.id}`);
  const response = await dbRequest(`${base}?${patchQuery}`, staff.accessToken, config.anonKey, { method: "PATCH", body: JSON.stringify(patch) });
  if (!response.ok) {
    const detail = await response.text();
    console.error("Staff request update failed.", {
      status: response.status,
      action,
      currentStatus: current.status,
      nextStatus: patch.status,
      detail: detail.slice(0, 400),
    });
    return NextResponse.json({ error: "The update was blocked. Refresh the page and try again." }, { status: response.status === 401 ? 401 : 409 });
  }
  const rows = (await response.json()) as unknown[];
  if (!rows.length) return NextResponse.json({ error: "The request changed. Refresh the page and try again." }, { status: 409 });
  const smsMessage = typeof patch.status === "string" ? customerStatusSms(current.code, patch.status) : null;
  if (!smsMessage) return NextResponse.json({ ok: true });
  const smsStatus = await sendCustomerSms({ phone: current.phone, consent: current.sms_consent, message: smsMessage });
  return NextResponse.json({ ok: true, smsStatus });
}
