"use client";

import { DownloadIcon, MenuIcon } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Monogram } from "@/components/icons";
import { Button, buttonVariants } from "@/components/ui/button";
import { navigation, site } from "@/site.config";

const loadMenu = () => import("./mobile-menu");
const MobileMenu = dynamic(loadMenu, { ssr: false });

function useActiveSection() {
  const pathname = usePathname();
  const [inView, setInView] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setInView((current) => {
            if (isIntersecting) return target.id;
            return current === target.id ? null : current;
          });
        }
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    navigation.forEach(({ section }) => {
      const element = document.getElementById(section);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [pathname]);

  if (pathname.startsWith("/work/")) return "work";
  return pathname === "/" ? inView : null;
}

export function SiteHeader({ resumeHref }: { resumeHref: string | null }) {
  const menuButton = useRef<HTMLButtonElement>(null);
  const [menuLoaded, setMenuLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeSection = useActiveSection();

  return (
    <header className="site-header sticky top-0 z-40 -mb-16 border-b">
      <div className="page flex h-16 items-center justify-between gap-6">
        <Link
          href="/#top"
          aria-label={`${site.name}, home`}
          className="-ml-1.5 rounded-lg"
        >
          <Monogram />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navigation.map(({ label, section }) => (
              <li key={section}>
                <Link
                  href={`/#${section}`}
                  aria-current={activeSection === section ? "true" : undefined}
                  className="relative block rounded-md px-3 py-2 text-[0.9375rem] text-muted-foreground transition-colors after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-signal after:transition-transform after:duration-300 hover:text-foreground aria-[current]:text-foreground aria-[current]:after:scale-x-100"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {resumeHref && (
            <a
              href={resumeHref}
              download={site.resumeFileName}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <DownloadIcon aria-hidden />
              Resume
            </a>
          )}

          <Button
            ref={menuButton}
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onPointerEnter={loadMenu}
            onFocus={loadMenu}
            onClick={() => {
              setMenuLoaded(true);
              setMenuOpen(true);
            }}
            className="-mr-2.5 md:hidden"
          >
            <MenuIcon aria-hidden />
          </Button>
          {menuLoaded && (
            <MobileMenu
              open={menuOpen}
              onOpenChange={setMenuOpen}
              trigger={menuButton}
            />
          )}
        </div>
      </div>
    </header>
  );
}
