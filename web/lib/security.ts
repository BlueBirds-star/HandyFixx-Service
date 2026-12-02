import "server-only";

import { createHmac } from "node:crypto";

type JsonReadResult = { ok: true; value: unknown } | { ok: false };
type RateLimitResult = "allowed" | "limited" | "unavailable";
const localRateLimitCounters = new Map<string, { windowStartedAt: number; hits: number }>();

function consumeLocalRateLimit(bucket: string, addressHash: string, limit: number, windowSeconds: number): RateLimitResult {
  const windowMs = windowSeconds * 1000;
  const windowStartedAt = Math.floor(Date.now() / windowMs) * windowMs;
  const key = `${bucket}:${addressHash}`;
  const previous = localRateLimitCounters.get(key);
  const hits = previous?.windowStartedAt === windowStartedAt ? previous.hits + 1 : 1;
  localRateLimitCounters.set(key, { windowStartedAt, hits });

  if (localRateLimitCounters.size > 5_000) {
    for (const [entryKey, entry] of localRateLimitCounters) {
      if (entry.windowStartedAt !== windowStartedAt) localRateLimitCounters.delete(entryKey);
    }
    if (localRateLimitCounters.size > 5_000) {
      let excess = localRateLimitCounters.size - 4_000;
      for (const entryKey of localRateLimitCounters.keys()) {
        localRateLimitCounters.delete(entryKey);
        excess -= 1;
        if (excess === 0) break;
      }
    }
  }
  return hits <= limit ? "allowed" : "limited";
}

export async function readJsonBody(request: Request, maxBytes = 16_384): Promise<JsonReadResult> {
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) return { ok: false };
  if (!request.body) return { ok: false };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { ok: false };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false };
  } finally {
    reader.releaseLock();
  }

  try {
    const body = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { ok: true, value: JSON.parse(new TextDecoder().decode(body)) as unknown };
  } catch {
    return { ok: false };
  }
}

function clientAddress(headers: Headers): string {
  // Vercel overwrites this header at its edge; other hosts can provide x-real-ip.
  const vercelAddress = headers.get("x-vercel-forwarded-for")?.split(",", 1)[0]?.trim();
  if (vercelAddress) return vercelAddress;
  const realAddress = headers.get("x-real-ip")?.trim();
  if (realAddress) return realAddress;
  const forwardedValues = headers.get("x-forwarded-for")?.split(",");
  const forwardedAddress = forwardedValues?.at(-1)?.trim();
  return forwardedAddress || "unknown";
}

export async function consumeRateLimit(
  headers: Headers,
  bucket: "login" | "recovery" | "password_reset" | "enquiry" | "tracking",
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    console.error("Rate limit unavailable: missing Supabase server configuration.", {
      hasSupabaseUrl: Boolean(url),
      hasServiceRoleKey: Boolean(serviceKey),
    });
    return "unavailable";
  }

  const addressHash = createHmac("sha256", serviceKey)
    .update(clientAddress(headers))
    .digest("hex");
  if (!url) {
    console.error("Rate limit unavailable: missing Supabase server configuration.", {
      hasSupabaseUrl: Boolean(url),
      hasServiceRoleKey: Boolean(serviceKey),
    });
    return consumeLocalRateLimit(bucket, addressHash, limit, windowSeconds);
  }
  try {
    const response = await fetch(`${url}/rest/v1/rpc/consume_api_rate_limit`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_bucket: bucket,
        p_key_hash: addressHash,
        p_limit: limit,
        p_window_seconds: windowSeconds,
      }),
      cache: "no-store",
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("Rate limit RPC failed.", { status: response.status, detail: detail.slice(0, 300) });
      return consumeLocalRateLimit(bucket, addressHash, limit, windowSeconds);
    }
    return (await response.json()) === true ? "allowed" : "limited";
  } catch (issue) {
    console.error("Rate limit RPC request failed.", issue instanceof Error ? issue.message : "Unknown error");
    return consumeLocalRateLimit(bucket, addressHash, limit, windowSeconds);
  }
}
