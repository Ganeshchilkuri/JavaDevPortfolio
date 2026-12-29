import type { CaseStudy } from "./types";

export const gainsightMarketo: CaseStudy = {
  slug: "gainsight-marketo-connector",
  title: "Gainsight Community to Marketo Connector",
  summary:
    "A Spring Boot microservice that syncs user profiles from a community platform into Marketo and records what happened to every message.",
  kind: "client",
  context: "Client project at ITD Tech",
  stack: ["Java", "Spring Boot", "Microservices", "REST APIs", "MongoDB"],
  art: "connector",

  problem: [
    "People update their profiles in the community. Marketing runs its campaigns from Marketo. With nothing connecting the two, the records drift apart and campaigns run on old data.",
    "A one-time export doesn’t solve that. The sync has to keep running, get through API failures, and show what happened to each update.",
  ],
  requirements: [
    "Sync user profiles from the community platform to Marketo over REST APIs.",
    "Retry webhook deliveries that fail.",
    "Track every message end to end, so a missing update can be explained.",
    "Move large historical datasets as well as day-to-day changes.",
  ],
  solution: [
    "The connector is a Spring Boot microservice that sits between the two platforms. It takes a profile change from the community side, maps it to the fields Marketo expects, and sends it through Marketo’s REST API.",
    "Every message has a status record in MongoDB that changes as the message moves. “Did this profile make it?” becomes a lookup instead of a search through logs.",
    "Historical data has its own path. A bulk migration pipeline moved the large existing datasets between the platforms, separately from live updates.",
  ],
  technology: [
    {
      name: "Java and Spring Boot",
      reason:
        "The connector is a long-running service with HTTP clients, scheduled work and configuration. Spring Boot covers all three.",
    },
    {
      name: "MongoDB",
      reason:
        "Status records are small documents that vary by message type. Indexes keep lookups quick as the collection grows.",
    },
    {
      name: "REST APIs",
      reason:
        "Both platforms expose their data this way, so the contract on each side is HTTP and JSON.",
    },
    {
      name: "A separate microservice",
      reason:
        "It can be deployed and restarted without touching the other integrations.",
    },
  ],
  diagrams: [
    {
      type: "flow",
      description:
        "A profile change goes from the community platform to the connector, a Spring Boot service, which upserts it into Marketo over REST. The connector writes the status of each message to MongoDB. If Marketo rejects a call, the connector retries it with backoff. Historical data takes a separate route from the community platform through a bulk pipeline to Marketo.",
      caption:
        "Simplified. Solid lines are the normal path, and the dashed line is a retry.",
      nodes: [
        {
          id: "community",
          label: "Community",
          detail: "user profiles",
          kind: "external",
          wide: [0, 0],
          tall: [0, 0],
        },
        {
          id: "connector",
          label: "Connector",
          detail: "Spring Boot",
          kind: "service",
          wide: [1, 0],
          tall: [0, 1],
        },
        {
          id: "marketo",
          label: "Marketo",
          detail: "REST API",
          kind: "external",
          wide: [2, 0],
          tall: [0, 3],
        },
        {
          id: "status",
          label: "Message status",
          detail: "MongoDB",
          kind: "store",
          wide: [1, 1],
          tall: [1, 1],
        },
        {
          id: "bulk",
          label: "Bulk pipeline",
          detail: "historical data",
          kind: "service",
          wide: [1, 2],
          tall: [1, 2],
        },
      ],
      edges: [
        {
          from: "community",
          to: "connector",
          kind: "main",
          label: "profile change",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "connector",
          to: "marketo",
          kind: "main",
          label: "upsert",
          wide: ["right", "left"],
          tall: ["bottom", "top"],
        },
        {
          from: "marketo",
          to: "connector",
          kind: "retry",
          label: "failed: retry with backoff",
          wide: ["top", "top"],
          tall: ["left", "left"],
        },
        {
          from: "connector",
          to: "status",
          kind: "side",
          wide: ["bottom", "top"],
          tall: ["right", "left"],
        },
        {
          from: "community",
          to: "bulk",
          kind: "side",
          label: "history",
          wide: ["bottom", "left"],
          tall: ["right", "right"],
        },
        {
          from: "bulk",
          to: "marketo",
          kind: "side",
          label: "batches",
          wide: ["right", "bottom"],
          tall: ["bottom", "right"],
        },
      ],
    },
  ],
  challenges: [
    {
      title: "Webhook deliveries fail",
      response:
        "Failed deliveries are retried with exponential backoff. A short outage clears on its own, and an API that’s already struggling doesn’t get hit harder.",
    },
    {
      title: "Nobody can see where a message went",
      response:
        "Status tracking in MongoDB covers the full path of a message. I also added database indexes for the queries the connector’s API relies on.",
    },
    {
      title: "History is much larger than daily traffic",
      response:
        "A dedicated bulk pipeline moves historical datasets, so the live sync doesn’t have to be designed around a one-time load.",
    },
  ],
  designNotes: [
    {
      title: "Idempotency",
      body: [
        "A retry can send the same update twice. The first call may have worked and only the response got lost. Marketo’s lead endpoint supports `createOrUpdate` with a lookup field, so a repeat updates the same person instead of adding a second one.",
        "Adobe’s documentation adds a catch: two upserts for the same key, sent at nearly the same moment, can still create duplicates. Updates for one person need to go in order.",
      ],
    },
    {
      title: "A 200 can still be a failure",
      body: [
        "Marketo returns HTTP 200 even when it rejects a request or skips a record. The real answer is in the body: a `success` flag for the request and a `status` for each record. A client that only checks the HTTP code will mark lost updates as delivered.",
      ],
    },
    {
      title: "Working within API limits",
      body: [
        "Marketo accepts up to 300 records in a sync call and 100 calls in 20 seconds. For a large load, full batches matter more than fast loops.",
      ],
    },
    {
      title: "What a status record holds",
      body: [
        "One document per message is enough to drive retries and answer support questions. An index on `status` and `nextRetryAt` finds the work that’s due. An index on `entityId` finds everything that happened to one person.",
      ],
      code: {
        caption:
          "An example shape. Field names are illustrative, not the production schema.",
        source: `{
  "messageId": "msg-10482",
  "entityId": "user-731",
  "target": "marketo",
  "status": "RETRYING",
  "attempts": 3,
  "nextRetryAt": "2026-01-14T09:32:08Z",
  "lastError": {
    "code": "606",
    "message": "Max rate limit exceeded"
  }
}`,
      },
    },
  ],
  outcome: [
    "User profiles sync from the community platform to Marketo over REST APIs.",
    "Failed deliveries are retried automatically, and the status of each message can be looked up.",
    "Large historical datasets were moved with the bulk migration pipeline.",
  ],
  improvements: [
    "Contract tests against recorded Marketo responses, so an API change shows up in CI before it reaches production.",
    "An alert on the age of the oldest undelivered message, which catches a stuck sync earlier than an error count does.",
    "A replay command to resend one person’s updates after a mapping fix.",
  ],
};
