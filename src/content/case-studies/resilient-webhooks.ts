import type { CaseStudy } from "./types";

export const resilientWebhooks: CaseStudy = {
  slug: "resilient-webhook-platform",
  title: "Resilient Webhook & Integration Platform",
  summary:
    "Retries, recovery and authentication for connectors that depend on APIs they don’t control.",
  kind: "client",
  context: "Client work at ITD Tech",
  stack: ["Java", "Spring Boot", "ActiveMQ", "MongoDB", "mTLS"],
  art: "backoff",
  demo: "retry",

  problem: [
    "A connector depends on other people’s APIs. They time out, restart, change their limits, and sometimes refuse valid requests.",
    "If one webhook delivery fails and nobody notices, the two systems disagree from then on. The platform has to notice, wait, try again, and know when to stop.",
  ],
  requirements: [
    "Retry failed webhook deliveries automatically, waiting longer each time.",
    "Recover entities that failed, across all the third-party connectors.",
    "Treat 403 and 429 responses from external APIs as rate limits and slow down.",
    "Authenticate the SAP-to-CheckStep connector with mTLS and a session key.",
    "Process work asynchronously, so a slow API doesn’t hold up the sender.",
  ],
  solution: [
    "Incoming work goes onto an ActiveMQ queue, which makes accepting an event and delivering it two separate steps. A slow API delays its own deliveries, and the sender still gets a quick response.",
    "A failed delivery is retried with exponential backoff. Entities that stay failed are picked up by automatic recovery instead of waiting for someone to spot them. Delivery status is kept in MongoDB.",
    "The SAP-to-CheckStep connector authenticates with mutual TLS and a session key.",
  ],
  technology: [
    {
      name: "ActiveMQ",
      reason:
        "It separates receiving from delivering. Delayed redelivery and dead-letter queues are built in.",
    },
    {
      name: "MongoDB",
      reason:
        "Delivery state lives outside the queue, where it survives a restart and can be queried.",
    },
    {
      name: "mTLS",
      reason:
        "Both sides prove who they are with certificates, so there’s no shared password to leak or rotate.",
    },
    {
      name: "Java and Spring Boot",
      reason:
        "Spring has first-class support for JMS listeners, HTTP clients and TLS configuration.",
    },
  ],
  diagrams: [
    {
      type: "flow",
      title: "Delivery path",
      description:
        "A source platform sends a webhook event to a Spring Boot receiver, which puts it on an ActiveMQ queue. A delivery worker takes it from the queue and calls the external API. If the call fails, the message waits and is retried. The worker records delivery status in MongoDB, and a recovery process reads failed entities from there and puts them back on the queue.",
      caption:
        "Simplified. Dashed lines are the two ways a message gets another chance: a retry within the delivery, and recovery afterwards.",
      nodes: [
        {
          id: "source",
          label: "Source platform",
          detail: "webhook event",
          kind: "external",
          wide: [0, 0],
          tall: [0, 0],
        },
        {
          id: "receiver",
          label: "Receiver",
          detail: "Spring Boot",
          kind: "service",
          wide: [1, 0],
          tall: [0, 1],
        },
        {
          id: "queue",
          label: "Queue",
          detail: "ActiveMQ",
          kind: "queue",
          wide: [2, 0],
          tall: [0, 2],
        },
        {
          id: "worker",
          label: "Delivery worker",
          detail: "auth, limits",
          kind: "service",
          wide: [3, 0],
          tall: [0, 3],
        },
        {
          id: "api",
          label: "External API",
          detail: "e.g. CheckStep",
          kind: "external",
          wide: [4, 0],
          tall: [0, 4],
        },
        {
          id: "recovery",
          label: "Recovery",
          detail: "failed entities",
          kind: "service",
          wide: [2, 1],
          tall: [1, 2],
        },
        {
          id: "status",
          label: "Delivery status",
          detail: "MongoDB",
          kind: "store",
          wide: [3, 1],
          tall: [1, 3],
        },
      ],
      edges: [
        {
          from: "source",
          to: "receiver",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "receiver",
          to: "queue",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "queue",
          to: "worker",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "worker",
          to: "api",
          kind: "main",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "api",
          to: "queue",
          kind: "retry",
          label: "failed: wait, then retry",
          wide: ["top", "top"],
          tall: ["left", "left"],
        },
        {
          from: "worker",
          to: "status",
          kind: "side",
          wide: ["bottom", "top"],
          tall: ["right", "left"],
        },
        {
          from: "status",
          to: "recovery",
          kind: "side",
          wide: ["left", "right"],
          tall: ["top", "bottom"],
        },
        {
          from: "recovery",
          to: "queue",
          kind: "retry",
          wide: ["top", "bottom"],
          tall: ["left", "right"],
        },
      ],
    },
    {
      type: "sequence",
      title: "Authentication handshake",
      description:
        "The connector opens a TLS connection to the SAP API. The API sends its certificate and asks for the client’s. The connector sends its certificate and proves it holds the private key. Over that verified channel the API returns a session key, which the connector sends with each API call. When the key expires, the connector authenticates again.",
      caption:
        "Mutual TLS proves who is calling. The session key then travels with each request.",
      actors: ["Connector", "SAP API"],
      messages: [
        { from: 0, label: "Client hello" },
        { from: 1, label: "Server certificate, asks for the client’s" },
        { from: 0, label: "Client certificate and proof of its key" },
        { from: 1, label: "Session key", emphasis: true },
        { from: 0, label: "API calls with the session key" },
        { from: 1, label: "Key expired: authenticate again" },
      ],
    },
  ],
  challenges: [
    {
      title: "Eager retries make an outage worse",
      response:
        "Each wait is longer than the one before. A brief failure clears on the first retry, and a long outage isn’t met with a flood of calls.",
    },
    {
      title: "Rate limits don’t always look like rate limits",
      response:
        "Some APIs answer 429 when you’re over the limit and others answer 403. I handled both, so a throttled call slows down instead of being written off as a permanent failure.",
    },
    {
      title: "Some entities stay failed",
      response:
        "Automatic recovery picks failed entities up again across the third-party connectors, so one bad hour doesn’t leave a permanent gap.",
    },
    {
      title: "SAP needed certificate-based authentication",
      response:
        "I secured the SAP-to-CheckStep connector with mTLS session-key authentication. Both sides verify each other before any data moves.",
    },
  ],
  designNotes: [
    {
      title: "Failure modes",
      body: [
        "The first question after a failed call is whether trying again could help. The response usually says so.",
      ],
      table: {
        columns: ["Response", "Usually means", "What to do"],
        rows: [
          ["Timeout, 502, 503", "Temporary problem", "Retry with backoff"],
          ["429", "Too many requests", "Wait for `Retry-After`, then retry"],
          ["403", "Throttled, or not allowed", "Find out which. Only retry the first"],
          ["401", "Session expired", "Get a new session key, retry once"],
          ["400, 422", "The request is wrong", "Stop, and record the reason"],
        ],
      },
    },
    {
      title: "Jitter",
      body: [
        "If a hundred deliveries fail together and each waits exactly two seconds, they come back as a hundred calls in the same instant. Adding a random amount to every wait spreads them out.",
      ],
    },
    {
      title: "Dead letters",
      body: [
        "A message that can’t succeed should stop retrying and go somewhere visible, with its last error attached. ActiveMQ can move it to a dead-letter queue after a set number of redeliveries. The queue only helps if someone is watching it.",
      ],
    },
  ],
  outcome: [
    "Failed webhook deliveries retry on their own, with growing waits.",
    "Failed entities are recovered automatically across the third-party connectors.",
    "The SAP-to-CheckStep connector authenticates with mTLS and a session key.",
    "Rate limiting on external APIs is handled for both 403 and 429 responses.",
  ],
  improvements: [
    "A circuit breaker for each external API, so a long outage pauses calls instead of using up every message’s retries.",
    "A dashboard for each connector with its retry rate and dead-letter count.",
    "Automatic rotation of client certificates before they expire.",
  ],
};
