import { site } from "@/site.config";

export function About() {
  const { lead, paragraphs, facts } = site.about;

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="page grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-8"
    >
      <div className="reveal lg:col-span-8">
        <h2 id="about-title" className="sr-only">
          About
        </h2>
        <p className="max-w-[24em] font-heading text-[clamp(1.625rem,1.2rem+1.7vw,2.5rem)] leading-[1.22] tracking-[-0.025em]">
          {lead}
        </p>
        <div className="mt-8 max-w-[42rem] space-y-5 text-lg leading-relaxed text-muted-foreground">
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
      <dl className="reveal self-end lg:col-span-4 lg:border-l lg:pl-8">
        {facts.map(({ label, value }) => (
          <div
            key={label}
            className="border-t py-4 first:border-t-0 first:pt-0 last:pb-0"
          >
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
