import assert from "node:assert/strict";
import test from "node:test";
import { safeNext } from "./safe-next.ts";

test("safeNext keeps same-site paths and rejects everything else", () => {
  assert.equal(safeNext("/classes/1?a=b"), "/classes/1?a=b");
  for (const bad of [null, undefined, "", "https://evil.com", "//evil.com", "/\\evil.com", "/\t/evil.com", "javascript:alert(1)"]) {
    assert.equal(safeNext(bad), "/dashboard", String(bad));
  }
});
