export type RetryPolicy = {
  baseSeconds: number;
  factor: number;
  capSeconds: number;
  maxAttempts: number;
};

export type FailureResponse = 400 | 429 | 503;

export type Attempt = {
  number: number;
  at: number;
  response: FailureResponse | 200;
  wait: number | null;
};

export type Delivery = {
  attempts: Attempt[];
  status: "DELIVERED" | "DEAD_LETTER";
  finishedAt: number;
};

export const defaultPolicy: RetryPolicy = {
  baseSeconds: 1,
  factor: 2,
  capSeconds: 30,
  maxAttempts: 6,
};

export const RETRY_AFTER_SECONDS = 4;

const JITTER_RATIO = 0.5;

export function backoffDelay(
  retry: number,
  { baseSeconds, factor, capSeconds }: RetryPolicy = defaultPolicy,
) {
  return Math.min(capSeconds, baseSeconds * factor ** retry);
}

export function planDelivery({
  failures,
  response,
  jitter,
  policy = defaultPolicy,
  random = Math.random,
}: {
  failures: number;
  response: FailureResponse;
  jitter: boolean;
  policy?: RetryPolicy;
  random?: () => number;
}): Delivery {
  const attempts: Attempt[] = [];
  let at = 0;

  for (let number = 1; number <= policy.maxAttempts; number++) {
    if (number > failures) {
      attempts.push({ number, at, response: 200, wait: null });
      return { attempts, status: "DELIVERED", finishedAt: at };
    }

    const canRetry = response !== 400 && number < policy.maxAttempts;
    if (!canRetry) {
      attempts.push({ number, at, response, wait: null });
      break;
    }

    const delay = Math.max(
      backoffDelay(number - 1, policy),
      response === 429 ? RETRY_AFTER_SECONDS : 0,
    );
    const wait = delay * (jitter ? 1 + random() * JITTER_RATIO : 1);
    attempts.push({ number, at, response, wait });
    at += wait;
  }

  return { attempts, status: "DEAD_LETTER", finishedAt: at };
}
