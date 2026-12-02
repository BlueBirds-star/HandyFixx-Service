import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffContext, staffSessionNeedsRefresh, supabaseConfig } from "@/lib/staff-auth";
import { StaffActions, StaffJob, StaffLogout } from "@/components/staff-forms";
import { SiteHeader } from "@/components/site-header";

async function TechnicianContent() {
  const staff = await getStaffContext();
  if (!staff) redirect(await staffSessionNeedsRefresh() ? "/api/auth/refresh?next=/technician" : "/login");
  if (staff.profile.role !== "technician") redirect("/admin");
  const config = supabaseConfig();
  if (!config) return <main className="staff-page"><p className="staff-error">Staff data is temporarily unavailable.</p></main>;
  const headers = { apikey: config.anonKey, Authorization: `Bearer ${staff.accessToken}` };
  const query = new URLSearchParams({ select: "id,code,full_name,phone,address,service,job_description,is_emergency,status,assigned_to,created_at", assigned_to: `eq.${staff.profile.id}`, status: "not.eq.deleted", order: "is_emergency.desc,created_at.desc", limit: "100" });
  const response = await fetch(`${config.url}/rest/v1/enquiries?${query}`, { headers, cache: "no-store" });
  if (!response.ok) return <main className="staff-page"><p className="staff-error">Could not load your assigned jobs. Please refresh the page.</p></main>;
  const jobs = (await response.json()) as Omit<StaffJob, "updates">[];
  const ids = jobs.map((job) => job.id);
  const updateQuery = new URLSearchParams({ select: "enquiry_id,status,message,created_at", order: "created_at.asc" });
  if (ids.length) updateQuery.set("enquiry_id", `in.(${ids.join(",")})`);
  const updateResponse = ids.length ? await fetch(`${config.url}/rest/v1/job_updates?${updateQuery}`, { headers, cache: "no-store" }) : null;
  if (updateResponse && !updateResponse.ok) return <main className="staff-page"><p className="staff-error">Could not load job timelines. Please refresh the page.</p></main>;
  const updates = updateResponse ? (await updateResponse.json()) as ({ enquiry_id: string; status: string; message: string; created_at: string })[] : [];
  const withUpdates: StaffJob[] = jobs.map((job) => ({ ...job, updates: updates.filter((update) => update.enquiry_id === job.id).map(({ status, message, created_at }) => ({ status, message, created_at })) }));
  return <main className="staff-page"><div className="staff-page__top"><Link className="tracking-home-link" href="/?skipIntro=1">← Back to HandyFix</Link><StaffLogout /></div><header className="staff-page__heading"><div><p className="eyebrow">Technician workspace</p><h1>Your assigned jobs</h1><p>Move each job forward to keep the customer updated.</p></div><span>{staff.profile.full_name}</span></header><StaffActions role="technician" jobs={withUpdates} technicians={[]} /></main>;
}

export default function TechnicianPage() {
  return <><SiteHeader variant="theme-only" hideBrandNameOnMobile /><Suspense fallback={<main className="staff-page"><p>Loading technician workspace…</p></main>}><TechnicianContent /></Suspense></>;
}
