import { NextResponse } from "next/server";
import { getStaffContext, supabaseConfig } from "@/lib/staff-auth";
import { readJsonBody } from "@/lib/security";

export async function POST(request: Request) {
  const staff = await getStaffContext();
  if (!staff || staff.profile.role !== "admin") return NextResponse.json({ error: "Only an active administrator can add staff." }, { status: 403 });
  const config = supabaseConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceKey) return NextResponse.json({ error: "Staff account setup is temporarily unavailable." }, { status: 503 });

  const parsed = await readJsonBody(request, 12_288);
  if (!parsed.ok) return NextResponse.json({ error: "Check the technician details and try again." }, { status: 400 });
  const body = parsed.value;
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
  if (!staff || staff.profile.role !== "admin") return NextResponse.json({ error: "Only an active administrator can edit technician profiles." }, { status: 403 });
  const config = supabaseConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceKey) return NextResponse.json({ error: "Technician profiles are temporarily unavailable." }, { status: 503 });

  const parsed = await readJsonBody(request, 12_288);
  if (!parsed.ok) return NextResponse.json({ error: "Check the technician profile and try again." }, { status: 400 });
  const body = parsed.value;
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Check the technician profile and try again." }, { status: 400 });
  const values = body as Record<string, unknown>;
  const technicianId = typeof values.technicianId === "string" ? values.technicianId : "";
  const fullName = typeof values.fullName === "string" ? values.fullName.trim() : "";
  const email = typeof values.email === "string" ? values.email.trim().toLowerCase() : "";
  const address = typeof values.address === "string" ? values.address.trim() : "";
  const phone = typeof values.phone === "string" ? values.phone.trim() : "";
  const skill = values.skill;
  const active = values.active;
  const rawPassword = values.password;
  const hasPasswordUpdate = typeof rawPassword === "string" && rawPassword.length > 0;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(technicianId) ||
    fullName.length < 1 || fullName.length > 120 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
    address.length < 1 || address.length > 500 ||
    !/^[+0-9() .-]{7,30}$/.test(phone) ||
    !["plumbing", "electrical", "both"].includes(String(skill)) ||
    typeof active !== "boolean" ||
    (rawPassword !== undefined && rawPassword !== null && typeof rawPassword !== "string") ||
    (hasPasswordUpdate && (rawPassword.length < 10 || rawPassword.length > 128))
  ) {
    return NextResponse.json({ error: "Enter a valid name, email, address, phone number, service skill, account status and optional 10-character password." }, { status: 400 });
  }

  const serviceHeaders = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  const profileQuery = new URLSearchParams({ select: "id,full_name,address,phone,skill,active", id: `eq.${technicianId}`, role: "eq.technician" });
  try {
    const [profileResponse, authResponse] = await Promise.all([
      fetch(`${config.url}/rest/v1/profiles?${profileQuery}`, { headers: serviceHeaders, cache: "no-store" }),
      fetch(`${config.url}/auth/v1/admin/users/${technicianId}`, { headers: serviceHeaders, cache: "no-store" }),
    ]);
    if (!profileResponse.ok || !authResponse.ok) return NextResponse.json({ error: "The technician profile could not be loaded." }, { status: 502 });
    const profiles = (await profileResponse.json()) as { id: string; full_name: string; address: string; phone: string; skill: string; active: boolean }[];
    const authUser = (await authResponse.json()) as { email?: string; user_metadata?: Record<string, unknown> };
    const currentProfile = profiles[0];
    if (!currentProfile) return NextResponse.json({ error: "The technician could not be found." }, { status: 404 });

    if (!active && currentProfile.active) {
      const activeJobQuery = new URLSearchParams({ select: "id", assigned_to: `eq.${technicianId}`, status: "in.(assigned,confirmed,on_the_way,on_site,payment_confirmed,working)", limit: "1" });
      const activeJobsResponse = await fetch(`${config.url}/rest/v1/enquiries?${activeJobQuery}`, { headers: serviceHeaders, cache: "no-store" });
      if (!activeJobsResponse.ok) return NextResponse.json({ error: "Assigned jobs could not be checked. Please try again." }, { status: 502 });
      const activeJobs = (await activeJobsResponse.json()) as { id: string }[];
      if (activeJobs.length) return NextResponse.json({ error: "Reassign or complete this technician’s active jobs before making the account inactive." }, { status: 409 });
    }

    const profileUpdate = { full_name: fullName, address, phone, skill, active };
    const profileWrite = await fetch(`${config.url}/rest/v1/profiles?${profileQuery}`, {
      method: "PATCH",
      headers: { ...serviceHeaders, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(profileUpdate),
      cache: "no-store",
    });
    if (!profileWrite.ok) return NextResponse.json({ error: "The technician profile could not be saved." }, { status: 502 });
    const savedProfiles = (await profileWrite.json()) as { id: string }[];
    if (!savedProfiles.length) return NextResponse.json({ error: "The technician could not be found." }, { status: 404 });

    let authUpdate: Response | null = null;
    const authPayload: Record<string, unknown> = {
      email,
      email_confirm: true,
      user_metadata: { ...(authUser.user_metadata ?? {}), full_name: fullName },
    };
    if (hasPasswordUpdate) authPayload.password = rawPassword;

    try {
      authUpdate = await fetch(`${config.url}/auth/v1/admin/users/${technicianId}`, {
        method: "PUT",
        headers: { ...serviceHeaders, "Content-Type": "application/json" },
        body: JSON.stringify(authPayload),
        cache: "no-store",
      });
    } catch { /* The profile is restored below when Auth could not confirm the update. */ }
    if (!authUpdate?.ok) {
      const rollback = await fetch(`${config.url}/rest/v1/profiles?${profileQuery}`, {
        method: "PATCH",
        headers: { ...serviceHeaders, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ full_name: currentProfile.full_name, address: currentProfile.address, phone: currentProfile.phone, skill: currentProfile.skill, active: currentProfile.active }),
        cache: "no-store",
      });
      return NextResponse.json({
        error: rollback.ok
          ? (hasPasswordUpdate ? "The login email or password could not be updated, so the profile changes were canceled." : "The login email could not be updated, so the profile changes were canceled.")
          : (hasPasswordUpdate ? "The login email or password could not be updated and the profile could not be fully restored. Please review the technician account." : "The login email could not be updated and the profile could not be fully restored. Please review the technician account."),
      }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Technician profiles are temporarily unavailable." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const staff = await getStaffContext();
  if (!staff || staff.profile.role !== "admin") return NextResponse.json({ error: "Only an active administrator can delete technician accounts." }, { status: 403 });
  const config = supabaseConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceKey) return NextResponse.json({ error: "Technician account deletion is temporarily unavailable." }, { status: 503 });

  const parsed = await readJsonBody(request, 4_096);
  if (!parsed.ok) return NextResponse.json({ error: "Choose a technician and try again." }, { status: 400 });
  const body = parsed.value;
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Choose a technician and try again." }, { status: 400 });
  const technicianId = typeof (body as Record<string, unknown>).technicianId === "string" ? String((body as Record<string, unknown>).technicianId) : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(technicianId)) {
    return NextResponse.json({ error: "Choose a valid technician account." }, { status: 400 });
  }

  const serviceHeaders = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  const profileQuery = new URLSearchParams({ select: "id", id: `eq.${technicianId}`, role: "eq.technician" });
  const activeJobQuery = new URLSearchParams({ select: "id", assigned_to: `eq.${technicianId}`, status: "in.(assigned,confirmed,on_the_way,on_site,payment_confirmed,working)", limit: "1" });
  try {
    const profileResponse = await fetch(`${config.url}/rest/v1/profiles?${profileQuery}`, { headers: serviceHeaders, cache: "no-store" });
    if (!profileResponse.ok) return NextResponse.json({ error: "The technician account could not be checked." }, { status: 502 });
    const profiles = (await profileResponse.json()) as { id: string }[];
    if (!profiles.length) return NextResponse.json({ error: "This technician no longer exists." }, { status: 404 });

    const activeJobsResponse = await fetch(`${config.url}/rest/v1/enquiries?${activeJobQuery}`, { headers: serviceHeaders, cache: "no-store" });
    if (!activeJobsResponse.ok) return NextResponse.json({ error: "Assigned requests could not be checked. Please try again." }, { status: 502 });
    const activeJobs = (await activeJobsResponse.json()) as { id: string }[];
    if (activeJobs.length) return NextResponse.json({ error: "Reassign or complete this technician’s active jobs before deleting the account." }, { status: 409 });

    const deleteResponse = await fetch(`${config.url}/auth/v1/admin/users/${technicianId}`, { method: "DELETE", headers: serviceHeaders, cache: "no-store" });
    if (!deleteResponse.ok) return NextResponse.json({ error: "The technician account could not be deleted." }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Technician account deletion is temporarily unavailable." }, { status: 503 });
  }
}
