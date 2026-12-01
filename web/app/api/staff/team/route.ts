import { NextResponse } from "next/server";
import { getStaffContext, supabaseConfig } from "@/lib/staff-auth";

export async function POST(request: Request) {
  const staff = await getStaffContext();
  if (!staff || staff.profile.role !== "admin") return NextResponse.json({ error: "Only an active administrator can add staff." }, { status: 403 });
  const config = supabaseConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceKey) return NextResponse.json({ error: "Staff account setup is temporarily unavailable." }, { status: 503 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Check the technician details and try again." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Check the technician details and try again." }, { status: 400 });
  const values = body as Record<string, unknown>;
  const fullName = typeof values.fullName === "string" ? values.fullName.trim() : "";
  const email = typeof values.email === "string" ? values.email.trim().toLowerCase() : "";
  const address = typeof values.address === "string" ? values.address.trim() : "";
  const phone = typeof values.phone === "string" ? values.phone.trim() : "";
  const password = typeof values.password === "string" ? values.password : "";
  const skill = values.skill;
  if (fullName.length < 1 || fullName.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || address.length < 1 || address.length > 500 || !/^[+0-9() .-]{7,30}$/.test(phone) || password.length < 10 || password.length > 128 || !["plumbing", "electrical", "both"].includes(String(skill))) {
    return NextResponse.json({ error: "Enter a name, valid email, address, valid phone number, 10-character password and service skill." }, { status: 400 });
  }

  try {
    const createResponse = await fetch(`${config.url}/auth/v1/admin/users`, {
      method: "POST", headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { full_name: fullName } }), cache: "no-store",
    });
    const created = (await createResponse.json()) as { id?: unknown; msg?: string; message?: string };
    if (!createResponse.ok || typeof created.id !== "string") {
      const duplicate = createResponse.status === 422;
      return NextResponse.json({ error: duplicate ? "An account may already use this email address." : "The technician account could not be created." }, { status: duplicate ? 409 : 502 });
    }

    const profileResponse = await fetch(`${config.url}/rest/v1/profiles`, {
      method: "POST", headers: { apikey: config.anonKey, Authorization: `Bearer ${staff.accessToken}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ id: created.id, full_name: fullName, address, phone, role: "technician", skill, active: true }), cache: "no-store",
    });
    if (!profileResponse.ok) {
      await fetch(`${config.url}/auth/v1/admin/users/${created.id}`, { method: "DELETE", headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` }, cache: "no-store" });
      return NextResponse.json({ error: "The account could not be linked to a staff profile. No account was kept." }, { status: 502 });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Staff account setup is temporarily unavailable." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const staff = await getStaffContext();
  if (!staff || staff.profile.role !== "admin") return NextResponse.json({ error: "Only an active administrator can update technician details." }, { status: 403 });
  const config = supabaseConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceKey) return NextResponse.json({ error: "Technician details are temporarily unavailable." }, { status: 503 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Enter a valid technician phone number." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Enter a valid technician phone number." }, { status: 400 });
  const values = body as Record<string, unknown>;
  const technicianId = typeof values.technicianId === "string" ? values.technicianId : "";
  const phone = typeof values.phone === "string" ? values.phone.trim() : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(technicianId) || !/^[+0-9() .-]{7,30}$/.test(phone)) {
    return NextResponse.json({ error: "Enter a valid technician phone number." }, { status: 400 });
  }

  const query = new URLSearchParams({ select: "id", id: `eq.${technicianId}`, role: "eq.technician", active: "eq.true" });
  try {
    const response = await fetch(`${config.url}/rest/v1/profiles?${query}`, {
      method: "PATCH",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify({ phone }),
      cache: "no-store",
    });
    if (!response.ok) return NextResponse.json({ error: "The technician phone number could not be saved." }, { status: 502 });
    const updated = (await response.json()) as { id: string }[];
    if (!updated.length) return NextResponse.json({ error: "The active technician could not be found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Technician details are temporarily unavailable." }, { status: 503 });
  }
}
