import { dataMigration } from "./data-migration";
import { gainsightMarketo } from "./gainsight-marketo";
import { jobhunt } from "./jobhunt";
import { resilientWebhooks } from "./resilient-webhooks";
import type { CaseStudy } from "./types";

export const caseStudies: CaseStudy[] = [
  gainsightMarketo,
  resilientWebhooks,
  dataMigration,
  jobhunt,
];

export const getCaseStudy = (slug: string) =>
  caseStudies.find((study) => study.slug === slug);

export function getNextCaseStudy(slug: string) {
  const index = caseStudies.findIndex((study) => study.slug === slug);
  return caseStudies[(index + 1) % caseStudies.length];
}
