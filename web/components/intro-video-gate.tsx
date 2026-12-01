"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function IntroVideoGate({ children }: { children: ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isOpen, setIsOpen] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [playbackError, setPlaybackError] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }

  return (
    <>
      {children}
      {isOpen && (
        <section className="intro-gate" role="dialog" aria-modal="true" aria-label="HandyFix Services introduction">
          <video
            ref={videoRef}
            className="intro-gate__video"
            src="/videos/handyfix-intro.mp4"
            autoPlay
            muted
            playsInline
            controls
            preload="auto"
            onEnded={() => setIsOpen(false)}
            onError={() => setPlaybackError(true)}
            aria-label="HandyFix Services introduction video"
          />
          <div className="intro-gate__shade" aria-hidden="true" />
          <div className="intro-gate__brand">
            <Image src="/images/brand/handyfix-logo-header.webp" alt="HandyFix Services" width={510} height={251} priority />
            <p>Electrical and plumbing help in Benin City.</p>
          </div>
          <div className="intro-gate__controls">
            {playbackError && <p className="intro-gate__error" role="status">The video could not be played. You can continue to the website.</p>}
            <button className="intro-gate__button intro-gate__button--quiet" type="button" onClick={toggleMute}>
              {isMuted ? "Turn sound on" : "Mute sound"}
            </button>
            <button className="intro-gate__button" type="button" onClick={() => setIsOpen(false)}>
              {playbackError ? "Continue to website" : "Skip intro"}
            </button>
          </div>
        </section>
      )}
    </>
  );
}
