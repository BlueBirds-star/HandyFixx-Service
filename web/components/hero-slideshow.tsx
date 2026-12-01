"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent, type FocusEvent } from "react";
import { heroImages } from "@/content/site";

export function HeroSlideshow() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (paused || hovered || focused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % heroImages.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused, hovered, focused, reducedMotion]);

  const show = (index: number) => setActive((index + heroImages.length) % heroImages.length);
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
  };
  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "touch" || (event.target as HTMLElement).closest("button")) return;
    touchStart.current = event.clientX;
  };
  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    if (touchStart.current === null) return;
    const distance = event.clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(distance) > 45) show(active + (distance < 0 ? 1 : -1));
  };

  return (
    <figure
      className="hero__image"
      role="region"
      aria-roledescription="carousel"
      aria-label="HandyFix service illustrations"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { touchStart.current = null; }}
    >
      {heroImages.map((item, index) => (
        index === active && <div className="hero__slide is-active" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${heroImages.length}`} key={item.file}>
          <Image
            src={`/images/large/${item.file}`}
            alt={item.alt}
            fill
            priority={index === 0}
            loading={index === 0 ? undefined : "lazy"}
            sizes="(max-width: 760px) 100vw, 52vw"
          />
        </div>
      ))}
      <figcaption>
        <span>{heroImages[active].alt.replace(/^Illustration of /, "")}</span>
        <small>AI-generated illustration</small>
      </figcaption>
      <div className="hero__controls" role="group" aria-label="Slideshow controls">
        <button type="button" aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused((value) => !value)}>{paused ? "▶" : "Ⅱ"}</button>
        <button type="button" aria-label="Previous image" onClick={() => show(active - 1)}>‹</button>
        <div className="hero__dots">
          {heroImages.map((item, index) => <button key={item.file} type="button" aria-label={`Show image ${index + 1} of ${heroImages.length}`} aria-current={index === active ? "true" : undefined} onClick={() => show(index)} />)}
        </div>
        <button type="button" aria-label="Next image" onClick={() => show(active + 1)}>›</button>
      </div>
    </figure>
  );
}
