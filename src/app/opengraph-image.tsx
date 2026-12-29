import { shareImage, shareImageSize } from "@/lib/share-image";
import { site } from "@/site.config";

export const alt = `${site.name}, ${site.title}`;
export const size = shareImageSize;
export const contentType = "image/png";

export default function Image() {
  return shareImage({
    title: site.title,
    subtitle: "Spring Boot services, REST APIs and enterprise integrations.",
  });
}
