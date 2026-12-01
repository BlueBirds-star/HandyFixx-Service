import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { ChatbotLauncher } from "@/components/chatbot-launcher";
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

export const metadata: Metadata = {
  title: "HandyFix Services",
  description:
    "Electrical and plumbing repairs in Benin City. Request a visit and follow job updates with HandyFix Services.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jakarta.variable}`}>
        <Providers>
          <div className="app-shell">
            <SiteHeader />
            {children}
            <ChatbotLauncher />
          </div>
        </Providers>
      </body>
    </html>
  );
}
