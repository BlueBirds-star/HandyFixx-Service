"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CustomerSmsStatus } from "@/lib/customer-sms";

export function PasswordField({ name, autoComplete, minLength, maxLength, required = true, placeholder }: { name: string; autoComplete: string; minLength?: number; maxLength?: number; required?: boolean; placeholder?: string }) {
  const [visible, setVisible] = useState(false);

  return <span className="password-field">
    <input name={name} type={visible ? "text" : "password"} required={required} autoComplete={autoComplete} minLength={minLength} maxLength={maxLength} placeholder={placeholder} />
    <button className="password-field__toggle" type="button" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={() => setVisible((current) => !current)}>
      {visible ? "Hide" : "Show"}
    </button>
  </span>;
}

export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const values = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: values.get("email"), password: values.get("password") }) });
      const result = (await response.json()) as { error?: string; destination?: string };
      if (!response.ok || !result.destination) { setError(result.error ?? "Sign-in could not be completed."); return; }
      router.replace(result.destination); router.refresh();
    } catch { setError("Sign-in is temporarily unavailable. Please try again."); }
    finally { setBusy(false); }
  }

  return <form className="staff-form" onSubmit={submit}>
    <label>Email address<input autoComplete="username" name="email" type="email" required maxLength={254} /></label>
    <label>Password<PasswordField name="password" autoComplete="current-password" maxLength={256} /></label>
    {error && <p className="staff-error" role="alert">{error}</p>}
    <button className="button button--primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    <Link className="staff-recovery-link" href="/forgot-password">Forgot password?</Link>
  </form>;
}

export type StaffJob = { id: string; code: string; full_name: string; email?: string; phone: string; address: string; service: string; job_description: string; is_emergency: boolean; status: string; assigned_to: string | null; declined_by_name?: string | null; created_at: string; updates: { status: string; message: string; created_at: string }[] };
export type StaffTechnician = { id: string; full_name: string; email: string; address: string; phone: string; skill: string; active: boolean };
export type AdminView = "add-technician" | "technicians" | "client-requests" | "assigned-requests";

const hiddenAdminUpdateStatuses = new Set(["new", "accepted", "assigned"]);

const jobProgressPhases = [
  { status: "confirmed", label: "Technician accept job" },
  { status: "on_the_way", label: "Technician on the way" },
  { status: "on_site", label: "Technician is on site" },
  { status: "payment_confirmed", label: "Admin confirmed payment" },
  { status: "working", label: "Job in progress" },
  { status: "approval_pending", label: "Waiting for client approval" },
  { status: "completion_approved", label: "Client approved completion" },
  { status: "done", label: "Job done" },
] as const;

async function sendStaffAction(path: string, body: Record<string, string>): Promise<{ smsStatus?: CustomerSmsStatus }> {
  const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const result = (await response.json()) as { error?: string; smsStatus?: CustomerSmsStatus };
  if (!response.ok) throw new Error(result.error ?? "The update could not be saved.");
  return result;
}

