"use client";

import { type FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { PasswordField } from "@/components/staff-forms";

export function ForgotPasswordForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const values = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.get("email") }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "A recovery link could not be sent.");
      setSent(true);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "A recovery link could not be sent.");
    } finally { setBusy(false); }
  }

  if (sent) return <div className="staff-recovery-result" role="status"><p>If an account uses that email, a password reset link is on its way. Check the inbox and spam folder.</p><Link className="button button--primary" href="/login">Back to sign in</Link></div>;

  return <form className="staff-form" onSubmit={(event) => void submit(event)}>
    <label>Email address<input autoComplete="email" name="email" type="email" required maxLength={254} /></label>
    {error && <p className="staff-error" role="alert">{error}</p>}
    <button className="button button--primary" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
    <Link className="staff-recovery-link" href="/login">Back to sign in</Link>
  </form>;
}

export function ResetPasswordForm() {
  const [accessToken, setAccessToken] = useState("");
  const [linkChecked, setLinkChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const values = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const token = values.get("access_token");
      if (values.get("type") === "recovery" && token) {
        setAccessToken(token);
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      } else {
        setError("This reset link is invalid or expired. Request a new one to continue.");
      }
      setLinkChecked(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const values = new FormData(event.currentTarget);
    const password = String(values.get("password") ?? "");
    if (password !== String(values.get("confirmPassword") ?? "")) {
      setError("The passwords do not match."); setBusy(false); return;
    }
    try {
      const response = await fetch("/api/auth/recovery/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken, password }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "The password could not be updated.");
      setUpdated(true);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "The password could not be updated.");
    } finally { setBusy(false); }
  }

  if (!linkChecked) return <p className="staff-muted">Checking your reset link…</p>;
  if (updated) return <div className="staff-recovery-result" role="status"><p>Password updated. Sign in with your new password.</p><Link className="button button--primary" href="/login">Go to sign in</Link></div>;
  if (!accessToken) return <div className="staff-recovery-result"><p className="staff-error" role="alert">{error}</p><Link className="staff-recovery-link" href="/forgot-password">Request another reset link</Link></div>;

  return <form className="staff-form" onSubmit={(event) => void submit(event)}>
    <label>New password<PasswordField name="password" autoComplete="new-password" minLength={10} maxLength={128} /></label>
    <label>Confirm new password<PasswordField name="confirmPassword" autoComplete="new-password" minLength={10} maxLength={128} /></label>
    {error && <p className="staff-error" role="alert">{error}</p>}
    <button className="button button--primary" disabled={busy}>{busy ? "Updating…" : "Update password"}</button>
  </form>;
}
