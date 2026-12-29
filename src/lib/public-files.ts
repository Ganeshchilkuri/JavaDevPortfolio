import { existsSync, statSync } from "node:fs";
import { join } from "node:path";

const publicDir = join(process.cwd(), "public");

export type Resume = { href: string; size: string };

export function getResume(): Resume | null {
  const file = join(publicDir, "resume.pdf");
  if (!existsSync(file)) return null;
  return {
    href: "/resume.pdf",
    size: `${Math.max(1, Math.round(statSync(file).size / 1024))} KB`,
  };
}

export function getPhoto() {
  const name = ["photo.webp", "photo.jpg", "photo.png"].find((candidate) =>
    existsSync(join(publicDir, candidate)),
  );
  return name ? `/${name}` : null;
}
