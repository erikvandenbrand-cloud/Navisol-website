import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { getWorkItems } from "@/sanity/work";
import OurWorkClient from "./work-client";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Ons werk | Navisol",
  description:
    "Een selectie uit wat Navisol bouwde: aluminium boten op maat. A selection of the custom aluminium boats Navisol has built.",
  alternates: { canonical: `${SITE_URL}/our-work` },
  openGraph: {
    title: "Ons werk | Navisol",
    url: `${SITE_URL}/our-work`,
    siteName: "Navisol",
    locale: "nl_NL",
    type: "website",
  },
};

export default async function OurWorkPage() {
  const sanityItems = await getWorkItems();
  return <OurWorkClient sanityItems={sanityItems} />;
}
