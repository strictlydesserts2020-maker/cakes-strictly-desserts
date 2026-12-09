// ------------------------------------------------------------
//  SEO helpers shared by pages that emit metadata / JSON-LD.
// ------------------------------------------------------------

export const SITE = "https://www.strictlydesserts.in";

/** Turn a root-relative path ("/catalog/x.webp") into an absolute URL for schema.org / Open Graph. */
export function absUrl(u: string | null | undefined): string {
  const s = String(u ?? "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("//")) return "https:" + s;
  if (s.startsWith("/")) return SITE + s;
  return "";
}

/**
 * Safe JSON for <script type="application/ld+json">.
 * Escapes "<", ">" and "&" so product names/descriptions can never close the
 * script tag (prevents HTML/script injection through admin-entered text).
 */
export function jsonLdHtml(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
