import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/enquiry-form";
import { SiteHeader } from "@/components/site-header";
import { contact, homepageCopy } from "@/content/site";

export const metadata: Metadata = {
  title: "Request a Visit | HandyFix Services",
  description: "Send HandyFix Services a plumbing or electrical repair request in Benin City.",
};

export default async function RequestPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const requestedService = (await searchParams).service;
  const initialService = requestedService === "Electrical" || requestedService === "Plumbing" ? requestedService : "";
  return (
    <>
      <SiteHeader variant="theme-only" hideBrandName />
      <main className="request-page section-wrap">
          <Link className="tracking-home-link" href="/?skipIntro=1">← Back to home</Link>
          <div className="request-page__layout">
            <header className="request-page__intro">
              <p className="eyebrow">Request a visit</p>
              <h1>Tell us what needs fixing.</h1>
              <p>{homepageCopy.pricingNote} Share a few details and HandyFix will follow up about your visit.</p>
              <p>HandyFix serves Benin City and nearby areas. Add the job address so the team can confirm your visit.</p>
              <Link className="request-page__track-link" href="/track">
                Track job progress <span aria-hidden="true">→</span>
              </Link>
              <div className="request-page__contact">
                <strong>Need urgent help?</strong>
                <span>Call {contact.emergencyNumber} (calls only, {contact.emergencyHours}).</span>
                <a href={contact.emergencyHref}>Call the emergency line</a>
              </div>
            </header>
            <section className="request-page__panel" aria-label="Visit request form">
              <EnquiryForm initialService={initialService} />
            </section>
          </div>
      </main>
    </>
  );
}
