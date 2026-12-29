export type Side = "top" | "right" | "bottom" | "left";

export type DiagramNode = {
  id: string;
  label: string;
  detail?: string;
  kind: "external" | "service" | "queue" | "store";
  wide: [column: number, row: number];
  tall: [column: number, row: number];
};

export type DiagramEdge = {
  from: string;
  to: string;
  kind?: "main" | "side" | "retry";
  label?: string;
  wide: [from: Side, to: Side];
  tall?: [from: Side, to: Side];
};

export type FlowDiagram = {
  type: "flow";
  title?: string;
  description: string;
  caption: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
};

export type SequenceDiagram = {
  type: "sequence";
  title?: string;
  description: string;
  caption: string;
  actors: [string, string];
  messages: { from: 0 | 1; label: string; emphasis?: boolean }[];
};

export type Diagram = FlowDiagram | SequenceDiagram;

export type DesignNote = {
  title: string;
  body: string[];
  code?: { caption: string; source: string };
  table?: { columns: string[]; rows: string[][] };
};

export type CaseStudy = {
  slug: string;
  title: string;
  summary: string;
  kind: "client" | "personal";
  context: string;
  status?: string;
  stack: string[];
  art?: "connector" | "backoff" | "migration" | "ranking";
  demo?: "retry";
  repoUrl?: string;

  problem: string[];
  requirements: string[];
  solution: string[];
  technology: { name: string; reason: string }[];
  diagrams: Diagram[];
  challenges: { title: string; response: string }[];
  designNotes?: DesignNote[];
  outcome: string[];
  improvements: string[];
};
