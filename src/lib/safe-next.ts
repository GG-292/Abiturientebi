/** Only allow same-site relative redirects. */
export function safeNext(v: string | null | undefined) {
  // URL parsing catches what a prefix check misses: "/\evil.com" and "/\t/evil.com" leave the site.
  return v?.startsWith("/") && URL.canParse(v, "http://n") && new URL(v, "http://n").origin === "http://n" ? v : "/dashboard";
}
