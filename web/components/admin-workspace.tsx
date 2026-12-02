"use client";

import { useState } from "react";
import { StaffActions, TechnicianProfiles, type AdminView, type StaffJob, type StaffTechnician } from "@/components/staff-forms";

const adminSections: { id: AdminView; title: string; description: string }[] = [
  { id: "add-technician", title: "Add Technician", description: "Create a technician account and update the team." },
  { id: "technicians", title: "Technician", description: "View and edit technician profiles." },
  { id: "client-requests", title: "Client Requests", description: "Review new requests, reassign declined jobs, or delete them." },
  { id: "assigned-requests", title: "Assigned Requests", description: "Assign accepted requests and follow job progress." },
];

function SectionIcon({ id }: { id: AdminView }) {
  if (id === "add-technician") return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 3 17.5V19m6-9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm10-1v6m-3-3h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  if (id === "technicians") return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19m6-9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm8-2v6m-3-3h6m-2 10h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  if (id === "client-requests") return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5.5h16v14H4zM4 10h4l1.5 3h5L16 10h4M8 5.5V3h8v2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3.5h10v3H7zM6 5H4v16h16V5h-2M8 12h8m-8 4h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function AdminWorkspace({ jobs, technicians }: { jobs: StaffJob[]; technicians: StaffTechnician[] }) {
  const [selected, setSelected] = useState<AdminView | null>(null);
  const clientRequests = jobs.filter((job) => job.status === "new" || job.status === "reassignment_needed").length;
  const assignedRequests = jobs.filter((job) => job.status !== "new" && job.status !== "reassignment_needed" && job.status !== "deleted").length;

  return <>
    <nav className="admin-section-grid" aria-label="Admin tools">
      {adminSections.map((section) => {
        const count = section.id === "add-technician" ? technicians.filter((technician) => technician.active).length : section.id === "technicians" ? technicians.length : section.id === "client-requests" ? clientRequests : assignedRequests;
        const countLabel = section.id === "add-technician" || section.id === "technicians" ? "technicians" : "requests";
        return <button className={`admin-section-card${selected === section.id ? " is-active" : ""}`} key={section.id} type="button" aria-pressed={selected === section.id} aria-controls="admin-section-content" onClick={() => setSelected(section.id)}>
          <span className="admin-section-card__icon"><SectionIcon id={section.id} /></span>
          <span className="admin-section-card__body"><strong>{section.title}</strong><small>{section.description}</small></span>
          <span className="admin-section-card__count" aria-label={`${count} ${countLabel}`}>{count}</span>
        </button>;
      })}
    </nav>
    <section className="admin-section-content" id="admin-section-content" aria-live="polite">
      {selected === "technicians" ? <TechnicianProfiles technicians={technicians} /> : selected && <StaffActions key={selected} role="admin" jobs={jobs} technicians={technicians} adminView={selected} />}
    </section>
  </>;
}
