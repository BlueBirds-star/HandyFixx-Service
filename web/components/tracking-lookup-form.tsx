"use client";

import { useState, type InvalidEvent } from "react";

export function TrackingLookupForm() {
  const [error, setError] = useState("");

  function handleInvalid(event: InvalidEvent<HTMLInputElement>) {
    setError(event.currentTarget.validity.valueMissing
      ? "Enter your tracking code."
      : "Use HF- followed by exactly 7 letters or numbers (excluding 0, 1, I, L and O). Example: HF-7K3Q9MP.");
  }

  return (
    <section className="tracking-card tracking-card--lookup">
      <p className="eyebrow">Request tracking</p>
      <h1>Check your request</h1>
      <p>Enter the unique tracking code from your request confirmation to view its status and history.</p>
      <form className="tracking-lookup" action="/track" method="get">
        <label htmlFor="tracking-code">Tracking code</label>
        <div className="tracking-lookup__row">
          <input
            id="tracking-code"
            name="code"
            type="text"
            placeholder="HF-7K3Q9MP"
            autoCapitalize="characters"
            autoComplete="off"
            required
            maxLength={10}
            pattern="HF-[2-9A-HJKMNP-Z]{7}"
            title="Use HF- followed by exactly 7 letters or numbers. Example: HF-7K3Q9MP."
            aria-describedby="tracking-code-help"
            aria-invalid={error ? "true" : undefined}
            onInvalid={handleInvalid}
            onChange={() => setError("")}
          />
          <button className="button button--primary" type="submit">Check status</button>
        </div>
        <p id="tracking-code-help" className="tracking-lookup__hint">Format: HF- followed by 7 letters or numbers (excluding 0, 1, I, L and O). Example: HF-7K3Q9MP.</p>
        {error && <p className="enquiry-form__error" role="alert">{error}</p>}
      </form>
      <p className="tracking-help">After your technician accepts, this page shows their name and phone number until the job is complete. Your own contact details stay private.</p>
    </section>
  );
}
