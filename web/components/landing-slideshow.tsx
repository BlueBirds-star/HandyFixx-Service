"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type AnimationEvent, type PointerEvent } from "react";
import { serviceImages } from "@/content/site";

export function LandingSlideshow() {
  const [active, setActive] = useState(0);
  const [incoming, setIncoming] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIncoming((current) => current ?? (active + 1) % serviceImages.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [active, incoming, playing]);

  function show(offset: number) {
    setIncoming((current) => ((current ?? active) + offset + serviceImages.length) % serviceImages.length);
  }

  function select(index: number) {
    if (index !== active) setIncoming(index);
  }

  function finishReveal(event: AnimationEvent<HTMLDivElement>) {
    if (event.animationName !== "landing-slideshow-reveal" || incoming === null) return;
    setActive(incoming);
    setIncoming(null);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") touchStart.current = event.clientX;
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (touchStart.current === null) return;
    const distance = event.clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(distance) > 45) show(distance < 0 ? 1 : -1);
  }

  const image = serviceImages[active];
  const shownIndex = incoming ?? active;
  const shownImage = serviceImages[shownIndex];

  return (
    <div className="landing-slideshow" role="region" aria-roledescription="carousel" aria-label="HandyFix service photos">
      <div
        className="landing-slideshow__frame"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => { touchStart.current = null; }}
      >
        <Image
          key={`base-${image.file}`}
          src={`/images/${image.folder}/${image.file}`}
          alt={image.alt}
          fill
          sizes="(max-width: 700px) 100vw, 1020px"
          priority={active === 0}
          draggable={false}
          className="landing-slideshow__image"
        />
        {incoming !== null && <>
          <div key={shownImage.file} className="landing-slideshow__reveal" aria-hidden="true" onAnimationEnd={finishReveal}>
            <Image
              src={`/images/${shownImage.folder}/${shownImage.file}`}
              alt=""
              fill
              sizes="(max-width: 700px) 100vw, 1020px"
              draggable={false}
              className="landing-slideshow__image"
            />
          </div>
          <span className="landing-slideshow__wipe-line" aria-hidden="true" />
        </>}
        <div className="landing-slideshow__caption" aria-live="polite">
          <p>{shownImage.alt}</p>
          <span>{shownIndex + 1} / {serviceImages.length}</span>
        </div>
        <div className="landing-slideshow__arrows">
          <button type="button" onClick={() => show(-1)} aria-label="Previous photo">‹</button>
          <button type="button" onClick={() => show(1)} aria-label="Next photo">›</button>
        </div>
      </div>
      <div className="landing-slideshow__controls">
        <button type="button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pause slideshow" : "Play slideshow"}>
          {playing ? "Pause" : "Play"}
        </button>
        <div className="landing-slideshow__dots" aria-label="Choose a photo">
          {serviceImages.map((slide, index) => (
            <button
              type="button"
              key={slide.file}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === shownIndex ? "true" : undefined}
              onClick={() => select(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
