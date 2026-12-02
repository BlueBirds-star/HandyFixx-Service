import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffContext, staffSessionNeedsRefresh, supabaseConfig } from "@/lib/staff-auth";
import { StaffJob, StaffLogout, StaffTechnician } from "@/components/staff-forms";
import { SiteHeader } from "@/components/site-header";
import { AdminWorkspace } from "@/components/admin-workspace";

type Enquiry = Omit<StaffJob, "updates">;

async function AdminContent() {
  const staff = await getStaffContext();
  if (!staff) redirect(await staffSessionNeedsRefresh() ? "/api/auth/refresh?next=/admin" : "/login");
  if (staff.profile.role !== "admin") redirect("/technician");
  const config = supabaseConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceKey) return <main className="staff-page"><p className="staff-error">Staff data is temporarily unavailable.</p></main>;

  const headers = { apikey: config.anonKey, Authorization: `Bearer ${staff.accessToken}` };
  const enquiryQuery = new URLSearchParams({ select: "id,code,full_name,email,phone,address,service,job_description,is_emergency,status,assigned_to,created_at", status: "not.eq.deleted", order: "is_emergency.desc,created_at.desc", limit: "100" });
  const technicianQuery = new URLSearchParams({ select: "id,full_name,address,phone,skill,active", role: "eq.technician", order: "full_name.asc" });
  const [enquiriesResponse, teamResponse, authUsersResponse] = await Promise.all([
    fetch(`${config.url}/rest/v1/enquiries?${enquiryQuery}`, { headers, cache: "no-store" }),
    fetch(`${config.url}/rest/v1/profiles?${technicianQuery}`, { headers, cache: "no-store" }),
    fetch(`${config.url}/auth/v1/admin/users?page=1&per_page=1000`, { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` }, cache: "no-store" }),
  ]);
  if (!enquiriesResponse.ok || !teamResponse.ok || !authUsersResponse.ok) return <main className="staff-page"><p className="staff-error">Could not load admin workspace data. Please refresh the page.</p></main>;
  const enquiries = (await enquiriesResponse.json()) as Enquiry[];
  const technicianProfiles = (await teamResponse.json()) as Omit<StaffTechnician, "email">[];
  const authUsers = (await authUsersResponse.json()) as { users?: { id?: string; email?: string }[] };
  const emailById = new Map<string, string>();
  for (const user of authUsers.users ?? []) if (typeof user.id === "string") emailById.set(user.id, user.email ?? "");
  const technicians: StaffTechnician[] = technicianProfiles.map((profile) => ({ ...profile, email: emailById.get(profile.id) ?? "" }));
  const ids = enquiries.map((item) => item.id);
  const updateQuery = new URLSearchParams({ select: "enquiry_id,status,message,created_at", order: "created_at.asc" });
  if (ids.length) updateQuery.set("enquiry_id", `in.(${ids.join(",")})`);
  const updatesResponse = ids.length ? await fetch(`${config.url}/rest/v1/job_updates?${updateQuery}`, { headers, cache: "no-store" }) : null;
  if (updatesResponse && !updatesResponse.ok) return <main className="staff-page"><p className="staff-error">Could not load request timelines. Please refresh the page.</p></main>;
  const updates = updatesResponse ? (await updatesResponse.json()) as ({ enquiry_id: string; status: string; message: string; created_at: string })[] : [];
  const declinedByName = new Map<string, string>();
  for (const update of updates) {
    if (update.status !== "reassignment_needed") continue;
    declinedByName.delete(update.enquiry_id);
    const match = update.message.match(/^Technician (.+?) declined this assignment\./);
    if (match) declinedByName.set(update.enquiry_id, match[1]);
  }
  const jobs: StaffJob[] = enquiries.map((enquiry) => ({ ...enquiry, declined_by_name: declinedByName.get(enquiry.id) ?? null, updates: updates.filter((update) => update.enquiry_id === enquiry.id).map(({ status, message, created_at }) => ({ status, message, created_at })) }));

  return <main className="staff-page"><div className="staff-page__top"><Link className="tracking-home-link" href="/?skipIntro=1">← Back to HandyFix</Link><StaffLogout /></div><header className="staff-page__heading"><div><p className="eyebrow">Admin workspace</p><h1>Workspace</h1><p>Choose a tool below to manage staff and service requests.</p></div><span>{staff.profile.full_name}</span></header><AdminWorkspace jobs={jobs} technicians={technicians} /></main>;
}

export default function AdminPage() {
  return <><SiteHeader variant="theme-only" hideBrandNameOnMobile /><Suspense fallback={<main className="staff-page"><p>Loading admin workspace…</p></main>}><AdminContent /></Suspense></>;
}
