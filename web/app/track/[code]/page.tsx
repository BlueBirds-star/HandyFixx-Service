import Link from "next/link";
import { Suspense } from "react";
import { TrackingResult } from "@/components/tracking-result";
import { SiteHeader } from "@/components/site-header";

type TrackedRequestPageProps = Pick<PageProps<"/track/[code]">, "params">;

async function TrackedRequest({ params }: TrackedRequestPageProps) {
  const { code } = await params;

  return (
    <>
      <TrackingResult code={code} />
    </>
  );
}

export default function TrackedRequestPage({ params }: TrackedRequestPageProps) {
  return (
    <>
    <SiteHeader variant="theme-only" hideBrandName />
    <main className="tracking-page section-wrap">
      <Link className="tracking-home-link" href="/?skipIntro=1">← Back to HandyFix</Link>
      <Suspense fallback={<section className="tracking-card" role="status">Loading your request…</section>}>
        <TrackedRequest params={params} />
      </Suspense>
    </main>
    </>
  );
}
