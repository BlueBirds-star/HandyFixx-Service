import Image from "next/image";
import Link from "next/link";
import { GalleryLightbox } from "@/components/gallery-lightbox";
import { LandingSlideshow } from "@/components/landing-slideshow";
import { LocationMap } from "@/components/location-map";
import { IntroVideoGate } from "@/components/intro-video-gate";
import { BotpressEmbed } from "@/components/botpress-embed";
import { SiteHeader } from "@/components/site-header";
import { contact, businessFacts, emergencyCopy, faqs, homepageCopy, services } from "@/content/site";

export default function Home() {
  return (
    <>
    <SiteHeader />
    <IntroVideoGate afterIntro={<BotpressEmbed />}>
    <main className="home-page">
      <section className="hero hero--background relative flex min-h-[80vh] items-center justify-center overflow-hidden isolate" aria-labelledby="hero-title">
        <div className="hero__background absolute inset-0 -z-10" aria-hidden="true">
          <picture className="hero__picture">
            <source
              media="(max-width: 767px) and (orientation: portrait) and (pointer: coarse)"
              srcSet="/images/hero-bg-portrait.webp"
              type="image/webp"
            />
            <Image
              src="/images/hero-bg.jpg"
              alt=""
              fill
              priority
              draggable={false}
              sizes="100vw"
              className="object-cover object-center hero__background-image"
            />
          </picture>
        </div>
        <div className="hero__overlay absolute inset-0 z-0 bg-black/55" aria-hidden="true" />
        <div className="hero__content relative z-10">
          <p className="eyebrow">{homepageCopy.eyebrow}</p>
          <h1 id="hero-title">Electrical and plumbing help, made easier.</h1>
          <p className="hero__copy">{homepageCopy.description}</p>
          <div className="hero__actions">
            <Link className="button button--primary" href="/request">{homepageCopy.primaryAction}</Link>
            <details className="hero-contact-options">
              <summary className="button button--quiet">Contact us</summary>
              <div className="hero-contact-options__menu" aria-label="Choose a contact method">
                <a href={contact.whatsappHref} target="_blank" rel="noreferrer">WhatsApp</a>
                <a href="https://t.me/+2349033321799" target="_blank" rel="noreferrer">Telegram</a>
              </div>
            </details>
          </div>
          <p className="hero__note">{homepageCopy.arrivalNote}</p>
        </div>
      </section>

      <section className="trust-row section-wrap" aria-label="Service details">
        <div><span className="trust-row__icon">⌖</span><p><strong>{businessFacts.serviceArea}</strong><br />Local service, close to home</p></div>
        <div><span className="trust-row__icon">◷</span><p><strong>{businessFacts.typicalArrival}</strong><br />Arrival time is an estimate</p></div>
        <div><span className="trust-row__icon">⌂</span><p><strong>Electrical + plumbing</strong><br />Tell us what needs attention</p></div>
      </section>

      <section className="section-wrap slideshow-section" aria-label="Service photo slideshow">
        <LandingSlideshow />
      </section>

      <section className="section section-wrap" id="services">
        <div className="section-heading"><p className="eyebrow">What we help with</p><h2>Practical help around the home</h2><p>Share the issue and HandyFix will arrange a visit to see the work.</p></div>
        <div className="service-grid">
          {services.map((service) => <article className="service-card" key={service.name}>
            <div className="service-card__image"><Image src={service.image} alt={service.alt} fill sizes="(max-width: 700px) 100vw, 50vw" /></div>
            <div className="service-card__body"><h3>{service.name}</h3><p>{service.description}</p><Link href={`/request?service=${service.name.startsWith("Electrical") ? "Electrical" : "Plumbing"}`}>Request a visit <span aria-hidden="true">→</span></Link></div>
          </article>)}
        </div>
      </section>

      <section className="emergency-panel section-wrap">
        <div><p className="eyebrow">For urgent electrical issues</p><h2>Safety comes first.</h2><p>{emergencyCopy.safety}</p><p className="emergency-panel__cost">{emergencyCopy.costNote}</p></div>
        <a className="button button--emergency" href={contact.emergencyHref}>Call {contact.emergencyNumber}</a>
      </section>

      <section className="service-area section-wrap">
        <div><p className="eyebrow">Our home base</p><h2>Based in Oregbeni, Benin City.</h2></div>
        <div className="service-area__detail"><p>HandyFix serves Benin City and nearby areas. A technician travel and inspection fee applies before a repair quote is given, and the fee depends on your location. Share your address in the request form so the team can confirm your visit fee.</p><p>Routine work is available Monday to Saturday. On Sundays, we take emergency call-outs only. Within Benin City, arrival is typically about 30 minutes, depending on the situation. Job duration depends on the nature of the work.</p></div>
        <div className="location-map"><div className="location-map__heading"><div><p className="eyebrow">Service area</p><h3>Benin City, Edo State</h3></div><a href="https://www.google.com/maps/search/?api=1&query=Oregbeni%2C%20Benin%20City%2C%20Edo%20State%2C%20Nigeria" target="_blank" rel="noreferrer">Open Oregbeni in Google Maps <span aria-hidden="true">↗</span></a></div><LocationMap /></div>
      </section>

      <section className="section section-wrap gallery-section">
        <div className="section-heading"><p className="eyebrow">A look at the work</p><h2>Care for the details</h2><p>Swipe or scroll through our electrical and plumbing work, and click any photo to view it larger.</p></div>
        <GalleryLightbox />
      </section>

      <section className="faq-section">
        <div className="section-wrap faq-layout"><div className="section-heading"><p className="eyebrow">Good to know</p><h2>Questions, answered.</h2><p>Still need help? Call or message us and tell us what is happening.</p><a className="text-link" href={contact.whatsappHref} target="_blank" rel="noreferrer">Message on WhatsApp →</a></div>
          <div className="faq-list">{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div>
        </div>
      </section>

      <footer className="site-footer"><div className="section-wrap site-footer__inner"><Link className="footer-brand" href="/" aria-label="HandyFix Services home"><Image src="/images/brand/handyfix-logo-full.webp" alt="HandyFix Services" width={600} height={400} /></Link><p>{homepageCopy.footer}</p><div className="footer-links"><a href={`tel:${contact.whatsappNumber.replaceAll(" ", "")}`}>Business: {contact.whatsappNumber}</a><a href={contact.emergencyHref}>Emergency (calls only): {contact.emergencyNumber}</a><Link href="/privacy">Privacy Policy</Link></div></div></footer>
    </main>
    </IntroVideoGate>
    </>
  );
}
