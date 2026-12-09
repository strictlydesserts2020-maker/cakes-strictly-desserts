// ------------------------------------------------------------
//  Tiny best-effort rate limiter for public API routes.
//  Works per serverless instance (memory), which is enough to stop
//  simple spam bursts against the enquiry / upload endpoints.
// ------------------------------------------------------------

const buckets = new Map<string, number[]>();

export function clientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for") || "";
  return (xf.split(",")[0] || req.headers.get("x-real-ip") || "unknown").trim();
}

/** Returns true when the caller is over `limit` requests in `windowMs`. */
export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    // keep memory bounded
    for (const [k, v] of buckets) if (!v.length || now - v[v.length - 1] > windowMs) buckets.delete(k);
  }
  return hits.length > limit;
}
