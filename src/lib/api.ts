import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export const jsonError = (status: number, error: string, extra?: Record<string, unknown>) =>
  NextResponse.json({ error, ...extra }, { status });

export const zodError = (err: ZodError) =>
  jsonError(400, "validation_error", { issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
