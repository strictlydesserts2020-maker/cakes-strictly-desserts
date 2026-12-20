"use client";

import { createBrowserClient } from "@supabase/ssr";

// After the admin saves anything, ask the server to refresh the cached
// storefront pages so the change is live immediately (debounced).
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleLiveRefresh() {
  if (typeof window === "undefined" || !window.location.pathname.startsWith("/admin")) return;
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    fetch("/api/admin/revalidate", { method: "POST" }).catch(() => {});
  }, 800);
}

const trackingFetch: typeof fetch = async (input, init) => {
  const res = await fetch(input, init);
  try {
    const method = (init?.method || (input instanceof Request ? input.method : "GET")).toUpperCase();
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (res.ok && method !== "GET" && method !== "HEAD" && /\/(rest|storage)\/v1\//.test(url)) {
      scheduleLiveRefresh();
    }
  } catch {}
  return res;
};

/**
 * Browser Supabase client (uses the public anon key).
 * Safe for client components — protected by Row Level Security.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { fetch: trackingFetch } }
  );
}
