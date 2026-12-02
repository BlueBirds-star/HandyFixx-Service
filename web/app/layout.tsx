import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const configuredSiteUrl =
  process.env.SITE_URL ||
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  process.env.VERCEL_URL;
const metadataBase = configuredSiteUrl
  ? new URL(configuredSiteUrl.includes("://") ? configuredSiteUrl : `https://${configuredSiteUrl}`)
  : new URL("https://handy-fixx-service.vercel.app");

export const metadata: Metadata = {
  title: "HandyFix Services",
  description:
    "Electrical and plumbing repairs in Benin City. Request a visit and follow job updates with HandyFix Services.",
  metadataBase,
  openGraph: {
    title: "HandyFix Services | Home repairs in Benin City",
    description:
      "Trusted electrical and plumbing repairs in Benin City. Request a visit and track your job with HandyFix Services.",
    type: "website",
    siteName: "HandyFix Services",
    url: "/",
    images: [
      {
        url: "/images/handyfix-share-preview.jpg?v=20261202",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "HandyFix technicians providing electrical and plumbing services in Benin City",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HandyFix Services | Home repairs in Benin City",
    description:
      "Trusted electrical and plumbing repairs in Benin City. Request a visit and track your job with HandyFix Services.",
    images: ["/images/handyfix-share-preview.jpg?v=20261202"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jakarta.variable}`}>
        <Providers>
          <div className="app-shell">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
