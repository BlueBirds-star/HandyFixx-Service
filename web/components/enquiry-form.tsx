"use client";

import { useState, type FormEvent } from "react";
import { contact } from "@/content/site";

type RequestResult = { code: string; trackingUrl: string };

export function EnquiryForm() {
  const [result, setResult] = useState<RequestResult | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      fullName: data.get("fullName"),
      email: data.get("email"),
      address: data.get("address"),
      phone: data.get("phone"),
      service: data.get("service"),
      isEmergency: data.get("isEmergency") === "on",
    };

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body: { code?: string; error?: string } = await response.json();
      if (!response.ok || !body.code) {
        setError(body.error ?? "We couldn’t send your request. Please try again.");
        return;
      }
      setResult({ code: body.code, trackingUrl: `/track/${body.code}` });
      form.reset();
    } catch {
      setError("We couldn’t connect. Your details are still here; please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="enquiry-success" role="status" aria-live="polite">
        <span className="enquiry-success__icon" aria-hidden="true">✓</span>
        <p className="eyebrow">Request received</p>
        <h3>Thanks. We’ve got your request.</h3>
        <p>Keep this tracking code to check for updates:</p>
        <p className="enquiry-success__code">{result.code}</p>
        <a className="button button--primary" href={result.trackingUrl}>View your request updates</a>
        <p className="enquiry-success__help">For urgent help, call {" "}
          <a href={contact.emergencyHref}>{contact.emergencyNumber}</a> (calls only, {contact.emergencyHours}).
        </p>
        <button className="enquiry-success__again" type="button" onClick={() => setResult(null)}>Send another request</button>
      </div>
    );
  }

  return (
    <form className="enquiry-form" onSubmit={submit}>
      <div className="enquiry-form__fields">
        <label>Full name<input name="fullName" autoComplete="name" required maxLength={120} /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[+0-9() .-]{7,30}" title="Enter a valid Nigerian phone number, including its area or country code if needed." required minLength={7} maxLength={30} /></label>
        <label>Address<input name="address" autoComplete="street-address" required maxLength={500} /></label>
        <label>Service
          <select name="service" defaultValue="" required>
            <option value="" disabled>Choose a service</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Electrical">Electrical</option>
          </select>
        </label>
      </div>
      <label className="enquiry-form__emergency">
        <input name="isEmergency" type="checkbox" />
        <span>
          <strong>Is this an emergency?</strong>
          <small>If a socket is sparking, keep clear and do not touch the socket, connected appliances or exposed wires. If there is a fire or immediate danger, leave the area and contact emergency services. For urgent HandyFix help, call {contact.emergencyNumber} (calls only, {contact.emergencyHours}). Emergency call-outs cost more; the price is discussed after the technician sees the job.</small>
        </span>
      </label>
      <p className="enquiry-form__pricing">We see the job first, then tell you the cost.</p>
      {error && <p className="enquiry-form__error" role="alert">{error}</p>}
      <button className="button button--primary enquiry-form__submit" type="submit" disabled={submitting}>
        {submitting ? "Sending request…" : "Send request"}
      </button>
      <p className="enquiry-form__privacy">Your contact details are used to follow up about this request.</p>
    </form>
  );
}
