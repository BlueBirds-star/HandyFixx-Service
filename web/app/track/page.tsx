import Link from "next/link";
import { Suspense } from "react";
import { TrackingResult } from "@/components/tracking-result";
import { SiteHeader } from "@/components/site-header";

type TrackPageProps = {
  searchParams: Promise<{ code?: string | string[] }>;
};

function TrackingLookupForm() {
  return (
    <section className="tracking-card tracking-card--lookup">
      <p className="eyebrow">Request tracking</p>
      <h1>Check your request</h1>
      <p>Enter the unique tracking code from your request confirmation to view its status and history.</p>
      <form className="tracking-lookup" action="/track" method="get">
        <label htmlFor="tracking-code">Tracking code</label>
        <div className="tracking-lookup__row">
          <input id="tracking-code" name="code" type="text" placeholder="HF-7K3Q9M" autoCapitalize="characters" autoComplete="off" required maxLength={10} pattern="HF-[2-9A-HJKMNP-Z]{7}" title="Enter a code in the format HF-7K3Q9M." />
          <button className="button button--primary" type="submit">Check status</button>
        </div>
      </form>
      <p className="tracking-help">After your technician accepts, this page shows their name and phone number until the job is complete. Your own contact details stay private.</p>
    </section>
  );
}

async function TrackingSearch({ searchParams }: TrackPageProps) {
  const { code } = await searchParams;
  const lookupCode = Array.isArray(code) ? code[0] : code;

  return (
    <main className="tracking-page section-wrap">
      <Link className="tracking-home-link" href="/?skipIntro=1">← Back to HandyFix</Link>
      {lookupCode ? <TrackingResult code={lookupCode} /> : <TrackingLookupForm />}
    </main>
  );
}

export default function TrackPage({ searchParams }: TrackPageProps) {
  return (
    <>
      <SiteHeader variant="theme-only" hideBrandName />
    <Suspense fallback={<main className="tracking-page section-wrap"><TrackingLookupForm /></main>}>
      <TrackingSearch searchParams={searchParams} />
    </Suspense>
    </>
  );
}
