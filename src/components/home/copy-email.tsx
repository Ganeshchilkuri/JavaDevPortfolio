"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="mt-8 flex items-center gap-2">
      <a href={`mailto:${email}`} className="text-link min-w-0 py-2 text-lg break-words">
        {email}
      </a>
      <Button
        variant="ghost"
        size="icon"
        aria-label={copied ? "Email address copied" : "Copy email address"}
        onClick={() =>
          navigator.clipboard.writeText(email).then(
            () => setCopied(true),
            () => setCopied(false),
          )
        }
      >
        {copied ? (
          <CheckIcon aria-hidden className="text-signal" />
        ) : (
          <CopyIcon aria-hidden className="size-4" />
        )}
      </Button>
      <span role="status" className="sr-only">
        {copied && "Email address copied"}
      </span>
    </div>
  );
}
