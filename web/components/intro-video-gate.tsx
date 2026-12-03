"use client";

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const introSeenKey = "handyfix-intro-seen";

export function IntroVideoGate({ children, afterIntro }: { children: ReactNode; afterIntro?: ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isOpen, setIsOpen] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [needsPlaybackGesture, setNeedsPlaybackGesture] = useState(false);
  const [playbackError, setPlaybackError] = useState(false);

  const closeIntro = useCallback(() => {
    window.localStorage.setItem(introSeenKey, "1");
    setIsOpen(false);
  }, []);

  useLayoutEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("skipIntro") === "1") {
      window.localStorage.setItem(introSeenKey, "1");
      url.searchParams.delete("skipIntro");
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
      setIsOpen(false);
      return;
    }
    if (window.localStorage.getItem(introSeenKey) === "1") {
      setIsOpen(false);
      return;
    }
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const video = videoRef.current;
    if (video) {
      video.muted = false;
      void video.play().then(
        () => {
          setIsMuted(false);
          setNeedsPlaybackGesture(false);
        },
        async () => {
          video.muted = true;
          setIsMuted(true);
          try {
            await video.play();
            setNeedsPlaybackGesture(false);
          } catch {
            setNeedsPlaybackGesture(true);
          }
        },
      );
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeIntro();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeIntro, isOpen]);

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }

  function playWithSound() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    setIsMuted(false);
    void video.play().then(
      () => setNeedsPlaybackGesture(false),
      () => setNeedsPlaybackGesture(true),
    );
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
            playsInline
            controls
            preload="auto"
            onEnded={closeIntro}
            onError={() => setPlaybackError(true)}
            onPlaying={() => setNeedsPlaybackGesture(false)}
            aria-label="HandyFix Services introduction video"
          />
          <div className="intro-gate__shade" aria-hidden="true" />
          <div className="intro-gate__controls">
            {playbackError && <p className="intro-gate__error" role="status">The video could not be played. You can continue to the website.</p>}
            {needsPlaybackGesture && !playbackError && <button className="intro-gate__button" type="button" onClick={playWithSound}>Play intro with sound</button>}
            <button className="intro-gate__button intro-gate__button--quiet" type="button" onClick={toggleMute}>
              {isMuted ? "Turn sound on" : "Mute sound"}
            </button>
            <button className="intro-gate__button" type="button" onClick={closeIntro}>
              {playbackError ? "Continue to website" : "Skip intro"}
            </button>
          </div>
        </section>
      )}
      {!isOpen && afterIntro}
    </>
  );
}
