import assert from "node:assert/strict";
import test from "node:test";
import { MAX_IMAGE_BYTES, checkImage, checkImageMeta, sniffImageType } from "./image-check.ts";

const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46]);
const WEBP = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
const file = (name, type, bytes) => [{ name, type, size: bytes.length }, bytes];
const join = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  parts.reduce((at, p) => (out.set(p, at), at + p.length), 0);
  return out;
};

test("real JPEG, PNG and WebP pass", () => {
  assert.equal(checkImage(...file("a.jpg", "image/jpeg", JPEG)), null);
  assert.equal(checkImage(...file("a.JPEG", "image/jpeg", JPEG)), null);
  assert.equal(checkImage(...file("a.png", "image/png", PNG)), null);
  assert.equal(checkImage(...file("a.webp", "image/webp", WEBP)), null);
  assert.equal(sniffImageType(WEBP), "webp");
});

test("scripts, SVG and other files are refused, whatever they are called", () => {
  const script = new TextEncoder().encode("<script>alert(1)</script>");
  assert.equal(checkImage(...file("x.png", "image/png", script)), "unsupported_type", "script renamed to .png");
  assert.equal(checkImage(...file("x.svg", "image/svg+xml", new TextEncoder().encode("<svg onload=alert(1)>"))), "unsupported_type");
  assert.equal(checkImage(...file("x.php", "image/png", PNG)), "unsupported_type", "wrong extension");
  assert.equal(checkImage(...file("x.png", "image/jpeg", PNG)), "unsupported_type", "type does not match bytes");
  assert.equal(checkImage(...file("x.gif", "image/gif", new TextEncoder().encode("GIF89a"))), "unsupported_type");
});

test("real image header with code appended (polyglot) is refused", () => {
  for (const payload of ["<?php system($_GET[c]); ?>", "<SCRIPT src=//x>", "<html><body onload=x>"]) {
    const bytes = join(JPEG, new TextEncoder().encode(payload));
    assert.equal(checkImage(...file("a.jpg", "image/jpeg", bytes)), "unsupported_type", payload);
  }
});

test("2 MB is the limit; empty files are refused", () => {
  const big = new Uint8Array(MAX_IMAGE_BYTES + 1);
  big.set(PNG);
  assert.equal(checkImageMeta({ name: "a.png", type: "image/png", size: big.length }), "file_too_large");
  assert.equal(checkImage(...file("a.png", "image/png", big)), "file_too_large");
  const max = new Uint8Array(MAX_IMAGE_BYTES);
  max.set(PNG);
  assert.equal(checkImage(...file("a.png", "image/png", max)), null);
  assert.equal(checkImage(...file("a.png", "image/png", new Uint8Array())), "no_file");
});
