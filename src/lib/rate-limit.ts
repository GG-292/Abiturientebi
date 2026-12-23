const MAX_REQUESTS = 5;
const WINDOW_MS = 60_000;
const BLOCK_MS = 15 * 60_000;

type Entry = { hits: number[]; blockedUntil: number };

// On globalThis so every route bundle (and dev reload) shares one store.
const globalForLimit = globalThis as unknown as { _authRateLimit?: Map<string, Entry> };
const store: Map<string, Entry> = (globalForLimit._authRateLimit ??= new Map());

/**
 * Sign-in and sign-up share one budget per IP: 5 requests a minute, then a 15 minute block.
 * shortcut: memory is per server instance and lost on restart, move to Redis when running several instances.
 */
export function authRateLimited(req: Request, now = Date.now()) {
  // Last entry: the one our own proxy added. Earlier ones can be forged by the client.
  const ip = req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";

  if (store.size > 10_000) {
    for (const [key, e] of store) {
      if (e.blockedUntil <= now && (e.hits.at(-1) ?? 0) <= now - WINDOW_MS) store.delete(key);
    }
  }

  const entry = store.get(ip) ?? { hits: [], blockedUntil: 0 };
  if (entry.blockedUntil > now) return true;

  entry.hits = entry.hits.filter((t) => t > now - WINDOW_MS);
  entry.hits.push(now);
  store.set(ip, entry);
  if (entry.hits.length <= MAX_REQUESTS) return false;

  entry.hits = [];
  entry.blockedUntil = now + BLOCK_MS;
  return true;
}
