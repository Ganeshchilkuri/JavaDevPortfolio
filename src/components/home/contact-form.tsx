"use client";

import { MailIcon, SendIcon } from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  type ContactErrors,
  type ContactMessage,
  mailtoLink,
  sendMessage,
  validateMessage,
} from "@/lib/contact";
import { site } from "@/site.config";

type Status = "idle" | "sending" | "sent" | "failed" | "handed-off";

const empty: ContactMessage = { name: "", email: "", message: "" };

function Field({
  label,
  error,
  multiline = false,
  ...props
}: {
  label: string;
  error?: string;
  multiline?: boolean;
} & ComponentProps<"input"> &
  ComponentProps<"textarea">) {
  const id = useId();
  const Control = multiline ? Textarea : Input;
  return (
    <div>
      <Label htmlFor={id} className="mb-2.5 text-[0.9375rem]">
        {label}
      </Label>
      <Control
        id={id}
        required
        className="scroll-mt-12"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [repliesTo, setRepliesTo] = useState("");

  const connected = site.web3formsKey !== "";
  const sending = status === "sending";

  useLayoutEffect(() => () => setStatus("idle"), []);

  const field = (name: keyof ContactMessage) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: ({ target }: { target: { value: string } }) => {
      setValues((current) => ({ ...current, [name]: target.value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
    },
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;

    const message: ContactMessage = {
      name: values.name.trim(),
      email: values.email.trim(),
      message: values.message.trim(),
    };
    const problems = validateMessage(message);
    setErrors(problems);
    const [firstProblem] = Object.keys(problems);
    if (firstProblem) {
      setStatus("idle");
      form.current
        ?.querySelector<HTMLElement>(`[name="${firstProblem}"]`)
        ?.focus();
      return;
    }

    if (!connected) {
      window.location.href = mailtoLink(site.email, message);
      setStatus("handed-off");
      return;
    }

    setStatus("sending");
    try {
      await sendMessage(
        site.web3formsKey,
        message,
        trap.current?.checked ?? false,
      );
      setRepliesTo(message.email);
      setValues(empty);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Your name" autoComplete="name" {...field("name")} />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          {...field("email")}
        />
      </div>
      <Field label="Message" multiline {...field("message")} />
      <input
        ref={trap}
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        aria-hidden
        className="hidden"
      />

      <div className="flex flex-col items-start gap-4">
        <Button type="submit" disabled={sending}>
          {connected ? <SendIcon aria-hidden /> : <MailIcon aria-hidden />}
          {!connected && "Open in your email app"}
          {connected && (sending ? "Sending…" : "Send message")}
        </Button>

        <div role="status" className="max-w-prose leading-relaxed">
          {status === "sent" && (
            <p className="text-signal">
              Your message is on its way. I’ll reply to {repliesTo}.
            </p>
          )}
          {status === "handed-off" && (
            <p className="text-muted-foreground">
              Your email app should open with the message filled in. It isn’t
              sent until you send it there. If nothing opened, write to{" "}
              <a className="text-link text-foreground" href={`mailto:${site.email}`}>
                {site.email}
              </a>
              .
            </p>
          )}
          {status === "failed" && (
            <p className="text-destructive">
              The message didn’t go through. Try again, or{" "}
              <a className="text-link" href={mailtoLink(site.email, values)}>
                send it from your email app
              </a>
              . Your text is still here.
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
