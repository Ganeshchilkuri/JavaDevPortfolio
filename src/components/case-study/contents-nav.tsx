"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function ContentsNav({
  entries,
}: {
  entries: { id: string; title: string }[];
}) {
  const [active, setActive] = useState(entries[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (changes) => {
        const entered = changes.find(({ isIntersecting }) => isIntersecting);
        if (entered) setActive(entered.target.id);
      },
      { rootMargin: "-20% 0px -75% 0px" },
    );
    entries.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [entries]);

  return (
    <nav aria-label="On this page" className="sticky top-24">
      <ul className="border-l text-[0.9375rem]">
        {entries.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "true" : undefined}
              className={cn(
                "-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-muted-foreground transition-colors hover:text-foreground",
                active === id && "border-signal text-foreground",
              )}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
