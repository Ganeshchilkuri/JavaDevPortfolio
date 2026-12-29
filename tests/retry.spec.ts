import { expect, test } from "@playwright/test";
import { backoffDelay, defaultPolicy, planDelivery } from "../src/lib/retry";

const waits = (options: Parameters<typeof planDelivery>[0]) =>
  planDelivery(options).attempts.map(({ wait }) => wait);

test("waits double until they reach the cap", () => {
  expect([0, 1, 2, 3, 4, 5, 6].map((retry) => backoffDelay(retry))).toEqual([
    1, 2, 4, 8, 16, 30, 30,
  ]);
});

test("delivers on the attempt after the last failure", () => {
  const delivery = planDelivery({ failures: 4, response: 503, jitter: false });
  expect(delivery.status).toBe("DELIVERED");
  expect(delivery.attempts.map(({ response }) => response)).toEqual([
    503, 503, 503, 503, 200,
  ]);
  expect(delivery.finishedAt).toBe(15);
});

test("honours Retry-After when it is longer than the backoff", () => {
  expect(waits({ failures: 4, response: 429, jitter: false })).toEqual([
    4, 4, 4, 8, null,
  ]);
});

test("does not retry a bad request", () => {
  const delivery = planDelivery({ failures: 3, response: 400, jitter: false });
  expect(delivery.status).toBe("DEAD_LETTER");
  expect(delivery.attempts).toHaveLength(1);
});

test("gives up after the last allowed attempt", () => {
  const delivery = planDelivery({
    failures: defaultPolicy.maxAttempts,
    response: 503,
    jitter: false,
  });
  expect(delivery.status).toBe("DEAD_LETTER");
  expect(delivery.attempts).toHaveLength(defaultPolicy.maxAttempts);
});

test("jitter only ever lengthens a wait, by at most half", () => {
  const shared = { failures: 2, response: 503, jitter: true } as const;
  expect(waits({ ...shared, random: () => 0 })).toEqual([1, 2, null]);
  expect(waits({ ...shared, random: () => 1 })).toEqual([1.5, 3, null]);
});
