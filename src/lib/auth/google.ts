import "server-only";
import { createRemoteJWKSet, jwtVerify } from "jose";

export const GOOGLE_COOKIE = "google_oauth";
export const GOOGLE_COOKIE_PATH = "/api/auth/google";

const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

function credentials() {
  const id = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!id || !secret) throw new Error("GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set");
  return { id, secret };
}

/** Must match an authorized redirect URI in Google Cloud Console exactly. */
const redirectUri = (reqUrl: string) => new URL("/api/auth/google/callback", reqUrl).href;

export function googleAuthUrl(reqUrl: string, state: string, nonce: string) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: credentials().id,
    redirect_uri: redirectUri(reqUrl),
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
    state,
    nonce,
  }).toString();
  return url;
}

/** Trade the one-time code for a verified Google identity. Throws if anything does not check out. */
export async function fetchGoogleUser(reqUrl: string, code: string, nonce: string) {
  const { id, secret } = credentials();
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code,
      client_id: id,
      client_secret: secret,
      redirect_uri: redirectUri(reqUrl),
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) throw new Error(`Google token exchange failed: ${res.status} ${await res.text()}`);

  const { id_token } = await res.json();
  const { payload } = await jwtVerify(id_token, JWKS, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: id,
    algorithms: ["RS256"],
  });
  if (payload.nonce !== nonce) throw new Error("Google nonce mismatch");
  if (!payload.sub || typeof payload.email !== "string" || payload.email_verified !== true) {
    throw new Error("Google account has no verified email");
  }
  const email = payload.email.toLowerCase();
  return { googleId: payload.sub, email, name: String(payload.name || email.split("@")[0]).slice(0, 80) };
}
