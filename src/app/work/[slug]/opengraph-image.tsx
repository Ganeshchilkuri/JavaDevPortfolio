import { notFound } from "next/navigation";
import { caseStudies, getCaseStudy } from "@/content/case-studies";
import { shareImage, shareImageSize } from "@/lib/share-image";

export const alt = "Case study by Ganesh Chilkuri";
export const size = shareImageSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();
  return shareImage({ title: study.title, subtitle: study.summary });
}
