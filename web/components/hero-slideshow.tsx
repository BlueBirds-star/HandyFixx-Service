"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { heroImages } from "@/content/site";

export function HeroSlideshow() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % heroImages.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const show = (index: number) => setActive((index + heroImages.length) % heroImages.length);

  return (
    <figure className="hero__image" aria-label="HandyFix service images">
      {heroImages.map((item, index) => (
        <Image
          key={item.file}
          src={`/images/large/${item.file}`}
          alt={item.alt}
          fill
          priority={index === 0}
          sizes="(max-width: 760px) 100vw, 52vw"
          className={`hero__slide${index === active ? " is-active" : ""}`}
          aria-hidden={index !== active}
        />
      ))}
      <figcaption>{heroImages[active].alt.replace(/^Illustration of /, "")}</figcaption>
      <div className="hero__controls" aria-label="Slideshow controls">
        <button type="button" aria-label="Previous image" onClick={() => show(active - 1)}>‹</button>
        <div className="hero__dots">
          {heroImages.map((item, index) => <button key={item.file} type="button" aria-label={`Show image ${index + 1}`} aria-current={index === active ? "true" : undefined} onClick={() => show(index)} />)}
        </div>
        <button type="button" aria-label="Next image" onClick={() => show(active + 1)}>›</button>
      </div>
    </figure>
  );
}
