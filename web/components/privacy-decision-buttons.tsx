"use client";

import { useState } from "react";

type Choice = "accept" | "decline";

export function PrivacyDecisionButtons() {
  const [busy, setBusy] = useState<Choice | null>(null);
  const [error, setError] = useState("");

  async function choose(choice: Choice) {
    setBusy(choice);
    setError("");
    try {
      const response = await fetch("/api/privacy-choice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice }),
      });
      const result = (await response.json()) as { destination?: string; error?: string };
      if (!response.ok || !result.destination) throw new Error(result.error ?? "Your choice could not be saved.");
      window.location.assign(result.destination);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Your choice could not be saved. Please try again.");
      setBusy(null);
    }
  }

  return (
    <div className="privacy-decision" aria-labelledby="privacy-decision-title">
      <h2 id="privacy-decision-title">Your choice</h2>
      <p>After reviewing this policy, accept to continue to the visit request form. If you decline, you’ll return to the home page and won’t be able to submit a request.</p>
      {error && <p className="enquiry-form__error" role="alert">{error}</p>}
      <div className="privacy-decision__actions">
        <button className="button button--primary" type="button" disabled={busy !== null} onClick={() => void choose("accept")}>
          {busy === "accept" ? "Continuing…" : "Accept and continue to request a visit"}
        </button>
        <button className="privacy-decision__decline" type="button" disabled={busy !== null} onClick={() => void choose("decline")}>
          {busy === "decline" ? "Returning…" : "Decline and return home"}
        </button>
      </div>
    </div>
  );
}
