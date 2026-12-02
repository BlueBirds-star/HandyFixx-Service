"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { contact, emergencyCopy } from "@/content/site";

type SiteHeaderProps = { variant?: "full" | "theme-only"; hideBrandNameOnMobile?: boolean; hideBrandName?: boolean; hideEmergencyBar?: boolean };

export function SiteHeader({ variant = "full", hideBrandNameOnMobile = false, hideBrandName = false, hideEmergencyBar = false }: SiteHeaderProps) {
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
    <header ref={headerRef} className={"site-sticky-header" + (themeOnly ? " site-sticky-header--theme-only" : "") + (hideBrandNameOnMobile ? " site-sticky-header--hide-mobile-brand-name" : "") + (hideBrandName ? " site-sticky-header--hide-brand-name" : "")}>
      <div className="site-header">
        {themeOnly ? (
          <>
            <div className="staff-header-brand">
              <Image className="brand__full-logo" src="/images/brand/handyfix-logo-full.webp" alt="HandyFix Service — Powering Your Home, Keeping You Comfortable; electrical and plumbing services" width={600} height={400} priority />
              <span className="brand__name">HandyFix Service</span>
            </div>
            <nav className="header-actions" aria-label="Appearance settings"><ThemeToggle /></nav>
          </>
        ) : (
          <>
        <Link className="brand" href="/" aria-label="HandyFix Services home">
          <Image className="brand__full-logo" src="/images/brand/handyfix-logo-full.webp" alt="" width={600} height={400} priority />
          <span className="brand__name">HandyFix Service</span>
        </Link>
        <nav className="header-actions" aria-label="Quick links">
          <div className="header-main-links">
            <a className="header-whatsapp" href={contact.whatsappHref} aria-label="WhatsApp HandyFix" title="WhatsApp" target="_blank" rel="noreferrer">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M4.5 19.5 6 16.2a8 8 0 1 1 3 2.8l-4.5.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M9 8.5c.25-.45.5-.5.85-.5h.35l1.1 2.1-.8.95c.6 1 1.4 1.8 2.5 2.4l.9-.8 2.1 1.05v.35c0 .4-.15.7-.5.9-.6.35-1.4.5-2.3.15-2.9-1-4.8-3-5.3-4.6-.35-1.1 0-1.9.4-2.5Z" fill="currentColor"/></svg>
              <span>WhatsApp</span>
            </a>
            <Link className="header-quick-link header-quick-link--request" href="/request" aria-label="Request a visit" title="Request a visit">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path d="M7 3.75h7l4.25 4.5v10A2.75 2.75 0 0 1 15.5 21h-8A2.75 2.75 0 0 1 4.75 18.25v-11A3.5 3.5 0 0 1 8.25 3.75Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                <path d="M14 4v5h4M12 12v6m-3-3h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Request a visit</span>
            </Link>
            <Link className="header-quick-link header-quick-link--track" href="/track" aria-label="Track your job progress" title="Track your job progress">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path d="M19 10.25c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                <path d="M9.5 10.5 11.25 12l3.5-3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Track job progress</span>
            </Link>
            <Link className="header-staff-link" href="/login" aria-label="Staff sign in" title="Staff sign in">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                <path d="M5.75 8V5.75a4.25 4.25 0 0 1 8.5 0V8m-9.5 0h10.5c.69 0 1.25.56 1.25 1.25v7.5c0 .69-.56 1.25-1.25 1.25H5c-.69 0-1.25-.56-1.25-1.25v-7.5C3.75 8.56 4.31 8 5 8Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M10 11.5v2.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span>Staff sign in</span>
            </Link>
            <ThemeToggle />
          </div>
        </nav>
          </>
        )}
      </div>
      {!themeOnly && !hideEmergencyBar && (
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
