"use client";

import Link from "next/link";
import type { RefObject } from "react";
import { LinkedInIcon } from "@/components/icons";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { navigation, site } from "@/site.config";

export default function MobileMenu({
  open,
  onOpenChange,
  trigger,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: RefObject<HTMLElement | null>;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="top"
        finalFocus={trigger}
        className="gap-0 pt-3 pb-8 md:hidden"
      >
        <SheetTitle className="page flex h-10 items-center text-base text-muted-foreground">
          Menu
        </SheetTitle>
        <nav aria-label="Mobile" className="page mt-4">
          <ul>
            {navigation.map(({ label, section }) => (
              <li key={section} className="border-t first:border-t-0">
                <Link
                  href={`/#${section}`}
                  onClick={() => onOpenChange(false)}
                  className="block py-3.5 font-heading text-2xl tracking-tight"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2.5 py-2 text-base text-muted-foreground"
          >
            <LinkedInIcon />
            LinkedIn
          </a>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
