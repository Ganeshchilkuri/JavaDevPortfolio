"use client";

import { SendIcon } from "lucide-react";
import { type CSSProperties, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  type Attempt,
  type Delivery,
  defaultPolicy,
  type FailureResponse,
  planDelivery,
  RETRY_AFTER_SECONDS,
} from "@/lib/retry";
import { cn } from "@/lib/utils";

const responses: { value: FailureResponse; label: string; hint: string }[] = [
  { value: 503, label: "503", hint: "Service unavailable" },
  {
    value: 429,
    label: "429",
    hint: `Rate limited, Retry-After: ${RETRY_AFTER_SECONDS}`,
  },
  { value: 400, label: "400", hint: "Bad request" },
];

const TRACK = { width: 720, start: 16, end: 704, baseline: 172 };
const PLAYBACK = { shortest: 1.2, longest: 6, perSecond: 0.24 };

const seconds = (value: number) => `${value.toFixed(1)} s`;

function nextStep({ response, wait }: Attempt) {
  if (response === 200) return "Delivered";
  if (wait === null) return "Moved to dead letters";
  return `Retry in ${seconds(wait)}`;
}

function Timeline({ delivery, delayAt }: { delivery: Delivery; delayAt: (at: number) => number }) {
  const { attempts, finishedAt } = delivery;
  const { width, start, end, baseline } = TRACK;
  const x = (at: number) =>
    finishedAt === 0 ? start : start + (at / finishedAt) * (end - start);

  return (
    <svg
      viewBox={`0 0 ${width} 200`}
      fill="none"
      strokeLinecap="round"
      aria-hidden
      className="w-full"
    >
      <path d={`M${start} ${baseline}H${end}`} className="stroke-line" />
      {attempts.slice(1).map(({ number, at }, index) => {
        const from = x(attempts[index].at);
        const to = x(at);
        const radius = (to - from) / 2;
        const begins = delayAt(attempts[index].at);
        return (
          <path
            key={number}
            d={`M${from} ${baseline}A${radius} ${Math.min(radius, 150)} 0 0 1 ${to} ${baseline}`}
            pathLength="1"
            strokeWidth="2"
            strokeDasharray="1"
            className="stroke-signal/70 motion-safe:animate-[draw_linear_both]"
            style={
              {
                animationDelay: `${begins}s`,
                animationDuration: `${delayAt(at) - begins}s`,
              } as CSSProperties
            }
          />
        );
      })}
      {attempts.map(({ number, at, response }) => (
        <circle
          key={number}
          cx={x(at)}
          cy={baseline}
          r={response === 200 ? 9 : 6}
          strokeWidth="2"
          className={cn(
            "motion-safe:animate-[appear_200ms_both]",
            response === 200
              ? "fill-signal stroke-signal"
              : "fill-card stroke-muted-foreground",
          )}
          style={{ animationDelay: `${delayAt(at)}s` }}
        />
      ))}
    </svg>
  );
}

export function RetryLab() {
  const id = useId();
  const [failures, setFailures] = useState(4);
  const [response, setResponse] = useState<FailureResponse>(503);
  const [jitter, setJitter] = useState(false);
  const [run, setRun] = useState<{ id: number; delivery: Delivery }>(() => ({
    id: 0,
    delivery: planDelivery({ failures: 4, response: 503, jitter: false }),
  }));

  const { delivery } = run;
  const { attempts, finishedAt, status } = delivery;
  const playback = Math.min(
    PLAYBACK.longest,
    Math.max(PLAYBACK.shortest, finishedAt * PLAYBACK.perSecond),
  );
  const delayAt = (at: number) =>
    run.id === 0 || finishedAt === 0 ? 0 : (at / finishedAt) * playback;

  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <form
        className="grid gap-6 border-b p-6 md:grid-cols-[auto_1fr] md:gap-x-12 md:p-8"
        onSubmit={(event) => {
          event.preventDefault();
          setRun(({ id: previous }) => ({
            id: previous + 1,
            delivery: planDelivery({ failures, response, jitter }),
          }));
        }}
      >
        <fieldset>
          <legend className="text-sm text-muted-foreground">
            The API answers
          </legend>
          <div className="mt-3 flex gap-2">
            {responses.map(({ value, label, hint }) => (
              <label
                key={value}
                className="cursor-pointer rounded-lg border border-line px-4 py-2.5 font-mono text-[0.9375rem] transition-colors hover:border-foreground/60 has-checked:border-signal has-checked:bg-signal/10 has-checked:text-signal has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring"
              >
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={value}
                  checked={response === value}
                  onChange={() => setResponse(value)}
                  className="sr-only"
                />
                {label}
                <span className="sr-only">, {hint}</span>
              </label>
            ))}
          </div>
          <p aria-hidden className="mt-2.5 text-sm text-muted-foreground">
            {responses.find(({ value }) => value === response)?.hint}
          </p>
        </fieldset>

        <div>
          <label htmlFor={`${id}-failures`} className="text-sm text-muted-foreground">
            Failures before it recovers
          </label>
          <div className="mt-3 flex items-center gap-4">
            <input
              id={`${id}-failures`}
              type="range"
              min={0}
              max={defaultPolicy.maxAttempts}
              value={failures}
              onChange={({ target }) => setFailures(Number(target.value))}
              className="h-11 w-full max-w-72 cursor-pointer accent-signal"
            />
            <output htmlFor={`${id}-failures`} className="w-6 font-mono text-lg">
              {failures}
            </output>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 md:col-span-2">
          <Button type="submit">
            <SendIcon aria-hidden />
            Send the message
          </Button>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={jitter}
              onChange={({ target }) => setJitter(target.checked)}
              className="size-5 cursor-pointer accent-signal"
            />
            Add jitter to each wait
          </label>
        </div>
      </form>

      <div key={run.id} className="p-6 md:p-8">
        <Timeline delivery={delivery} delayAt={delayAt} />
        <table className="mt-6 w-full text-left">
          <caption className="sr-only">Delivery attempts</caption>
          <thead>
            <tr className="border-b text-sm text-muted-foreground">
              <th scope="col" className="w-[28%] pb-2.5 font-normal">Sent at</th>
              <th scope="col" className="w-[30%] pb-2.5 font-normal">Response</th>
              <th scope="col" className="pb-2.5 font-normal">Next step</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((attempt) => (
              <tr
                key={attempt.number}
                className="border-b last:border-b-0 motion-safe:animate-[appear_240ms_both]"
                style={{ animationDelay: `${delayAt(attempt.at)}s` }}
              >
                <td className="py-2.5 font-mono text-sm">{seconds(attempt.at)}</td>
                <td
                  className={cn(
                    "py-2.5 font-mono text-sm",
                    attempt.response === 200 && "text-signal",
                  )}
                >
                  {attempt.response}
                </td>
                <td className={cn("py-2.5", attempt.response === 200 && "text-signal")}>
                  {nextStep(attempt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p role="status" className="sr-only">
          {status === "DELIVERED"
            ? `Delivered on attempt ${attempts.length}, after ${seconds(finishedAt)}.`
            : `Not delivered. Moved to dead letters after ${attempts.length} attempts.`}
        </p>
      </div>
    </div>
  );
}
