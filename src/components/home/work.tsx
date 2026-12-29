import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { CaseStudyArt } from "@/components/case-study/art";
import { caseStudies } from "@/content/case-studies";
import type { CaseStudy } from "@/content/case-studies/types";
import { cn } from "@/lib/utils";
import { Section } from "./section";

function StudyCard({ study, wide }: { study: CaseStudy; wide: boolean }) {
  return (
    <article
      className={cn(
        "group reveal relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-colors duration-200 hover:border-line has-[a:focus-visible]:border-signal",
        wide && "md:col-span-2 md:flex-row-reverse",
      )}
    >
      {study.art && (
        <div
          className={cn(
            "flex items-center border-b bg-background/50 px-4 py-6 sm:px-8",
            wide && "md:w-1/2 md:border-b-0 md:border-l",
          )}
        >
          <CaseStudyArt name={study.art} />
        </div>
      )}
      <div
        className={cn(
          "flex flex-1 flex-col items-start p-6 md:p-8",
          wide && "md:justify-center md:p-10",
        )}
      >
        <p className="text-sm text-muted-foreground">
          {[study.context, study.status].filter(Boolean).join(" · ")}
        </p>
        <h3 className="mt-3 text-2xl leading-tight tracking-tight">
          <Link
            href={`/work/${study.slug}`}
            prefetch={true}
            className="outline-none after:absolute after:inset-0"
          >
            {study.title}
          </Link>
        </h3>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          {study.summary}
        </p>
        <p className="mt-5 text-sm">{study.stack.join(" · ")}</p>
        <span
          aria-hidden
          className="mt-6 inline-flex items-center gap-2 font-medium text-signal"
        >
          Read the case study
          <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}

export function Work() {
  return (
    <Section
      id="work"
      title="Case studies"
      intro="Three systems from client work and one I’m building for myself. The client code is private, so these pages cover the problem, the design and the trade-offs."
    >
      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        {caseStudies.map((study, index) => (
          <StudyCard key={study.slug} study={study} wide={index % 3 === 0} />
        ))}
      </div>
    </Section>
  );
}
