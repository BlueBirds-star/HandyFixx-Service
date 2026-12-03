import Link from "next/link";
import { lookupEnquiry } from "@/lib/tracking";
import { TrackingLiveRefresh } from "@/components/tracking-live-refresh";
import { TrackingApprovalActions } from "@/components/tracking-approval-actions";

const statusLabels: Record<string, string> = {
  new: "Request received",
  accepted: "Accepted",
  assigned: "Technician assigned",
  confirmed: "Technician accepted",
  reassignment_needed: "Being reassigned",
  on_the_way: "On the way",
  on_site: "Technician on site",
  payment_confirmed: "Payment received",
  working: "Work in progress",
  approval_pending: "Waiting for your approval",
  completion_approved: "Completion approved",
  done: "Completed",
  declined: "Unable to take this request",
  deleted: "Request deleted",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(value));
}

export async function TrackingResult({ code }: { code: string }) {
  const result = await lookupEnquiry(code);

  if (result.kind === "not-found") {
    return (
      <section className="tracking-card tracking-card--message" aria-live="polite">
        <p className="eyebrow">Request tracking</p>
        <h1>Code not found</h1>
        <p>We couldn’t find a request with that code. Check it and try again.</p>
        <Link className="button button--primary" href="/track">Try another code</Link>
      </section>
    );
  }

  if (result.kind === "unavailable") {
    return (
      <section className="tracking-card tracking-card--message" role="status">
        <p className="eyebrow">Request tracking</p>
        <h1>Tracking is temporarily unavailable</h1>
        <p>Please try again in a moment, or contact HandyFix for help.</p>
        <Link className="button button--quiet" href="/track">Try again</Link>
      </section>
    );
  }

  const { enquiry } = result;
  const rawPhoneHref = enquiry.technician_phone?.replace(/[^+\d]/g, "");
  const technicianPhoneHref = rawPhoneHref && /\d/.test(rawPhoneHref) ? rawPhoneHref : null;
  const hasTechnicianContact = Boolean(enquiry.technician_name || technicianPhoneHref);
  return (
    <div className="tracking-stack">
      <TrackingLiveRefresh />
      <section className="tracking-card">
        <p className="eyebrow">Request tracking</p>
        <div className="tracking-card__title-row">
          <div><h1>Your request</h1><p className="tracking-code">{enquiry.code}</p></div>
          <span className="status-badge">{statusLabels[enquiry.status]}</span>
        </div>
        {enquiry.is_emergency && <p className="tracking-emergency">Emergency request</p>}
        {enquiry.status === "deleted" && <p className="tracking-deleted">Your request is being deleted by HandyFix and will no longer be processed.</p>}
        {enquiry.status === "completion_approved" && <p>The technician will mark the job done after your approval.</p>}
        <dl className="tracking-details">
          <div><dt>Service</dt><dd>{enquiry.service}</dd></div>
          <div><dt>Submitted</dt><dd>{formatDate(enquiry.created_at)}</dd></div>
        </dl>
        {hasTechnicianContact && <section className="tracking-technician-contact" aria-label="Technician handling your job">
          <h2>Technician handling your job</h2>
          {enquiry.technician_name && <p>{enquiry.technician_name}</p>}
          {technicianPhoneHref && enquiry.technician_phone ? (
            <a href={`tel:${technicianPhoneHref}`}>{enquiry.technician_phone}</a>
          ) : (
            <span className="tracking-technician-contact__note">Phone number unavailable</span>
          )}
        </section>}
      </section>

      {enquiry.status === "approval_pending" && <TrackingApprovalActions code={enquiry.code} />}

      <section className="tracking-card" aria-labelledby="tracking-updates-title">
        <p className="eyebrow">Progress</p>
        <h2 id="tracking-updates-title">Request history and progress</h2>
        {enquiry.updates.length > 0 ? (
          <ol className="tracking-timeline">
            {enquiry.updates.map((update, index) => (
              <li className="tracking-timeline__item" key={`${update.status}-${update.created_at}-${index}`}>
                <span className="tracking-timeline__marker" aria-hidden="true" />
                <div className="tracking-timeline__content">
                  <h3>{statusLabels[update.status]}</h3>
                  <p>{update.message}</p>
                  <time dateTime={update.created_at}>{formatDate(update.created_at)}</time>
                </div>
              </li>
            ))}
          </ol>
        ) : <p>No updates yet. Please check back later.</p>}
      </section>

      <p className="tracking-back"><Link href="/track">Check another code</Link></p>
    </div>
  );
}
