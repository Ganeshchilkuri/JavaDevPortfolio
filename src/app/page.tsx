import type { Metadata } from "next";
import { About } from "@/components/home/about";
import { Contact } from "@/components/home/contact";
import { Experience } from "@/components/home/experience";
import { GitHub } from "@/components/home/github";
import { Hero } from "@/components/home/hero";
import { Resume } from "@/components/home/resume";
import { Skills } from "@/components/home/skills";
import { Work } from "@/components/home/work";
import { siteUrl } from "@/lib/site-url";
import { githubUrl, site } from "@/site.config";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.title,
  description: site.headline,
  url: siteUrl,
  email: `mailto:${site.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    addressCountry: site.address.country,
  },
  worksFor: { "@type": "Organization", name: site.employer.name },
  sameAs: [site.linkedin, githubUrl].filter(Boolean),
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Work />
      <GitHub />
      <Resume />
      <Contact />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
