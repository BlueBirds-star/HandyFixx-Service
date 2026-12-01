"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { contact, emergencyCopy } from "@/content/site";

type SiteHeaderProps = { variant?: "full" | "theme-only" };

export function SiteHeader({ variant = "full" }: SiteHeaderProps) {
  const themeOnly = variant === "theme-only";
  const headerRef = useRef<HTMLElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    const spacer = spacerRef.current;
    if (!header || !spacer) return;

    const syncHeaderSpace = () => {
      spacer.style.height = String(header.getBoundingClientRect().height) + "px";
    };

    syncHeaderSpace();
    const observer = new ResizeObserver(syncHeaderSpace);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <>
    <header ref={headerRef} className={"site-sticky-header" + (themeOnly ? " site-sticky-header--theme-only" : "")}>
      <div className="site-header">
        {themeOnly ? (
          <>
            <div className="staff-header-brand">
              <Image className="brand__mark" src="/images/brand/handyfix-house-mark.png" alt="HandyFix Services logo" width={512} height={512} />
              <span className="brand__name">HandyFix Services</span>
            </div>
            <nav className="header-actions" aria-label="Appearance settings"><ThemeToggle /></nav>
          </>
        ) : (
          <>
        <Link className="brand" href="/" aria-label="HandyFix Services home">
          <Image className="brand__mark" src="/images/brand/handyfix-house-mark.png" alt="" width={512} height={512} />
          <span className="brand__name">HandyFix Services</span>
        </Link>
        <nav className="header-actions" aria-label="Quick links">
          <a className="header-whatsapp" href={contact.whatsappHref} target="_blank" rel="noreferrer">WhatsApp</a>
          <Link className="header-staff-link" href="/login">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
              <path d="M5.75 8V5.75a4.25 4.25 0 0 1 8.5 0V8m-9.5 0h10.5c.69 0 1.25.56 1.25 1.25v7.5c0 .69-.56 1.25-1.25 1.25H5c-.69 0-1.25-.56-1.25-1.25v-7.5C3.75 8.56 4.31 8 5 8Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10 11.5v2.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <span>Staff sign in</span>
          </Link>
          <ThemeToggle />
        </nav>
          </>
        )}
      </div>
      {!themeOnly && (
        <div className="emergency-strip" role="region" aria-label="Emergency help">
          <p><strong>Need urgent help?</strong> Call-only emergency line · {emergencyCopy.hours}</p>
          <a href={contact.emergencyHref}>Call {contact.emergencyNumber}</a>
        </div>
      )}
    </header>
    <div ref={spacerRef} className={"site-sticky-header-spacer" + (themeOnly ? " site-sticky-header-spacer--compact" : "")} aria-hidden="true" />
    </>
  );
}
