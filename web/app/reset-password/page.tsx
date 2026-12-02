import Link from "next/link";
import { ResetPasswordForm } from "@/components/password-recovery-forms";
import { SiteHeader } from "@/components/site-header";

export default function ResetPasswordPage() {
  return <><SiteHeader variant="theme-only" /><main className="staff-page"><Link className="tracking-home-link" href="/?skipIntro=1">← Back to HandyFix</Link><section className="staff-login"><p className="eyebrow">HandyFix team</p><h1>Choose a new password</h1><p>Use at least 10 characters. You can sign in with the new password after it’s updated.</p><ResetPasswordForm /></section></main></>;
}
