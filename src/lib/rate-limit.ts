import { RateLimiterMemory } from "rate-limiter-flexible";

// On globalThis so every route bundle (and dev reload) shares one store.
const globalForLimit = globalThis as unknown as { _authLimiter?: RateLimiterMemory; _uploadLimiters?: RateLimiterMemory[] };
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

// Uploads: a burst limit and an hourly limit per user, and an hourly limit per IP
// (one person with many accounts). Going over a limit blocks for 10 minutes.
const uploadLimiters = (globalForLimit._uploadLimiters ??= [
  new RateLimiterMemory({ keyPrefix: "up_user_min", points: 5, duration: 60, blockDuration: 10 * 60 }),
  new RateLimiterMemory({ keyPrefix: "up_user_hour", points: 30, duration: 60 * 60 }),
  new RateLimiterMemory({ keyPrefix: "up_ip_hour", points: 60, duration: 60 * 60 }),
]);
const [perUserBurst, perUserHour, perIpHour] = uploadLimiters;

/**
 * Image uploads: 5 a minute and 30 an hour per user, 60 an hour per IP.
 * Returns how many seconds to wait, or 0 if the upload may go ahead.
 * Same per-instance shortcut as above.
 */
export async function uploadRateLimited(userId: string, req: Request): Promise<number> {
  const ip = req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  const checks: [RateLimiterMemory, string][] = [[perUserBurst, userId], [perUserHour, userId], [perIpHour, ip]];
  let wait = 0;
  for (const [limiter, key] of checks) {
    await limiter.consume(key).catch((rejected) => {
      if (rejected instanceof Error) throw rejected;
      wait = Math.max(wait, Math.ceil(rejected.msBeforeNext / 1000));
    });
  }
  return wait;
}
