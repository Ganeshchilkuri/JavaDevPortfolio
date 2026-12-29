import { ArrowLeftIcon, ArrowRightIcon, DownloadIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CaseStudyArt } from "@/components/case-study/art";
import { ContentsNav } from "@/components/case-study/contents-nav";
import { FlowDiagram } from "@/components/case-study/flow-diagram";
import { RetryLab } from "@/components/case-study/retry-lab";
import { RichText } from "@/components/case-study/rich-text";
import { SequenceDiagram } from "@/components/case-study/sequence-diagram";
import { GitHubIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import {
  caseStudies,
  getCaseStudy,
  getNextCaseStudy,
} from "@/content/case-studies";
import type { CaseStudy } from "@/content/case-studies/types";
import { getResume } from "@/lib/public-files";
import { site } from "@/site.config";

export const instant = false;

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  return {
    title: study.title,
    description: study.summary,
    alternates: { canonical: `/work/${slug}` },
  };
}

function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="max-w-[42rem] space-y-5 text-lg leading-relaxed text-foreground/85">
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>
          <RichText>{paragraph}</RichText>
        </p>
      ))}
    </div>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="max-w-[42rem] text-lg leading-relaxed text-foreground/85">
      {items.map((item) => (
        <li key={item} className="border-t py-3.5 first:border-t-0 first:pt-0">
          <RichText>{item}</RichText>
        </li>
      ))}
    </ul>
  );
}

