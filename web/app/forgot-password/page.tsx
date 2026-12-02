import Link from "next/link";
import { ForgotPasswordForm } from "@/components/password-recovery-forms";
import { SiteHeader } from "@/components/site-header";

export default function ForgotPasswordPage() {
  return <><SiteHeader variant="theme-only" /><main className="staff-page"><Link className="tracking-home-link" href="/?skipIntro=1">← Back to HandyFix</Link><section className="staff-login"><p className="eyebrow">HandyFix team</p><h1>Reset your password</h1><p>Enter your staff email address and we’ll send a secure reset link if it belongs to an account.</p><ForgotPasswordForm /></section></main></>;
}
