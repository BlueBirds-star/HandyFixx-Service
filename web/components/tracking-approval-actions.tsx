"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function TrackingApprovalActions({ code }: { code: string }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function approve() {
    setBusy("approve");
    setError("");
    try {
      const response = await fetch("/api/tracking/completion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, action: "approve" }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(result.error ?? "Your response could not be saved. Please try again.");
        return;
      }
      router.refresh();
    } catch {
      setError("Your response could not be saved. Please check your connection and try again.");
    } finally {
      setBusy("");
    }
  }

  return <section className="tracking-card tracking-approval" aria-labelledby="tracking-approval-title">
    <p className="eyebrow">Your approval</p>
    <h2 id="tracking-approval-title">Review the completed work</h2>
    <p>Your technician says the job is complete. Approve it to mark the job done.</p>
    {error && <p className="enquiry-form__error" role="alert">{error}</p>}
    <div className="tracking-approval__actions">
      <button className="button button--primary" type="button" disabled={Boolean(busy)} onClick={() => void approve()}>
        {busy === "approve" ? "Saving…" : "Approve completion"}
      </button>
    </div>
  </section>;
}
