"use client";

import { useEffect, useState, type FormEvent } from "react";
import { contact } from "@/content/site";
import { PrivacyPolicySections } from "@/components/privacy-policy-content";

type RequestResult = { code: string; trackingUrl: string; smsStatus?: string; adminNotificationStatus?: string };

export function EnquiryForm() {
  const [selectedService, setSelectedService] = useState<"Plumbing" | "Electrical" | "">("");
  const [result, setResult] = useState<RequestResult | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const service = new URLSearchParams(window.location.search).get("service");
    if (service === "Electrical" || service === "Plumbing") setSelectedService(service);
  }, []);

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
      jobDescription: data.get("jobDescription"),
      isEmergency: data.get("isEmergency") === "on",
      smsConsent: data.get("smsConsent") === "on",
      privacyAcknowledged: data.get("privacyAcknowledged") === "on",
    };

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body: { code?: string; error?: string; smsStatus?: string; adminNotificationStatus?: string } = await response.json();
      if (!response.ok || !body.code) {
        setError(body.error ?? "We couldn’t send your request. Please try again.");
        return;
      }
      setResult({ code: body.code, trackingUrl: `/track/${body.code}`, smsStatus: body.smsStatus, adminNotificationStatus: body.adminNotificationStatus });
      form.reset();
    } catch {
      setError("We couldn’t connect. Your details are still here; please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const whatsappMessage = encodeURIComponent(
      `Hello HandyFix, I have submitted a visit request. My tracking code is ${result.code}. Please confirm you received it.`,
    );
    const whatsappNotifyUrl = `${contact.whatsappHref}?text=${whatsappMessage}`;

    return (
      <div className="enquiry-success" role="status" aria-live="polite">
        <span className="enquiry-success__icon" aria-hidden="true">✓</span>
        <p className="eyebrow">Request received</p>
        <h3>Thanks. We’ve got your request.</h3>
        <p>Keep this tracking code to check for updates:</p>
        <p className="enquiry-success__code">{result.code}</p>
        {result.smsStatus === "submitted" && <p>SMS updates are enabled for this request. We’ll send further updates to this number.</p>}
        {(result.smsStatus === "failed" || result.smsStatus === "not_configured") && <p>SMS updates are temporarily unavailable. You can still follow your request using the tracking code above.</p>}
        {result.adminNotificationStatus !== "submitted" && <p role="status">Your request was received, but we couldn’t notify the team automatically. Please message the admin on WhatsApp or Telegram and include your tracking code.</p>}
        <a className="button button--primary" href={result.trackingUrl}>View your request updates</a>
        <a className="button button--quiet" href={whatsappNotifyUrl} target="_blank" rel="noreferrer">Notify the admin on WhatsApp</a>
        <a className="button button--quiet" href={contact.telegramHref} target="_blank" rel="noreferrer">Notify the admin on Telegram</a>
        <p>Send a WhatsApp or Telegram message to notify the admin. Your tracking code is included in the WhatsApp message; add it yourself if you use Telegram.</p>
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
          <select name="service" value={selectedService} onChange={(event) => setSelectedService(event.target.value as "Plumbing" | "Electrical" | "")} required>
            <option value="" disabled>Choose a service</option>
            <option value="Plumbing">Plumbing</option>
            <option value="Electrical">Electrical</option>
          </select>
        </label>
        <label className="enquiry-form__description">Job description
          <textarea name="jobDescription" required minLength={3} maxLength={2000} rows={5} placeholder="Describe what needs fixing and any details that will help the technician." />
        </label>
      </div>
      <label className="enquiry-form__emergency">
        <input name="isEmergency" type="checkbox" />
        <span>
          <strong>Is this an emergency?</strong>
          <small>If a socket is sparking, keep clear and do not touch the socket, connected appliances or exposed wires. If there is a fire or immediate danger, leave the area and contact emergency services. For urgent HandyFix help, call {contact.emergencyNumber} (calls only, {contact.emergencyHours}). Emergency call-outs cost extra. A technician travel and inspection fee also applies and depends on your location; confirm applicable charges before requesting a visit.</small>
        </span>
      </label>
      <label className="enquiry-form__consent">
        <input name="smsConsent" type="checkbox" />
        <span>I agree to receive SMS updates about this service request. This is optional and not required to submit the request; standard message rates may apply.</span>
      </label>
      <details className="enquiry-form__privacy-policy">
        <summary>Read the Privacy Policy</summary>
        <div className="privacy-page__content"><PrivacyPolicySections /></div>
      </details>
      <label className="enquiry-form__privacy-consent">
        <input name="privacyAcknowledged" type="checkbox" required />
        <span>I have read the Privacy Policy and understand how HandyFix will use my information to handle this request.</span>
      </label>
      <p className="enquiry-form__pricing">We see the job first, then tell you the cost.</p>
      {error && <p className="enquiry-form__error" role="alert">{error}</p>}
      <button className="button button--primary enquiry-form__submit" type="submit" disabled={submitting}>
        {submitting ? "Sending request…" : "Send request"}
      </button>
      <p className="enquiry-form__privacy">After sending your request, message the admin on <a href={contact.whatsappHref} target="_blank" rel="noreferrer">WhatsApp</a> or <a href={contact.telegramHref} target="_blank" rel="noreferrer">Telegram</a> to let them know. We’ll provide your tracking code so you can include it in your message.</p>
      <p className="enquiry-form__privacy">SMS updates are sent only if you opt in above. You can contact HandyFix to stop receiving updates.</p>
    </form>
  );
}
