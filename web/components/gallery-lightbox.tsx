"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent, type KeyboardEvent, type UIEvent } from "react";
import { serviceImages } from "@/content/site";

export function GalleryLightbox() {
  const dialog = useRef<HTMLDialogElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const touchStart = useRef<number | null>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const rail = gallery.current;
    const middleCopy = rail?.querySelector<HTMLElement>('[data-gallery-copy="middle"]');
    if (rail && middleCopy) rail.scrollLeft = middleCopy.offsetLeft;
  }, []);

  function loopGallery(event: UIEvent<HTMLDivElement>) {
    const rail = event.currentTarget;
    const copy = rail.querySelector<HTMLElement>(".gallery-loop-copy");
    if (!copy) return;
    const copyWidth = copy.offsetWidth;
    if (!copyWidth) return;

    while (rail.scrollLeft < copyWidth * 0.5) rail.scrollLeft += copyWidth;
    while (rail.scrollLeft >= copyWidth * 1.5) rail.scrollLeft -= copyWidth;
  }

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
      <div ref={gallery} className="gallery-grid" role="region" aria-roledescription="carousel" aria-label="HandyFix service photos and illustrations. Swipe or scroll horizontally to browse." tabIndex={0} onScroll={loopGallery}>
        {["before", "middle", "after"].map((copy) => <div className="gallery-loop-copy" data-gallery-copy={copy === "middle" ? "middle" : undefined} aria-hidden={copy !== "middle"} key={copy}>
          {serviceImages.map((image, index) => (
            <button className={`gallery-item gallery-item--${index + 1}`} key={image.file} type="button" tabIndex={copy === "middle" ? 0 : -1} onClick={() => open(index)} aria-label={`View image ${index + 1}: ${image.alt}`}>
              <Image src={`/images/${image.thumbnailFolder}/${image.file}`} alt={image.alt} fill sizes="(max-width: 700px) 74vw, 280px" />
              <span className="gallery-item__hint" aria-hidden="true">View image</span>
            </button>
          ))}
        </div>)}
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
              src={`/images/${serviceImages[active].folder}/${serviceImages[active].file}`}
              alt={serviceImages[active].alt}
              fill
              sizes="(max-width: 800px) 100vw, 90vw"
              loading="eager"
            />
          </div>
          <div className="gallery-lightbox__footer">
            <p>{serviceImages[active].alt.replace(/^Illustration of /, "")}</p>
            <span>HandyFix Services gallery</span>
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