function Rows({ rows }: { rows: { term: string; text: string }[] }) {
  return (
    <dl>
      {rows.map(({ term, text }) => (
        <div
          key={term}
          className="grid gap-x-8 gap-y-2 border-t py-6 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,5fr)_minmax(0,9fr)]"
        >
          <dt className="font-heading text-lg leading-snug tracking-tight">
            {term}
          </dt>
          <dd className="leading-relaxed text-muted-foreground">
            <RichText>{text}</RichText>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Diagrams({ study }: { study: CaseStudy }) {
  return (
    <div className="space-y-14">
      {study.diagrams.map((diagram, index) => {
        const id = `${study.slug}-diagram-${index}`;
        return (
          <figure key={id}>
            {diagram.title && (
              <h3 className="mb-6 text-xl tracking-tight">{diagram.title}</h3>
            )}
            {diagram.type === "flow" ? (
              <FlowDiagram diagram={diagram} id={id} />
            ) : (
              <SequenceDiagram diagram={diagram} id={id} />
            )}
            <figcaption className="mt-6 text-muted-foreground">
              {diagram.caption}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

function DesignNotes({ notes }: { notes: NonNullable<CaseStudy["designNotes"]> }) {
  return (
    <div className="space-y-12">
      {notes.map(({ title, body, table, code }) => (
        <div key={title}>
          <h3 className="mb-4 text-xl tracking-tight">{title}</h3>
          <Prose paragraphs={body} />
          {table && (
              <table className="mt-6 w-full text-left">
                <thead>
                  <tr className="border-b text-sm text-muted-foreground">
                    {table.columns.map((column) => (
                      <th key={column} scope="col" className="pr-4 pb-3 font-normal md:pr-6">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map(([first, ...rest]) => (
                    <tr key={first} className="border-b align-top last:border-b-0">
                      <th scope="row" className="w-[30%] py-3.5 pr-4 font-mono text-sm leading-6 font-normal md:pr-6">
                        {first}
                      </th>
                      {rest.map((cell) => (
                        <td key={cell} className="py-3.5 pr-4 text-foreground/85 last:pr-0 md:pr-6">
                          <RichText>{cell}</RichText>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
          )}
          {code && (
            <figure className="mt-6 max-w-[42rem]">
              <pre
                tabIndex={0}
                className="overflow-x-auto rounded-xl border bg-card p-5 font-mono text-sm leading-relaxed"
              >
                <code>{code.source}</code>
              </pre>
              <figcaption className="mt-3 text-sm text-muted-foreground">
                {code.caption}
              </figcaption>
            </figure>
          )}
        </div>
      ))}
    </div>
  );
}

function buildSections(study: CaseStudy) {
  const sections: {
    key: string;
    title: string;
    short?: string;
    content: ReactNode;
  }[] = [
    { key: "problem", title: "Problem", content: <Prose paragraphs={study.problem} /> },
    { key: "requirements", title: "Requirements", content: <List items={study.requirements} /> },
    { key: "solution", title: "Solution", content: <Prose paragraphs={study.solution} /> },
    {
      key: "technology",
      title: "Technology choices",
      content: (
        <Rows
          rows={study.technology.map(({ name, reason }) => ({ term: name, text: reason }))}
        />
      ),
    },
    { key: "architecture", title: "Architecture", content: <Diagrams study={study} /> },
    {
      key: "challenges",
      title: "Challenges",
      content: (
        <Rows
          rows={study.challenges.map(({ title, response }) => ({ term: title, text: response }))}
        />
      ),
    },
  ];

  if (study.demo === "retry") {
    sections.push({
      key: "simulation",
      title: "Try it: one delivery, start to finish",
      short: "Simulation",
      content: (
        <>
          <p className="mb-6 max-w-[42rem] text-lg leading-relaxed text-foreground/85">
            Pick how the API fails, then send a message. Each arc is the wait
            before the next try.
          </p>
          <RetryLab />
          <p className="mt-4 text-muted-foreground">
            A simplified model that runs in your browser. The timings are
            examples, not production settings.
          </p>
        </>
      ),
    });
  }

  if (study.designNotes) {
    sections.push({
      key: "design-notes",
      title: "Design notes",
      content: <DesignNotes notes={study.designNotes} />,
    });
  }

  sections.push(
    { key: "outcome", title: "Outcome", content: <List items={study.outcome} /> },
    {
      key: "improvements",
      title: "What I’d improve next",
      content: <List items={study.improvements} />,
    },
  );

  return sections.map((section) => ({
    ...section,
    id: `${study.slug}-${section.key}`,
  }));
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const next = getNextCaseStudy(slug);
  const resume = getResume();
  const sections = buildSections(study);

  return (
    <article className="pt-28 md:pt-36">
      <header className="page grid items-center gap-10 pb-14 md:pb-20 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <Link
            href="/#work"
            className="-ml-1 inline-flex items-center gap-2 rounded-md px-1 py-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon aria-hidden className="size-4" />
            All case studies
          </Link>
          <h1 className="mt-5 text-title">{study.title}</h1>
          <p className="mt-6 max-w-[34em] text-lead text-foreground/80">
            {study.summary}
          </p>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5">
            <div>
              <dt className="text-sm text-muted-foreground">Context</dt>
              <dd className="mt-1 font-medium">{study.context}</dd>
            </div>
            {study.status && (
              <div>
                <dt className="text-sm text-muted-foreground">Status</dt>
                <dd className="mt-1 font-medium text-signal">{study.status}</dd>
              </div>
            )}
            <div>
              <dt className="text-sm text-muted-foreground">Built with</dt>
              <dd className="mt-1 font-medium">{study.stack.join(" · ")}</dd>
            </div>
          </dl>
          {study.repoUrl && (
            <a
              href={study.repoUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", className: "mt-8" })}
            >
              <GitHubIcon />
              Source on GitHub
            </a>
          )}
        </div>
        {study.art && (
          <div className="max-lg:hidden lg:col-span-5 lg:pl-6">
            <CaseStudyArt name={study.art} />
          </div>
        )}
      </header>

      <div className="page">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 border-t pt-14 md:pt-20 xl:grid-cols-[12.5rem_minmax(0,1fr)]">
        <aside className="hidden xl:block">
          <ContentsNav
            entries={sections.map(({ id, title, short }) => ({
              id,
              title: short ?? title,
            }))}
          />
        </aside>
        <div className="space-y-16 md:space-y-24">
          {sections.map(({ id, title, content }) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`}>
              <h2 id={`${id}-title`} className="mb-6 text-[1.75rem] leading-tight tracking-[-0.025em] md:mb-8">
                {title}
              </h2>
              {content}
            </section>
          ))}
          {study.kind === "client" && (
            <p className="max-w-[42rem] border-t pt-6 text-muted-foreground">
              This is private client work. The diagrams are simplified, and no
              source code or client data appears here.
            </p>
          )}
        </div>
        </div>
      </div>

      <footer className="page mt-20 md:mt-28">
        <div className="grid gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-2">
          <div className="flex flex-col items-start bg-card p-6 md:p-10">
            <h2 className="text-2xl tracking-tight">Want the details?</h2>
            <p className="mt-2 text-muted-foreground">
              I’m happy to talk through this system.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/#contact" className={buttonVariants()}>
                Contact me
              </Link>
              {resume && (
                <a
                  href={resume.href}
                  download={site.resumeFileName}
                  className={buttonVariants({ variant: "outline" })}
                >
                  <DownloadIcon aria-hidden />
                  Resume
                </a>
              )}
            </div>
          </div>
          <Link
            href={`/work/${next.slug}`}
            prefetch={true}
            className="group flex flex-col bg-card p-6 transition-colors -outline-offset-4 hover:bg-accent md:p-10"
          >
            <span className="text-muted-foreground">Next case study</span>
            <span className="mt-2 font-heading text-2xl leading-tight tracking-tight">
              {next.title}
            </span>
            <ArrowRightIcon
              aria-hidden
              className="mt-6 size-6 text-signal transition-transform duration-200 group-hover:translate-x-1 md:mt-auto"
            />
          </Link>
        </div>
      </footer>
    </article>
  );
}
