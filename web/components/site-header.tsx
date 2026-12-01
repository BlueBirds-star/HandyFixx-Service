import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { contact } from "@/content/site";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="HandyFix Services home">
        <Image
          className="brand__mark"
          src="/images/brand/handyfix-house-mark.png"
          alt=""
          width={512}
          height={512}
        />
        <span className="brand__name">HandyFix Services</span>
      </Link>
      <nav className="header-actions" aria-label="Quick links">
        <a className="header-whatsapp" href={contact.whatsappHref} target="_blank" rel="noreferrer">WhatsApp</a>
        <ThemeToggle />
      </nav>
    </header>
  );
}
