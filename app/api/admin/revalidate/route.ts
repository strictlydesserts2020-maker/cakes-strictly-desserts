import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Called by the admin panel right after any save (products, categories,
 * flavours, hampers…). Clears the cached storefront pages so changes show
 * on the live site immediately instead of after the 5-minute refresh.
 */
export async function POST() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: adminRow } = await supabase.from("admin_users").select("id").eq("id", user.id).maybeSingle();
  if (!adminRow) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  revalidatePath("/", "layout"); // every storefront page: home, /cakes/*, sitemap
  return NextResponse.json({ ok: true, revalidated: true });
}
