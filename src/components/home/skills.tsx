import { site } from "@/site.config";
import { Section } from "./section";

export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <div className="reveal grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {site.skills.map(({ title, skills }) => (
          <div key={title} className="bg-card p-6 md:p-8">
            <h3 className="font-sans text-sm text-muted-foreground">{title}</h3>
            <div className="mt-5 grid grid-cols-2 gap-x-6">
              {skills.map((group) => (
                <ul
                  key={group[0]}
                  className={
                    skills.length === 1
                      ? "col-span-2 grid grid-cols-2 content-start gap-x-6 gap-y-2.5"
                      : "space-y-2.5"
                  }
                >
                  {group.map((skill) => (
                    <li key={skill} className="leading-snug font-medium">
                      {skill}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
