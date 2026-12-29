"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

const subscribe = () => () => {};

const useInlinePdf = () =>
  useSyncExternalStore(
    subscribe,
    () => navigator.pdfViewerEnabled,
    () => false,
  );

export function ResumePreview({ href }: { href: string }) {
  const [open, setOpen] = useState(false);
  const canPreview = useInlinePdf();
  const panel = useId();

  if (!canPreview) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={buttonVariants({
          variant: "outline",
          size: "sm",
          className: "mt-4",
        })}
      >
        Open in a new tab
      </a>
    );
  }

  return (
    <div className="mt-4">
      <Button
        variant="outline"
        size="sm"
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? "Close preview" : "Preview here"}
      </Button>
      <div id={panel} hidden={!open}>
        {open && (
          <iframe
            src={`${href}#view=FitH`}
            title="Resume preview"
            className="mt-6 h-[75vh] min-h-96 w-full rounded-xl border bg-white"
          />
        )}
      </div>
    </div>
  );
}
