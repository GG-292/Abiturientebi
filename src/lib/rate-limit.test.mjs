import assert from "node:assert/strict";
import test from "node:test";
import { authRateLimited } from "./rate-limit.ts";

const MIN = 60_000;
async function hit(ip, times = 1) {
  const req = new Request("http://n", { headers: { "x-forwarded-for": ip } });
  let limited;
  for (let i = 0; i < times; i++) limited = await authRateLimited(req);
  return limited;
}

test("6th request in a minute blocks that IP for 15 minutes", async (t) => {
  t.mock.timers.enable({ apis: ["Date", "setTimeout"] });
  assert.equal(await hit("1.1.1.1", 5), false);
  assert.equal(await hit("1.1.1.1"), true);
  assert.equal(await hit("2.2.2.2"), false);
  assert.equal(await hit("9.9.9.9, 1.1.1.1"), true, "forged first entry must not help");
  t.mock.timers.tick(15 * MIN - 1);
  assert.equal(await hit("1.1.1.1"), true, "still blocked");
  t.mock.timers.tick(2);
  assert.equal(await hit("1.1.1.1", 5), false, "fresh budget after the block");
});

test("5 requests every minute are never blocked", async (t) => {
  t.mock.timers.enable({ apis: ["Date", "setTimeout"] });
  assert.equal(await hit("3.3.3.3", 5), false);
  t.mock.timers.tick(MIN + 1);
  assert.equal(await hit("3.3.3.3", 5), false);
});

test("uploads: 6th in a minute waits; other users are not affected; IP cap covers many accounts", async (t) => {
  t.mock.timers.enable({ apis: ["Date", "setTimeout"] });
  const { uploadRateLimited } = await import("./rate-limit.ts");
  const req = (ip) => new Request("http://n", { headers: { "x-forwarded-for": ip } });
  for (let i = 0; i < 5; i++) assert.equal(await uploadRateLimited("user-a", req("3.3.3.3")), 0);
  const wait = await uploadRateLimited("user-a", req("3.3.3.3"));
  assert.ok(wait > 0 && wait <= 600, `blocked for up to 10 minutes, got ${wait}s`);
  assert.equal(await uploadRateLimited("user-b", req("4.4.4.4")), 0);
  // 60 an hour per IP, spread over fresh accounts so no per-user limit trips first.
  let blocked = 0;
  for (let i = 0; i < 60; i++) blocked = await uploadRateLimited(`many-${i}`, req("5.5.5.5"));
  assert.equal(blocked, 0);
  assert.ok((await uploadRateLimited("many-new", req("5.5.5.5"))) > 0);
});
