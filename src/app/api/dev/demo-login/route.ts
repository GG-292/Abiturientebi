import { NextResponse } from "next/server";
import { isMockMode, mockStore } from "@/lib/mock/store";
import { setSessionCookie } from "@/lib/auth/session";
import { jsonError } from "@/lib/api";

/** Demo mode only: sign in as a fixture user without a password. */
export async function POST(req: Request) {
  if (!isMockMode()) return jsonError(404, "not_found");
  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  const u = mockStore().users.find((x) => x.id === body?.id);
  if (!u) return jsonError(404, "not_found");
  await setSessionCookie({ sub: u.id, role: u.role, status: u.status, name: u.name });
  return NextResponse.json({ ok: true });
}
