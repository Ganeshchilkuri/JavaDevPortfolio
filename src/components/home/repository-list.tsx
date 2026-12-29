"use client";

import { ArrowUpRightIcon, StarIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GitHubIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { useOnScreen } from "@/lib/hooks";

type Repository = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

type State =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; repositories: Repository[] };

const SHOWN = 6;

const monthYear = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

async function fetchRepositories(username: string, signal: AbortSignal) {
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=50`,
    { headers: { Accept: "application/vnd.github+json" }, signal },
  );
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const repositories: Repository[] = await response.json();
  return repositories
    .filter(({ fork, archived }) => !fork && !archived)
    .slice(0, SHOWN);
}

export function RepositoryList({
  username,
  profileUrl,
}: {
  username: string;
  profileUrl: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  const near = useOnScreen(list, "400px");
  const [state, setState] = useState<State>({ status: "loading" });
  const waiting = near && state.status === "loading";

  useEffect(() => {
    if (!waiting) return;
    const controller = new AbortController();
    fetchRepositories(username, controller.signal)
      .then((repositories) => setState({ status: "ready", repositories }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "failed" });
      });
    return () => controller.abort();
  }, [username, waiting]);

  return (
    <div ref={list} aria-busy={state.status === "loading"}>
      {state.status === "loading" && (
        <div className="grid gap-4 md:grid-cols-2">
          <p className="sr-only" role="status">
            Loading repositories
          </p>
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-32 rounded-2xl border bg-card motion-safe:animate-pulse"
            />
          ))}
        </div>
      )}

      {state.status === "failed" && (
        <p className="text-lg text-muted-foreground" role="status">
          GitHub isn’t answering right now. The repositories are on the profile
          page.
        </p>
      )}

      {state.status === "ready" && state.repositories.length === 0 && (
        <p className="text-lg text-muted-foreground" role="status">
          No public repositories yet.
        </p>
      )}

      {state.status === "ready" && state.repositories.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2">
          {state.repositories.map((repository) => (
            <li
              key={repository.id}
              className="group relative flex flex-col rounded-2xl border bg-card p-6 transition-colors duration-200 hover:border-line has-[a:focus-visible]:border-signal"
            >
              <a
                href={repository.html_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-start justify-between gap-4 font-heading text-lg tracking-tight outline-none after:absolute after:inset-0"
              >
                <span className="min-w-0 break-words">{repository.name}</span>
                <ArrowUpRightIcon
                  aria-hidden
                  className="mt-1 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-signal"
                />
              </a>
              {repository.description && (
                <p className="mt-2 line-clamp-2 text-muted-foreground">
                  {repository.description}
                </p>
              )}
              <p className="mt-auto flex flex-wrap items-center gap-x-4 pt-5 text-sm text-muted-foreground">
                {repository.language && <span>{repository.language}</span>}
                {repository.stargazers_count > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <StarIcon aria-hidden className="size-3.5" />
                    <span className="sr-only">Stars: </span>
                    {repository.stargazers_count}
                  </span>
                )}
                <span>
                  Updated {monthYear.format(new Date(repository.pushed_at))}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}

      <a
        href={profileUrl}
        target="_blank"
        rel="noreferrer"
        className={buttonVariants({ variant: "outline", className: "mt-8" })}
      >
        <GitHubIcon />
        View GitHub profile
      </a>
    </div>
  );
}
