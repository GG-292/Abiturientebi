import assert from "node:assert/strict";
import test from "node:test";
import { authRateLimited } from "./rate-limit.ts";

const MIN = 60_000;
const from = (ip) => new Request("http://n", { headers: { "x-forwarded-for": ip } });
const hit = (ip, now, times = 1) => Array.from({ length: times }, () => authRateLimited(from(ip), now)).at(-1);

test("6th request in a minute blocks that IP for 15 minutes", () => {
  assert.equal(hit("1.1.1.1", MIN, 5), false);
  assert.equal(hit("1.1.1.1", MIN + 1), true);
  assert.equal(hit("2.2.2.2", MIN + 1), false);
  assert.equal(hit("9.9.9.9, 1.1.1.1", MIN + 1), true, "forged first entry must not help");
  assert.equal(hit("1.1.1.1", 16 * MIN), true, "still blocked");
  assert.equal(hit("1.1.1.1", 16 * MIN + 1, 5), false, "fresh budget after the block");
});

test("the minute slides", () => {
  assert.equal(hit("3.3.3.3", MIN, 5), false);
  assert.equal(hit("3.3.3.3", 2 * MIN, 5), false);
  assert.equal(hit("3.3.3.3", 2 * MIN + 30_000), true);
});
