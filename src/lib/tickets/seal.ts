import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed "the server said this" tokens. The AI routes hand one to the browser with their answer and
 * createTicket only believes moderation / priority / duplicate results that come back with a valid one.
 * Signed, not encrypted: put nothing in a token that the same user hasn't already been sent.
 * The key is derived from the service role key, so no extra setting is needed.
 */

const TTL_MS = 6 * 60 * 60_000;

function mac(body: string): Buffer {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  const key = createHmac("sha256", secret).update("campusconnect.seal.v1").digest();
  return createHmac("sha256", key).update(body).digest();
}

/** `kind` stops a token made for one purpose being accepted for another. */
export function seal(kind: string, data: object): string {
  const body = Buffer.from(JSON.stringify({ kind, exp: Date.now() + TTL_MS, data })).toString("base64url");
  return `${body}.${mac(body).toString("base64url")}`;
}

/** The sealed data, or null if the token is missing, altered, expired or of another kind. */
export function unseal<T>(kind: string, token: string | null | undefined): T | null {
  const [body, sig] = (token ?? "").split(".");
  if (!body || !sig) return null;
  const expected = mac(body);
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return parsed.kind === kind && parsed.exp > Date.now() ? (parsed.data as T) : null;
  } catch {
    return null;
  }
}

export const textHash = (text: string | null | undefined) =>
  createHash("sha256").update((text ?? "").trim()).digest("base64url");
