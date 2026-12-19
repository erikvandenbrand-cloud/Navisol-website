import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import ClientBody from "./ClientBody";
import Script from "next/script";
import { LanguageProvider } from "@/contexts/language-context";
import { SiteChrome } from "@/components/site-chrome";
import { SITE_URL } from "@/lib/site";
import { CONTACT_DETAILS } from "@/lib/content";

/* Gestructureerde gegevens: alleen feiten die ook zichtbaar op de site staan. */
const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Navisol",
  legalName: "Navisol B.V.",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo-navisol-transparant.png`,
  description:
    "Navisol ontwerpt en bouwt complete aluminium boten op maat, van eerste schets tot varend schip. Custom aluminium boats, designed and built in Elburg, the Netherlands.",
  slogan: "From sketch to sea.",
  email: CONTACT_DETAILS.email,
  telephone: "+31850600139",
  address: {
    "@type": "PostalAddress",
    streetAddress: CONTACT_DETAILS.address1,
    postalCode: "8081 HH",
    addressLocality: "Elburg",
    addressCountry: "NL",
  },
  sameAs: [
    "https://www.linkedin.com/company/navisol",
    "https://www.facebook.com/navisol",
  ],
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Navisol | From sketch to sea. Aluminium boten op maat",
  description:
    "Navisol ontwerpt en bouwt complete aluminium boten op maat, van eerste schets tot varend schip. Custom aluminium boats, designed and built in Elburg, the Netherlands.",
  keywords:
    "aluminium boten op maat, jachtbouw op maat, aluminium jachtbouw, custom aluminium boats, custom yacht building, Elburg, Nederland",
  authors: [{ name: "Navisol" }],
  openGraph: {
    title: "Navisol | From sketch to sea.",
    description:
      "Navisol ontwerpt en bouwt complete aluminium boten op maat, van eerste schets tot varend schip. Custom aluminium boats, designed and built in Elburg, the Netherlands.",
    url: SITE_URL,
    siteName: "Navisol",
    locale: "nl_NL",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl" className={`${inter.variable} ${fraunces.variable}`}>
      <head>
        <Script
          crossOrigin="anonymous"
          src="//unpkg.com/same-runtime/dist/index.global.js"
        />
      </head>
      <body suppressHydrationWarning className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_LD) }}
        />
        <LanguageProvider>
          <ClientBody>
            <SiteChrome>{children}</SiteChrome>
          </ClientBody>
        </LanguageProvider>
      </body>
    </html>
  );
}
