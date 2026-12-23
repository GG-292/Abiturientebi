import { RateLimiterMemory } from "rate-limiter-flexible";

// On globalThis so every route bundle (and dev reload) shares one store.
const globalForLimit = globalThis as unknown as { _authLimiter?: RateLimiterMemory };
const limiter = (globalForLimit._authLimiter ??= new RateLimiterMemory({
  points: 5,
  duration: 60,
  blockDuration: 15 * 60,
}));

/**
 * Sign-in and sign-up share one budget per IP: 5 requests a minute, then a 15 minute block.
 * shortcut: memory is per server instance, so parallel requests on Vercel get past it; use RateLimiterMongo for a strict limit.
 */
export async function authRateLimited(req: Request) {
  // Last entry: the one our own proxy added. Earlier ones can be forged by the client.
  const ip = req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  return limiter.consume(ip).then(
    () => false,
    (rejected) => {
      if (rejected instanceof Error) throw rejected;
      return true;
    },
  );
}
