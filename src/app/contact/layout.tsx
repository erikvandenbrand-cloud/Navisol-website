import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

/* De contactpagina is een client-component en kan zelf geen metadata
   exporteren; deze layout levert titel, beschrijving en canonical. */
export const metadata: Metadata = {
  title: "Contact | Navisol",
  description:
    "Neem contact op met Navisol in Elburg over een aluminium boot op maat. Contact Navisol about a custom aluminium boat.",
  alternates: { canonical: `${SITE_URL}/contact` },
  openGraph: {
    title: "Contact | Navisol",
    url: `${SITE_URL}/contact`,
    siteName: "Navisol",
    locale: "nl_NL",
    type: "website",
  },
};

export default function ContactLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
