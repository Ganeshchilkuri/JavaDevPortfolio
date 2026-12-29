import type { CaseStudy } from "./types";

export const jobhunt: CaseStudy = {
  slug: "jobhunt-pipeline",
  title: "JobHunt Pipeline",
  summary:
    "A command-line tool that collects job listings, removes duplicates, scores them against my profile and writes a ranked list each day.",
  kind: "personal",
  context: "Personal tool",
  status: "In development",
  stack: ["Python", "SQLite", "REST APIs", "CLI"],
  art: "ranking",

  problem: [
    "Job listings are spread across many sites. The same roles repeat, and most don’t match. Checking each site by hand takes time that’s better spent on a few good applications.",
  ],
  requirements: [
    "Collect listings from public APIs, with no account automation.",
    "Finish the run even when a source is down.",
    "Store each listing once, however often it shows up.",
    "Rank listings against a profile I can edit.",
    "Remember what I’ve applied to and what I’ve skipped.",
  ],
  solution: [
    "One command runs the pipeline: collect, score, store, write a digest. Each source has its own collector, and every collector returns listings in the same shape. The rest of the code doesn’t need to know where a listing came from.",
    "The digest is a Markdown file with the top 30 open jobs, best match first. Other commands draft a cover letter from a template and mark a job as applied or skipped.",
  ],
  technology: [
    {
      name: "Python",
      reason:
        "A small tool with a lot of HTTP and text parsing. Two libraries cover it: `requests` and `beautifulsoup4`.",
    },
    {
      name: "SQLite",
      reason:
        "One user, one file, no server. An index on status and score covers the query behind the digest.",
    },
    {
      name: "A plain config file",
      reason:
        "Keywords, weights and locations live in one place, so tuning the ranking doesn’t touch the pipeline.",
    },
  ],
  diagrams: [
    {
      type: "flow",
      description:
        "Job boards, company career sites and aggregator APIs feed a set of collectors, one per source. Listings are scored against a profile and stored in SQLite, one row per listing. The top 30 go into a daily Markdown digest. A command-line interface reads the database to draft letters and mark jobs as applied or skipped.",
      caption:
        "Collectors run one after another. If one fails, the run carries on with the rest.",
      nodes: [
        {
          id: "boards",
          label: "Job boards",
          detail: "Remotive, …",
          kind: "external",
          wide: [0, 0],
          tall: [0, 0],
        },
        {
          id: "careers",
          label: "Career sites",
          detail: "Greenhouse, …",
          kind: "external",
          wide: [0, 1],
          tall: [1, 0],
        },
        {
          id: "aggregators",
          label: "Aggregators",
          detail: "JSearch, …",
          kind: "external",
          wide: [0, 2],
          tall: [1, 1],
        },
        {
          id: "collectors",
          label: "Collectors",
          detail: "one per source",
          kind: "service",
          wide: [1, 1],
          tall: [0, 1],
        },
        {
          id: "score",
          label: "Score",
          detail: "against profile",
          kind: "service",
          wide: [2, 1],
          tall: [0, 2],
        },
        {
          id: "db",
          label: "SQLite",
          detail: "deduplicated",
          kind: "store",
          wide: [3, 1],
          tall: [0, 3],
        },
        {
          id: "digest",
          label: "Daily digest",
          detail: "top 30",
          kind: "external",
          wide: [4, 1],
          tall: [0, 4],
        },
        {
          id: "cli",
          label: "Commands",
          detail: "letter, applied",
          kind: "service",
          wide: [3, 2],
          tall: [1, 3],
        },
      ],
      edges: [
        {
          from: "boards",
          to: "collectors",
          kind: "side",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "careers",
          to: "collectors",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "aggregators",
          to: "collectors",
          kind: "side",
          wide: ["right", "left"],
          tall: ["left", "right"],
        },
        {
          from: "collectors",
          to: "score",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "score",
          to: "db",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "db",
          to: "digest",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "cli",
          to: "db",
          kind: "side",
          wide: ["top", "bottom"],
          tall: ["left", "right"],
        },
      ],
    },
  ],
  challenges: [
    {
      title: "One broken source shouldn’t cost the whole run",
      response:
        "Each collector is isolated. If it fails, the error is logged and the digest is built from the sources that worked.",
    },
    {
      title: "The same listing appears day after day",
      response:
        "A listing’s ID is a hash of its URL, title and company. If the ID is already stored, only the last-seen date changes.",
    },
    {
      title: "Rate limits",
      response:
        "When LinkedIn’s guest endpoint answers 429, the collector waits 20 seconds, then 40, then 60, with a few random seconds added each time.",
    },
    {
      title: "Keyword matches alone rank badly",
      response:
        "The score also looks at the years of experience a listing asks for, and takes points off for senior titles and other stacks.",
    },
  ],
  outcome: [
    "The pipeline works end to end, and six of its sources need no API key.",
    "The run on 29 December 2026 collected 482 listings from seven sources. 409 of them were new.",
  ],
  improvements: [
    "Match the same job across sources. Two boards mean two URLs, so today it’s stored twice.",
    "Rescore saved listings when the profile changes. A score is currently set once, when the listing is first seen.",
    "Tests for the scoring rules.",
  ],
};
