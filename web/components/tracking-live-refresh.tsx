"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function TrackingLiveRefresh() {
  const router = useRouter();

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 20_000);
    return () => window.clearInterval(interval);
  }, [router]);

  return null;
}
