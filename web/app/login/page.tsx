import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffContext } from "@/lib/staff-auth";
import { LoginForm } from "@/components/staff-forms";
import { SiteHeader } from "@/components/site-header";

type LoginProps = { searchParams: Promise<{ expired?: string }> };

async function LoginContent({ searchParams }: LoginProps) {
  const [{ expired }, staff] = await Promise.all([searchParams, getStaffContext()]);
  if (staff) redirect(staff.profile.role === "admin" ? "/admin" : "/technician");
  return <main className="staff-page"><Link className="tracking-home-link" href="/?skipIntro=1">← Back to HandyFix</Link><section className="staff-login"><p className="eyebrow">HandyFix team</p><h1>Staff sign in</h1><p>Use the email and password provided by the HandyFix administrator.</p>{expired && <p className="staff-error" role="status">Your session ended. Please sign in again.</p>}<LoginForm /></section></main>;
}

export default function LoginPage(props: LoginProps) {
  return <><SiteHeader variant="theme-only" hideBrandName /><Suspense fallback={<main className="staff-page"><p>Loading staff sign-in…</p></main>}><LoginContent {...props} /></Suspense></>;
}
