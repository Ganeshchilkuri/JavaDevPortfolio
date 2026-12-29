import Link from "next/link";
import { githubUrl, site } from "@/site.config";
import { PixelFox } from "./pixel-fox";

const links = [
  { label: "Email", href: `mailto:${site.email}` },
  { label: "LinkedIn", href: site.linkedin },
  ...(githubUrl ? [{ label: "GitHub", href: githubUrl }] : []),
];

export function SiteFooter() {
  return (
    <footer className="page pt-10">
      <div className="flex justify-end pr-2 sm:pr-6">
        <PixelFox />
      </div>
      <div className="flex flex-col gap-6 border-t py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          <Link href="/#top" className="font-medium text-foreground">
            {site.name}
          </Link>
          <span className="block pt-1">
            Built with Next.js, TypeScript, Tailwind CSS and React Three Fiber.
          </span>
        </p>
        <ul className="-mx-2 flex">
          {links.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                {...(href.startsWith("http") && {
                  target: "_blank",
                  rel: "noreferrer",
                })}
                className="block px-2 py-2.5 transition-colors hover:text-foreground"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