export function StaffActions({ role, jobs, technicians, adminView }: { role: "admin" | "technician"; jobs: StaffJob[]; technicians: StaffTechnician[]; adminView?: AdminView }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [deletedRequestIds, setDeletedRequestIds] = useState<Set<string>>(() => new Set());
  const router = useRouter();

  async function act(key: string, body: Record<string, string>) {
    setBusy(key); setError(""); setMessage("");
    try {
      const result = await sendStaffAction("/api/staff/requests", body);
      const actionMessage = body.action === "accept"
        ? "Request accepted. The customer can see the update on their tracking page."
        : body.action === "confirm_payment"
          ? "Payment confirmed. The technician can now start work."
        : body.action === "unassign"
          ? "Request returned to Client Requests for reassignment."
        : body.action === "assign"
          ? "Technician assigned. The request is now in Assigned Requests."
        : body.action === "decline"
          ? (role === "admin"
            ? "Request declined. The customer can see this update on their tracking page."
            : "Request returned to the admin for reassignment without notifying the customer.")
        : body.action === "delete"
          ? (role === "technician" ? "Completed job details deleted." : adminView === "assigned-requests" ? "Job details deleted from Assigned Requests." : "Request deleted and removed from the client request dashboard.")
          : "Saved. The request timeline has been updated.";
      const smsMessage = result.smsStatus === "submitted"
        ? " The update was submitted to the SMS provider."
        : result.smsStatus === "failed" || result.smsStatus === "not_configured"
          ? " SMS could not be sent; the update is still on the tracking page."
          : result.smsStatus === "not_consented"
            ? " The customer did not opt in to SMS; the update is on the tracking page."
            : "";
      setMessage(actionMessage + smsMessage);
      if (body.action === "delete") {
        setDeleteConfirmationId(null);
        setDeletedRequestIds((current) => new Set(current).add(key));
      }
      router.refresh();
    }
    catch (issue) { setError(issue instanceof Error ? issue.message : "The update could not be saved."); }
    finally { setBusy(""); }
  }

  async function addTechnician(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy("team"); setError(""); setMessage("");
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      await sendStaffAction("/api/staff/team", { fullName: String(values.get("fullName") ?? ""), email: String(values.get("email") ?? ""), address: String(values.get("address") ?? ""), phone: String(values.get("phone") ?? ""), password: String(values.get("password") ?? ""), skill: String(values.get("skill") ?? "") });
      form.reset(); setMessage("Technician account created."); router.refresh();
    } catch (issue) { setError(issue instanceof Error ? issue.message : "The account could not be created."); }
    finally { setBusy(""); }
  }

  function renderDeleteConfirmation(job: StaffJob, description: string) {
    return <div className="staff-job__delete-confirmation" role="group" aria-label={`Confirm deletion of job ${job.code}`}>
      <div><strong>Delete job details for {job.code}?</strong><p>{description}</p></div>
      <button className="button button--danger" type="button" disabled={busy === job.id} onClick={() => void act(job.id, { action: "delete", enquiryId: job.id })}>{busy === job.id ? "Deleting…" : "Confirm delete"}</button>
      <button className="button button--quiet" type="button" disabled={busy === job.id} onClick={() => setDeleteConfirmationId(null)}>Cancel</button>
    </div>;
  }

  function renderProgressChecklist(job: StaffJob) {
    const currentPhaseIndex = jobProgressPhases.findIndex((phase) => phase.status === job.status);
    return (
      <ul className="staff-progress-list" aria-label="Job progress milestones">
        {jobProgressPhases.map((phase, index) => {
          const completed = currentPhaseIndex >= index;
          const matchingUpdate = completed
            ? [...job.updates].reverse().find((update) => update.status === phase.status)
            : undefined;
          return (
            <li key={phase.status} className={`staff-progress-item${completed ? " is-done" : ""}`}>
              <span className="staff-progress-item__badge" aria-hidden="true">
                {completed ? "✓" : ""}
              </span>
              <div className="staff-progress-item__content">
                <strong>{phase.label}</strong>
                <span>
                  {completed
                    ? matchingUpdate
                      ? `Completed · ${new Date(matchingUpdate.created_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" })}`
                      : "Completed"
                    : "Pending"}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  function actionsFor(job: StaffJob) {
    if (role === "technician") {
      if (job.status === "assigned") return <div className="staff-job__actions"><button className="button button--primary" disabled={busy === job.id} onClick={() => void act(job.id, { action: "accept", enquiryId: job.id })}>Accept job</button><button className="staff-text-button staff-text-button--danger" disabled={busy === job.id} onClick={() => void act(job.id, { action: "decline", enquiryId: job.id })}>Decline job</button></div>;
      if (job.status === "done") {
        if (deleteConfirmationId === job.id) return renderDeleteConfirmation(job, "This permanently removes the completed job details from HandyFix.");
        return <div className="staff-job__actions"><span className="staff-muted">Job marked complete.</span><button className="staff-text-button staff-text-button--danger" type="button" disabled={busy === job.id} onClick={() => { setError(""); setMessage(""); setDeleteConfirmationId(job.id); }}>Delete job details</button></div>;
      }
      if (job.status === "approval_pending") return <p className="staff-muted">Waiting for the client to approve completion.</p>;
      if (job.status === "on_site") return <p className="staff-muted">Waiting for the admin to confirm payment before work can begin.</p>;
      const next: Record<string, string> = { assigned: "confirmed", confirmed: "on_the_way", on_the_way: "on_site", payment_confirmed: "working", working: "approval_pending", completion_approved: "done" };
      const status = next[job.status];
      if (!status) return <p className="staff-muted">No action needed for this request.</p>;
      const label: Record<string, string> = { confirmed: "Accept job", on_the_way: "On the way", on_site: "On site", working: "Job in progress", approval_pending: "Job done", done: "Job done" };
      return <button className="button button--primary" disabled={busy === job.id} onClick={() => void act(job.id, { action: "advance", enquiryId: job.id, nextStatus: status })}>{busy === job.id ? "Saving…" : label[status]}</button>;
    }
    if (job.status === "new") return <div className="staff-job__actions"><button className="button button--primary" disabled={busy === job.id} onClick={() => void act(job.id, { action: "accept", enquiryId: job.id })}>Accept request</button><button className="button button--quiet" type="button" disabled={busy === job.id} onClick={() => void act(job.id, { action: "decline", enquiryId: job.id })}>Decline request</button><button className="staff-text-button staff-text-button--danger" disabled={busy === job.id} onClick={() => void act(job.id, { action: "delete", enquiryId: job.id })}>Delete request</button></div>;
    if (job.assigned_to && ["assigned", "confirmed", "on_the_way", "on_site", "payment_confirmed", "working", "approval_pending", "completion_approved"].includes(job.status)) return <div className="staff-job__actions">{job.status === "on_site" && <button className="button button--primary" type="button" disabled={busy === job.id} onClick={() => void act(job.id, { action: "confirm_payment", enquiryId: job.id })}>{busy === job.id ? "Saving…" : "Confirm payment received"}</button>}<button className="button button--quiet" type="button" disabled={busy === job.id} onClick={() => void act(job.id, { action: "unassign", enquiryId: job.id })}>{busy === job.id ? "Saving…" : "Return to Client Requests for reassignment"}</button></div>;
    if (job.status === "accepted" || job.status === "reassignment_needed") {
      if (job.status === "reassignment_needed" && deleteConfirmationId === job.id) {
        return renderDeleteConfirmation(job, "This permanently removes the declined job details from HandyFix.");
      }
      const assignSelect = <label className="staff-assign">{job.status === "reassignment_needed" ? "Reassign technician" : "Assign technician"}<select value={job.assigned_to ?? ""} onChange={(event) => void act(job.id, { action: "assign", enquiryId: job.id, technicianId: event.target.value })}><option value="">Choose a technician</option>{technicians.filter((tech) => tech.active && (tech.skill === "both" || tech.skill === job.service.toLowerCase())).map((tech) => <option key={tech.id} value={tech.id}>{tech.full_name}</option>)}</select></label>;
      const declineButton = <button className="button button--quiet" type="button" disabled={busy === job.id} onClick={() => void act(job.id, { action: "decline", enquiryId: job.id })}>Decline request</button>;
      if (job.status === "reassignment_needed") {
        return <div className="staff-job__actions">{assignSelect}{declineButton}<button className="staff-text-button staff-text-button--danger" type="button" disabled={busy === job.id} onClick={() => { setError(""); setMessage(""); setDeleteConfirmationId(job.id); }}>Delete job details</button></div>;
      }
      return <div className="staff-job__actions">{assignSelect}{declineButton}</div>;
    }
    const assignedName = job.assigned_to ? technicians.find((tech) => tech.id === job.assigned_to)?.full_name ?? "a technician" : null;
    if (job.status === "done") return <p className="staff-muted">{assignedName ? `Completed by ${assignedName}.` : "Job completed."}</p>;
    return <p className="staff-muted">{assignedName ? `Assigned to ${assignedName}.` : "No further action needed."}</p>;
  }

  const visibleJobs = jobs.filter((job) => !deletedRequestIds.has(job.id));
  const sectionJobs = role === "admin" && adminView === "client-requests"
    ? visibleJobs.filter((job) => job.status === "new" || job.status === "reassignment_needed")
    : role === "admin" && adminView === "assigned-requests"
      ? visibleJobs.filter((job) => job.status !== "new" && job.status !== "reassignment_needed" && job.status !== "deleted")
      : visibleJobs;
  const displayedJobs = sectionJobs;

  return <>
    {(error || message) && <p className={error ? "staff-error" : "staff-success"} role="status">{error || message}</p>}
    {role === "admin" && adminView === "add-technician" && <section className="staff-panel" aria-labelledby="staff-team-heading">
      <div className="staff-panel__heading"><div><p className="eyebrow">Staff</p><h2 id="staff-team-heading">Add technician</h2></div><p>Create a staff account and choose the services they handle.</p></div>
      <form className="staff-form staff-form--grid" onSubmit={addTechnician}>
        <label>Full name<input name="fullName" required maxLength={120} autoComplete="name" /></label>
        <label>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        <label>Address<input name="address" required maxLength={500} autoComplete="street-address" /></label>
        <label>Phone number<input name="phone" type="tel" required minLength={7} maxLength={30} pattern="[+0-9() .-]{7,30}" title="Use 7 to 30 digits, spaces, or common phone punctuation." autoComplete="tel" /></label>
        <label>Initial password<PasswordField name="password" autoComplete="new-password" minLength={10} maxLength={128} /></label>
        <label>Service skill<select name="skill" required defaultValue="plumbing"><option value="plumbing">Plumbing</option><option value="electrical">Electrical</option><option value="both">Both services</option></select></label>
        <button className="button button--primary" disabled={busy === "team"}>{busy === "team" ? "Creating…" : "Create account"}</button>
      </form>
    </section>}
    {!(role === "admin" && adminView === "add-technician") && <>
    {role === "admin" && <div className="admin-requests-heading"><h2>{adminView === "client-requests" ? "Client requests" : "Assigned requests"}</h2><p>{adminView === "client-requests" ? "Review new requests, reassign declined jobs to another technician, or delete them from the queue." : "Assign accepted requests and follow their progress."}</p></div>}
    <div className="staff-jobs">{displayedJobs.map((job) => {
      const assignedTechnician = job.assigned_to ? technicians.find((tech) => tech.id === job.assigned_to) : undefined;
      const displayedUpdates = role === "admin" ? job.updates.filter((update) => !hiddenAdminUpdateStatuses.has(update.status)) : job.updates;
      return <article className="staff-job" key={job.id}>
      <div className="staff-job__heading"><div><p className="eyebrow">{job.code}</p><h2>{job.service}{job.is_emergency ? <span className="staff-emergency">Emergency</span> : null}</h2><p className="staff-muted">{new Date(job.created_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" })}</p>{job.status === "reassignment_needed" && job.declined_by_name && <p className="staff-muted">Declined by {job.declined_by_name} · Ready to reassign</p>}</div><span className={`status-badge status-badge--${job.status}`}>{job.status === "reassignment_needed" ? job.declined_by_name ? "Declined" : "Reassignment needed" : job.status.replaceAll("_", " ")}</span></div>
      <dl className="staff-job__details"><div><dt>Customer</dt><dd>{job.full_name}</dd></div><div><dt>Service</dt><dd>{job.service}</dd></div>{role === "admin" && job.email && <div><dt>Email</dt><dd><a href={`mailto:${job.email}`}>{job.email}</a></dd></div>}<div><dt>Phone</dt><dd><a href={`tel:${job.phone.replace(/[^+\d]/g, "")}`}>{job.phone}</a></dd></div><div className="staff-job__address"><dt>Address</dt><dd>{job.address}</dd></div>{role === "admin" && adminView === "assigned-requests" && <div><dt>Assigned technician</dt><dd>{assignedTechnician ? assignedTechnician.full_name : job.assigned_to ? "Assigned technician" : "Not assigned yet"}</dd></div>}<div className="staff-job__description"><dt>Job description</dt><dd>{job.job_description || "No description provided."}</dd></div></dl>
      <div className="staff-job__action-row">{role === "admin" && adminView === "assigned-requests" ? deleteConfirmationId === job.id ? renderDeleteConfirmation(job, "This permanently removes the request and its job details from HandyFix.") : <div className="staff-job__actions">{actionsFor(job)}<button className="staff-text-button staff-text-button--danger" type="button" disabled={busy === job.id} onClick={() => { setError(""); setMessage(""); setDeleteConfirmationId(job.id); }}>Delete job details</button></div> : actionsFor(job)}</div>
      <details className="staff-history"><summary>Request updates ({displayedUpdates.length})</summary>{(role === "technician" || (role === "admin" && adminView === "assigned-requests")) && renderProgressChecklist(job)}{displayedUpdates.length > 0 && <ol>{displayedUpdates.map((update, index) => <li key={`${update.created_at}-${index}`}><strong>{update.status.replaceAll("_", " ")}</strong><span>{update.message}</span><time dateTime={update.created_at}>{new Date(update.created_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" })}</time></li>)}</ol>}</details>
    </article>;
    })}{displayedJobs.length === 0 && <div className="staff-empty"><h2>{role === "technician" ? "No requests to show" : adminView === "client-requests" ? "No client requests" : "No assigned requests yet"}</h2><p>{role === "technician" ? "Assigned jobs will appear here when they are ready for your work." : adminView === "client-requests" ? "New requests and jobs declined by technicians will appear here." : "Accepted requests will appear here when they are ready for technician assignment."}</p></div>}</div>
    </>}
  </>;
}

export function TechnicianProfiles({ technicians }: { technicians: StaffTechnician[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function saveProfile(event: FormEvent<HTMLFormElement>, technicianId: string) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const values = new FormData(event.currentTarget);
    const password = String(values.get("password") ?? "");
    if (password.length > 0 && (password.length < 10 || password.length > 128)) {
      setError("Enter a new password with 10 to 128 characters, or leave it blank to keep the current password.");
      setBusy(false);
      return;
    }
    try {
      const response = await fetch("/api/staff/team", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          technicianId,
          fullName: String(values.get("fullName") ?? ""),
          email: String(values.get("email") ?? ""),
          address: String(values.get("address") ?? ""),
          phone: String(values.get("phone") ?? ""),
          skill: String(values.get("skill") ?? ""),
          active: values.get("active") === "true",
          ...(password ? { password } : {}),
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "The technician profile could not be saved.");
      setMessage(password ? "Technician profile and password updated." : "Technician profile updated.");
      setEditingId(null); router.refresh();
    } catch (issue) { setError(issue instanceof Error ? issue.message : "The technician profile could not be saved."); }
    finally { setBusy(false); }
  }

  async function deleteTechnician(technician: StaffTechnician) {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/staff/team", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ technicianId: technician.id }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "The technician account could not be deleted.");
      setMessage(`${technician.full_name}’s account was deleted and their sign-in access was removed.`);
      setEditingId(null); setDeleteConfirmationId(null); router.refresh();
    } catch (issue) { setError(issue instanceof Error ? issue.message : "The technician account could not be deleted."); }
    finally { setBusy(false); }
  }

  return <section className="staff-panel" aria-labelledby="technician-profiles-heading">
    <div className="staff-panel__heading"><div><p className="eyebrow">Team management</p><h2 id="technician-profiles-heading">Technicians</h2></div><p>View and update technician account and service details.</p></div>
    {(error || message) && <p className={error ? "staff-error" : "staff-success"} role="status">{error || message}</p>}
    {technicians.length ? <div className="technician-profile-list">{technicians.map((tech) => <article className="technician-profile" key={tech.id}>
      <div className="technician-profile__heading"><div><h3>{tech.full_name}</h3><p>{tech.skill === "both" ? "Plumbing and electrical" : tech.skill === "plumbing" ? "Plumbing" : "Electrical"}</p></div><span className={`status-badge${tech.active ? "" : " status-badge--declined"}`}>{tech.active ? "Active" : "Inactive"}</span><div className="technician-profile__heading-actions"><button className="button button--quiet" type="button" aria-expanded={editingId === tech.id} onClick={() => { setError(""); setMessage(""); setEditingId(editingId === tech.id ? null : tech.id); }}>{editingId === tech.id ? "Close editor" : "Edit profile"}</button><button className="technician-profile__delete-button" type="button" onClick={() => { setError(""); setMessage(""); setDeleteConfirmationId(deleteConfirmationId === tech.id ? null : tech.id); }}>Delete technician</button></div></div>
      {deleteConfirmationId === tech.id && <div className="technician-profile__delete-confirmation" role="group" aria-label={`Confirm deletion of ${tech.full_name}`}><div><strong>Delete {tech.full_name}?</strong><p>This permanently deletes their sign-in account. Reassign or complete their active jobs first.</p></div><button className="button button--danger" type="button" disabled={busy} onClick={() => void deleteTechnician(tech)}>{busy ? "Deleting…" : "Confirm delete"}</button><button className="button button--quiet" type="button" disabled={busy} onClick={() => setDeleteConfirmationId(null)}>Cancel</button></div>}
      {editingId === tech.id && <form className="staff-form staff-form--grid technician-profile__form" onSubmit={(event) => void saveProfile(event, tech.id)}>
        <label>Full name<input name="fullName" required maxLength={120} defaultValue={tech.full_name} autoComplete="name" /></label>
        <label>Email address<input name="email" type="email" required maxLength={254} defaultValue={tech.email} autoComplete="email" /></label>
        <label>Address<input name="address" required maxLength={500} defaultValue={tech.address} autoComplete="street-address" /></label>
        <label>Phone number<input name="phone" type="tel" required minLength={7} maxLength={30} pattern="[+0-9() .-]{7,30}" title="Use 7 to 30 digits, spaces, or common phone punctuation." defaultValue={tech.phone} autoComplete="tel" /></label>
        <label>Service skill<select name="skill" required defaultValue={tech.skill}><option value="plumbing">Plumbing</option><option value="electrical">Electrical</option><option value="both">Both services</option></select></label>
        <label>Account status<select name="active" required defaultValue={tech.active ? "true" : "false"}><option value="true">Active</option><option value="false">Inactive</option></select></label>
        <label>New password (optional)<PasswordField name="password" autoComplete="new-password" minLength={10} maxLength={128} required={false} placeholder="Leave blank to keep current password" /></label>
        <div className="technician-profile__actions"><button className="button button--primary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button><button className="button button--quiet" type="button" disabled={busy} onClick={() => setEditingId(null)}>Cancel</button></div>
      </form>}
    </article>)}</div> : <div className="staff-empty"><h2>No technicians yet</h2><p>Accounts you add will appear here for profile updates.</p></div>}
  </section>;
}

export function StaffLogout() {
  return <form action="/api/auth/logout" method="post"><button className="staff-text-button">Sign out</button></form>;
}
