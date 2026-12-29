import { GitHubIcon, LinkedInIcon } from "@/components/icons";
import { githubUrl, site } from "@/site.config";
import { ContactForm } from "./contact-form";
import { CopyEmail } from "./copy-email";

const profiles = [
  { label: "LinkedIn", href: site.linkedin, Icon: LinkedInIcon },
  ...(githubUrl ? [{ label: "GitHub", href: githubUrl, Icon: GitHubIcon }] : []),
];

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="page grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-8"
    >
      <div className="reveal lg:col-span-5">
        <h2 id="contact-title" className="max-w-[12em] text-section">
          Hiring for a Java role?
        </h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
          Tell me about the team and what you’re building. I’m also happy to
          walk through any of the systems on this site.
        </p>
        <CopyEmail email={site.email} />
        <ul className="mt-4 flex flex-wrap gap-x-6">
          {profiles.map(({ label, href, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 py-2.5 text-muted-foreground transition-colors hover:text-foreground"
              >
                <Icon />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="reveal lg:col-span-7 lg:pl-9">
        <ContactForm />
      </div>
    </section>
  );
}
