import { githubUrl, site } from "@/site.config";
import { RepositoryList } from "./repository-list";
import { Section } from "./section";

export function GitHub() {
  if (!githubUrl) {
    if (process.env.NODE_ENV !== "development") return null;
    return (
      <Section id="github" title="GitHub">
        <p className="rounded-2xl border border-dashed border-line p-6 text-muted-foreground">
          Only visible in development: set{" "}
          <code className="font-mono text-foreground">githubUsername</code> in{" "}
          <code className="font-mono text-foreground">src/site.config.ts</code>{" "}
          to show your repositories here. Until then, visitors don’t see this
          section or any GitHub link.
        </p>
      </Section>
    );
  }

  return (
    <Section
      id="github"
      title="GitHub"
      intro="Public repositories, most recently updated first."
    >
      <RepositoryList username={site.githubUsername} profileUrl={githubUrl} />
    </Section>
  );
}
