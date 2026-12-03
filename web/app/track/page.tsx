import Link from "next/link";
import { Suspense } from "react";
import { TrackingResult } from "@/components/tracking-result";
import { TrackingLookupForm } from "@/components/tracking-lookup-form";
import { SiteHeader } from "@/components/site-header";

type TrackPageProps = {
  searchParams: Promise<{ code?: string | string[] }>;
};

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
