import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { PrivacyDecisionButtons } from "@/components/privacy-decision-buttons";
import { businessFacts, contact } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy Policy | HandyFix Services",
  description: "How HandyFix Services uses personal information for service requests in Nigeria.",
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="privacy-page section-wrap">
        <Link className="tracking-home-link" href="/">← Back to home</Link>
        <article className="privacy-page__content">
          <p className="eyebrow">Your information</p>
          <h1>Privacy Policy</h1>
          <p className="privacy-page__updated">HandyFix Services · Nigeria</p>
          <p>This policy explains how HandyFix Services handles information submitted through the visit request form, in line with the Nigeria Data Protection Act 2023.</p>

          <h2>Who handles your information</h2>
          <p><strong>{businessFacts.name}</strong>, operated by {businessFacts.owner}, is responsible for information submitted through this service. Business location: {businessFacts.location}. To ask a privacy question or make a request, call or WhatsApp <a href={contact.whatsappHref}>{contact.whatsappNumber}</a>.</p>

          <h2>What we collect and why</h2>
          <p>The request form collects your name, email address, phone number, service address, requested service, job description and whether you marked the job as an emergency. We use these details to receive and assess your request, contact you, coordinate a visit, and provide request updates. We process the details needed to handle your request because you asked us to take steps toward providing the service.</p>

          <h2>Who may receive the information</h2>
          <p>HandyFix administrators and the technician assigned to your request can access the job details needed to handle it. Our database provider, Supabase, stores and processes request records for the service. If you separately opt in to SMS updates, your phone number and message details are sent to our SMS provider, Termii, to deliver those updates. SMS is optional and is not required to submit a request.</p>

          <h2>How long we keep it</h2>
          <p>We keep request information while it is needed to handle and document the service, resolve follow-up issues, or meet applicable legal obligations. When it is no longer needed for those purposes, we will delete it or otherwise stop identifying you where appropriate.</p>

          <h2>Your choices and rights</h2>
          <p>You may contact HandyFix to ask about your information, request a copy or correction, ask for deletion or restriction, or object to processing where the law provides that right. You can withdraw your separate SMS opt-in at any time by contacting us; this does not affect the service request itself. You may also complain to the <a href="https://ndpc.gov.ng/" target="_blank" rel="noreferrer">Nigeria Data Protection Commission</a>.</p>

          <h2>More information</h2>
          <p>Read the <a href="https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf" target="_blank" rel="noreferrer">Nigeria Data Protection Act 2023</a>. This notice may be updated when our request process or data handling changes.</p>
          <PrivacyDecisionButtons />
        </article>
      </main>
    </>
  );
}
