import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { EnquiryForm } from "@/components/enquiry-form";
import { SiteHeader } from "@/components/site-header";
import { contact, homepageCopy } from "@/content/site";
import { privacyConsentCookieName, privacyPolicyVersion } from "@/lib/privacy-consent";

export const metadata: Metadata = {
  title: "Request a Visit | HandyFix Services",
  description: "Send HandyFix Services a plumbing or electrical repair request in Benin City.",
};

async function RequestContent() {
  const consentAccepted = (await cookies()).get(privacyConsentCookieName)?.value === privacyPolicyVersion;

  return (
    <main className="request-page section-wrap">
      <Link className="tracking-home-link" href="/">← Back to home</Link>
      {!consentAccepted ? (
        <section className="privacy-request-gate" aria-labelledby="privacy-request-title">
          <p className="eyebrow">Before you continue</p>
          <h1 id="privacy-request-title">Please review our Privacy Policy</h1>
          <p>Read how HandyFix uses the information you provide. You can accept the policy to continue to the request form or decline and return home.</p>
          <Link className="button button--primary" href="/privacy?continue=request">Read the Privacy Policy</Link>
        </section>
      ) : <div className="request-page__layout">
        <header className="request-page__intro">
          <p className="eyebrow">Request a visit</p>
          <h1>Tell us what needs fixing.</h1>
          <p>{homepageCopy.pricingNote} Share a few details and HandyFix will follow up about your visit.</p>
          <p>HandyFix serves Benin City and nearby areas. Add the job address so the team can confirm your visit.</p>
          <div className="request-page__contact">
            <strong>Need urgent help?</strong>
            <span>Call {contact.emergencyNumber} (calls only, {contact.emergencyHours}).</span>
            <a href={contact.emergencyHref}>Call the emergency line</a>
          </div>
        </header>
        <section className="request-page__panel" aria-label="Visit request form">
          <EnquiryForm />
        </section>
      </div>}
    </main>
  );
}

export default function RequestPage() {
  return (
    <>
      <SiteHeader variant="theme-only" hideBrandName />
      <Suspense fallback={<main className="request-page section-wrap"><p className="staff-muted">Preparing the request page…</p></main>}>
        <RequestContent />
      </Suspense>
    </>
  );
}
