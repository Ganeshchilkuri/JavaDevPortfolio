import type { ReactNode } from "react";

export function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="page py-16 md:py-24"
    >
      <div className="reveal max-w-2xl">
        <h2 id={`${id}-title`} className="text-section">
          {title}
        </h2>
        {intro && (
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            {intro}
          </p>
        )}
      </div>
      <div className="mt-10 md:mt-14">{children}</div>
    </section>
  );
}
