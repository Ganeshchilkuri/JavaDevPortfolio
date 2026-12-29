import type { CaseStudy } from "./types";

export const dataMigration: CaseStudy = {
  slug: "enterprise-data-migration",
  title: "Enterprise Data Migration Utility",
  summary:
    "A utility for STMicroelectronics that turns CSV files into published messages on a community platform. It was used again after go-live to load historical messages.",
  kind: "client",
  context: "Client project at ITD Tech, for STMicroelectronics",
  stack: ["Java", "Spring Boot", "CSV Processing"],
  art: "migration",

  problem: [
    "STMicroelectronics needed messages loaded into its community platform. The data was in structured CSV files, and the way in was the platform’s API. Each record had to be checked and reshaped before it could be published.",
    "A bad load is hard to undo. Once a message is published, people can see it, so the checking has to happen before the API call.",
  ],
  requirements: [
    "Read structured CSV files.",
    "Validate records before anything is published.",
    "Transform each record into the shape the platform’s API expects.",
    "Publish the messages through that API.",
    "Work again after go-live, for historical messages.",
  ],
  solution: [
    "The utility is a Spring Boot application that works in stages: read, validate, transform, publish. Each stage has one job. Problems with the data surface in validation, and problems with the API surface in publishing.",
    "It depends only on a file format and an API, so the same utility could be used again after go-live to load historical messages.",
  ],
  technology: [
    {
      name: "Java and Spring Boot",
      reason:
        "Configuration, HTTP clients and logging come ready to use, which suits a tool that has to run against different environments.",
    },
    {
      name: "CSV",
      reason:
        "Almost any system can export it, and people can open a file and check it before a load.",
    },
    {
      name: "The platform’s own API",
      reason:
        "Messages go through the platform’s rules instead of around them, so they behave like any other message.",
    },
  ],
  diagrams: [
    {
      type: "flow",
      description:
        "CSV files are read and validated, transformed to match the API’s fields, and published to the community platform through its API. Invalid rows are kept out of the load. After go-live, historical messages went through the same steps.",
      caption:
        "Simplified. The launch data and the later historical messages go through the same steps.",
      nodes: [
        {
          id: "launch",
          label: "Launch data",
          detail: "CSV files",
          kind: "external",
          wide: [0, 0],
          tall: [0, 0],
        },
        {
          id: "history",
          label: "Past messages",
          detail: "after go-live",
          kind: "external",
          wide: [0, 1],
          tall: [1, 0],
        },
        {
          id: "validate",
          label: "Validate",
          detail: "check each row",
          kind: "service",
          wide: [1, 0.5],
          tall: [0, 1],
        },
        {
          id: "transform",
          label: "Transform",
          detail: "map the fields",
          kind: "service",
          wide: [2, 0.5],
          tall: [0, 2],
        },
        {
          id: "publish",
          label: "Publish",
          detail: "call the API",
          kind: "service",
          wide: [3, 0.5],
          tall: [0, 3],
        },
        {
          id: "platform",
          label: "Community",
          detail: "platform API",
          kind: "external",
          wide: [4, 0.5],
          tall: [0, 4],
        },
        {
          id: "invalid",
          label: "Invalid rows",
          detail: "kept out",
          kind: "store",
          wide: [1, 1.6],
          tall: [1, 1],
        },
      ],
      edges: [
        {
          from: "launch",
          to: "validate",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "history",
          to: "validate",
          kind: "side",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "validate",
          to: "transform",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "transform",
          to: "publish",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "publish",
          to: "platform",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "validate",
          to: "invalid",
          kind: "side",
          wide: ["bottom", "top"],
          tall: ["right", "left"],
        },
      ],
    },
  ],
  challenges: [
    {
      title: "Records that don’t fit the format",
      response:
        "Validation runs before publishing, so a bad record is caught in the file and never gets halfway into the platform.",
    },
    {
      title: "Two different ideas of a message",
      response:
        "A separate transform step maps CSV columns to the fields the API expects. When the mapping changes, the other steps stay as they are.",
    },
    {
      title: "The need didn’t end at go-live",
      response:
        "Historical messages were loaded later with the same utility, so nobody had to write a second one.",
    },
  ],
  designNotes: [
    {
      title: "Validation strategy",
      body: [
        "Check structure first: columns, types, required values. Then check meaning: dates that make sense, references that exist. Report every problem in the file at once. Stopping at the first error means fixing a file one row at a time.",
      ],
    },
    {
      title: "Batch size",
      body: [
        "A bigger batch means fewer calls, and more to redo when one fails. A good size is the largest one you’d be happy to run twice, within the API’s limits.",
      ],
    },
    {
      title: "Partial failure",
      body: [
        "A load that stops at row 6,000 shouldn’t start again from row 1. Recording a result for each row lets the second run skip what’s already published. It also prevents duplicates, which are harder to clean up than gaps.",
      ],
    },
  ],
  outcome: [
    "Messages from structured CSV files were validated, transformed and published to the community platform through its APIs.",
    "The same utility was reused after go-live to load historical messages.",
  ],
  improvements: [
    "A dry run that validates a file and lists what would be published.",
    "A report after each run: rows read, published and rejected, with reasons.",
    "A way to resume from the last published row after an interruption.",
  ],
};
