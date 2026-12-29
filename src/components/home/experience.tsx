import { cn } from "@/lib/utils";
import { site } from "@/site.config";
import { Section } from "./section";

const credentials = [
  { title: "Education", items: site.education, span: "lg:col-span-4" },
  {
    title: "Certifications",
    items: site.certifications,
    span: "lg:col-span-8 lg:pl-9",
  },
];

export function Experience() {
  const { name, formerly, location, period, roles } = site.employer;

  return (
    <Section id="experience" title="Experience">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <div className="reveal lg:sticky lg:top-24">
            <h3 className="text-2xl tracking-tight">{name}</h3>
            <p className="mt-1 text-muted-foreground">formerly {formerly}</p>
            <p className="mt-4 text-muted-foreground">
              {location}
              <br />
              {period}
            </p>
          </div>
        </div>

        <ol className="relative lg:col-span-8">
          <span
            aria-hidden
            className="grow-line absolute top-3 bottom-0 left-[5px] w-0.5 bg-linear-to-b from-signal via-line to-transparent"
          />
          {roles.map((role) => (
            <li key={role.title} className="relative pb-14 pl-9 last:pb-0">
              <span
                aria-hidden
                className={cn(
                  "absolute top-2 left-0 size-3 rounded-full border-2",
                  role.current
                    ? "border-signal bg-signal ring-4 ring-signal/20"
                    : "border-line bg-background",
                )}
              />
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h4 className="text-xl tracking-tight">{role.title}</h4>
                <p className="text-muted-foreground">{role.period}</p>
              </div>
              <ul className="mt-5 max-w-[44rem] space-y-3.5">
                {role.points.map((point) => (
                  <li
                    key={point}
                    className="reveal leading-relaxed text-foreground/85"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-16 grid gap-10 border-t pt-10 md:mt-20 lg:grid-cols-12 lg:gap-8">
        {credentials.map(({ title, items, span }) => (
          <div key={title} className={cn("reveal", span)}>
            <h3 className="font-sans text-sm text-muted-foreground">{title}</h3>
            <ul
              className={cn(
                "mt-4 grid gap-x-8 gap-y-4",
                items.length > 1 && "sm:grid-cols-2",
              )}
            >
              {items.map(({ title: item, detail }) => (
                <li key={item}>
                  <p className="font-medium">{item}</p>
                  <p className="text-muted-foreground">{detail}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
