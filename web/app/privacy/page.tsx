import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { PrivacyDecisionButtons } from "@/components/privacy-decision-buttons";
import { PrivacyPolicySections } from "@/components/privacy-policy-content";

export const metadata: Metadata = {
  title: "Privacy Policy | HandyFix Services",
  description: "How HandyFix Services uses personal information for service requests in Nigeria.",
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="privacy-page section-wrap">
        <Link className="tracking-home-link" href="/?skipIntro=1">← Back to home</Link>
        <article className="privacy-page__content">
          <p className="eyebrow">Your information</p>
          <h1>Privacy Policy</h1>
          <p className="privacy-page__updated">HandyFix Services · Nigeria</p>
          <PrivacyPolicySections />
          <PrivacyDecisionButtons />
        </article>
      </main>
    </>
  );
}
