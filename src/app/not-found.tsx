import type { Metadata } from "next";
import Link from "next/link";
import { FoxSprite } from "@/components/layout/fox-sprite";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="page flex min-h-[80svh] flex-col items-start justify-center pt-28 pb-16">
      <FoxSprite className="h-24 w-auto sm:h-28" />
      <h1 className="mt-10 text-title">Return to sender.</h1>
      <p className="mt-5 max-w-[34em] text-lead text-foreground/80">
        There’s no page at this address. It’s a 404, so retrying won’t help.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Link href="/" className={buttonVariants()}>
          Go to the homepage
        </Link>
        <Link href="/#work" className={buttonVariants({ variant: "outline" })}>
          See the case studies
        </Link>
      </div>
    </div>
  );
}
