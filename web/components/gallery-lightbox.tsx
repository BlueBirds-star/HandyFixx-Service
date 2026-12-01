"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import { serviceImages } from "@/content/site";

export function GalleryLightbox() {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<number | null>(null);
  const [active, setActive] = useState<number | null>(null);

  function open(index: number) {
    setActive(index);
    dialog.current?.showModal();
  }

  function close() {
    dialog.current?.close();
  }

  function show(offset: number) {
    setActive((current) => current === null ? null : (current + offset + serviceImages.length) % serviceImages.length);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(-1);
    }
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

  return (
    <>
      <div className="gallery-grid" role="region" aria-roledescription="carousel" aria-label="HandyFix service illustrations. Swipe or scroll horizontally to browse." tabIndex={0}>
        {serviceImages.map((image, index) => (
          <button className={`gallery-item gallery-item--${index + 1}`} key={image.file} type="button" onClick={() => open(index)} aria-label={`View image ${index + 1}: ${image.alt}`}>
            <Image src={`/images/tile/${image.file}`} alt={image.alt} fill sizes="(max-width: 700px) 50vw, 25vw" />
            <span className="gallery-item__hint" aria-hidden="true">View image</span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="gallery-lightbox"
        aria-labelledby="gallery-lightbox-title"
        onClose={() => setActive(null)}
        onKeyDown={handleKeyDown}
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      >
        {active !== null && <div className="gallery-lightbox__panel">
          <div className="gallery-lightbox__topbar">
            <h3 id="gallery-lightbox-title">Image {active + 1} of {serviceImages.length}</h3>
            <button type="button" className="gallery-lightbox__close" onClick={close} autoFocus aria-label="Close image viewer">×</button>
          </div>
          <div className="gallery-lightbox__media" onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} onPointerCancel={() => { touchStart.current = null; }}>
            <Image
              key={serviceImages[active].file}
              src={`/images/large/${serviceImages[active].file}`}
              alt={serviceImages[active].alt}
              fill
              sizes="(max-width: 800px) 100vw, 90vw"
              loading="eager"
            />
          </div>
          <div className="gallery-lightbox__footer">
            <p>{serviceImages[active].alt.replace(/^Illustration of /, "")}</p>
            <span>AI-generated illustration</span>
            <div className="gallery-lightbox__navigation">
              <button type="button" onClick={() => show(-1)} aria-label="Previous image">‹</button>
              <button type="button" onClick={() => show(1)} aria-label="Next image">›</button>
            </div>
          </div>
        </div>}
      </dialog>
    </>
  );
}
