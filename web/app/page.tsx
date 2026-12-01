import Image from "next/image";
import Link from "next/link";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { EnquiryForm } from "@/components/enquiry-form";
import { GalleryLightbox } from "@/components/gallery-lightbox";
import { LocationMap } from "@/components/location-map";
import { contact, businessFacts, emergencyCopy, faqs, homepageCopy, services } from "@/content/site";

export default function Home() {
  return (
    <main>
      <div className="emergency-strip">
        <p><strong>Need urgent help?</strong> Call-only emergency line · {emergencyCopy.hours}</p>
        <a href={contact.emergencyHref}>Call {contact.emergencyNumber}</a>
      </div>

      <section className="hero section-wrap" aria-labelledby="hero-title">
        <div className="hero__content">
          <p className="eyebrow">{homepageCopy.eyebrow}</p>
          <h1 id="hero-title">Electrical and plumbing help, made easier.</h1>
          <p className="hero__copy">{homepageCopy.description}</p>
          <div className="hero__actions">
            <a className="button button--primary" href="#enquire">{homepageCopy.primaryAction}</a>
            <a className="button button--quiet" href={contact.whatsappHref} target="_blank" rel="noreferrer">WhatsApp us</a>
          </div>
          <p className="hero__note">{homepageCopy.arrivalNote}</p>
        </div>
        <HeroSlideshow />
      </section>

      <section className="trust-row section-wrap" aria-label="Service details">
        <div><span className="trust-row__icon">⌖</span><p><strong>{businessFacts.serviceArea}</strong><br />Local service, close to home</p></div>
        <div><span className="trust-row__icon">◷</span><p><strong>{businessFacts.typicalArrival}</strong><br />Arrival time is an estimate</p></div>
        <div><span className="trust-row__icon">⌂</span><p><strong>Electrical + plumbing</strong><br />Tell us what needs attention</p></div>
      </section>

      <section className="section section-wrap" id="services">
        <div className="section-heading"><p className="eyebrow">What we help with</p><h2>Practical help around the home</h2><p>Share the issue and HandyFix will arrange a visit to see the work.</p></div>
        <div className="service-grid">
          {services.map((service) => <article className="service-card" key={service.name}>
            <div className="service-card__image"><Image src={service.image} alt={service.alt} fill sizes="(max-width: 700px) 100vw, 50vw" /></div>
            <div className="service-card__body"><h3>{service.name}</h3><p>{service.description}</p><a href="#enquire">Request a visit <span aria-hidden="true">→</span></a></div>
          </article>)}
        </div>
      </section>

      <section className="emergency-panel section-wrap">
        <div><p className="eyebrow">For urgent electrical issues</p><h2>Safety comes first.</h2><p>{emergencyCopy.safety}</p><p className="emergency-panel__cost">{emergencyCopy.costNote}</p></div>
        <a className="button button--emergency" href={contact.emergencyHref}>Call {contact.emergencyNumber}</a>
      </section>

      <section className="service-area section-wrap">
        <div><p className="eyebrow">Our home base</p><h2>Based in Oregbeni, Benin City.</h2></div>
        <div className="service-area__detail"><p>HandyFix serves Benin City and nearby areas. Share your address in the request form so the team can confirm your visit.</p><p>Routine work is available Monday to Saturday. On Sundays, we take emergency call-outs only. Within Benin City, arrival is typically about 30 minutes, depending on the situation. Job duration depends on the nature of the work.</p></div>
        <div className="location-map"><div className="location-map__heading"><div><p className="eyebrow">Service area</p><h3>Benin City, Edo State</h3></div><a href="https://www.google.com/maps/search/?api=1&query=Benin%20City%2C%20Edo%20State%2C%20Nigeria" target="_blank" rel="noreferrer">Open in Google Maps <span aria-hidden="true">↗</span></a></div><LocationMap /></div>
      </section>

      <section className="section section-wrap gallery-section">
        <div className="section-heading"><p className="eyebrow">A look at the work</p><h2>Care for the details</h2><p className="disclosure">{homepageCopy.imageDisclosure}</p></div>
        <GalleryLightbox />
      </section>

      <section className="faq-section">
        <div className="section-wrap faq-layout"><div className="section-heading"><p className="eyebrow">Good to know</p><h2>Questions, answered.</h2><p>Still need help? Call or message us and tell us what is happening.</p><a className="text-link" href={contact.whatsappHref} target="_blank" rel="noreferrer">Message on WhatsApp →</a></div>
          <div className="faq-list">{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div>
        </div>
      </section>

      <section className="enquire section-wrap" id="enquire">
        <div className="enquire__intro"><p className="eyebrow">Take the next step</p><h2>Tell us what needs fixing.</h2><p>{homepageCopy.pricingNote} Share a few details and HandyFix will follow up about your visit.</p><p className="enquire__contact">Prefer to talk? <a href={contact.whatsappHref} target="_blank" rel="noreferrer">Message on WhatsApp</a> or call {" "}<a href={`tel:${contact.whatsappNumber.replaceAll(" ", "")}`}>{contact.whatsappNumber}</a>.</p><small>For emergencies, call {contact.emergencyNumber}. Calls only, {contact.emergencyHours}.</small></div>
        <EnquiryForm />
      </section>

      <footer className="site-footer"><div className="section-wrap site-footer__inner"><Link className="footer-brand" href="/" aria-label="HandyFix Services home"><Image src="/images/brand/handyfix-logo-full.webp" alt="HandyFix Services" width={600} height={400} /></Link><p>{homepageCopy.footer}</p><div className="footer-links"><a href={`tel:${contact.whatsappNumber.replaceAll(" ", "")}`}>Business: {contact.whatsappNumber}</a><a href={contact.emergencyHref}>Emergency (calls only): {contact.emergencyNumber}</a><Link href="/login">Staff sign in</Link></div><small>{homepageCopy.imageDisclosure}</small></div></footer>
    </main>
  );
}
