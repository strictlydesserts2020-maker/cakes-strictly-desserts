import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdmin } from "@/lib/auth";
import { cleanText, validEmailOrPhone } from "@/lib/utils";
import { clientIp, isRateLimited } from "@/lib/ratelimit";

const MAX_PAYLOAD_CHARS = 30000; // order details JSON from the storefront is usually 1-5 KB
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(req: Request) {
  if (isRateLimited("enq:" + clientIp(req), 15, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  // Honeypot: real visitors never fill a field named "website".
  if (body?.website) return NextResponse.json({ ok: true }, { status: 201 });

  const name = cleanText(body?.name, 60),
    contact = cleanText(body?.contact, 80),
    message = cleanText(body?.message, 4000),
    category = cleanText(body?.category, 60),
    source = body?.source === "customise" ? "customise" : "contact";

  let payload: Record<string, unknown> = {};
  if (body?.payload && typeof body.payload === "object" && !Array.isArray(body.payload)) {
    const s = JSON.stringify(body.payload);
    if (s.length > MAX_PAYLOAD_CHARS) return NextResponse.json({ error: "Request too large." }, { status: 413 });
    payload = body.payload;
  }

  if (!name || !message) return NextResponse.json({ error: "Name and message are required." }, { status: 400 });
  if (contact && !validEmailOrPhone(contact)) return NextResponse.json({ error: "Invalid contact." }, { status: 400 });

  const supabase = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : createClient();
  const { error } = await supabase.from("enquiries").insert({ name, contact, message, category, source, payload });
  if (error) {
    console.error("enquiry insert failed:", error.message);
    return NextResponse.json({ error: "Could not save your enquiry. Please try WhatsApp." }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function GET() {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const supabase = createClient();
  const { data, error } = await supabase.from("enquiries").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function PATCH(req: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const { id, order_status, final_payment, delivery_date, is_handled } = body ?? {};
  if (!id || typeof id !== "string" || !UUID.test(id)) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const update: Record<string, unknown> = {};
  if (order_status !== undefined) {
    if (!["pending", "accepted", "rejected"].includes(order_status)) return NextResponse.json({ error: "Invalid order_status" }, { status: 400 });
    update.order_status = order_status;
  }
  if (final_payment !== undefined) {
    if (final_payment === "" || final_payment === null) update.final_payment = null;
    else {
      const n = Number(final_payment);
      if (!Number.isFinite(n) || n < 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
      update.final_payment = n;
    }
  }
  if (delivery_date !== undefined) {
    if (delivery_date === "" || delivery_date === null) update.delivery_date = null;
    else if (typeof delivery_date === "string" && ISO_DATE.test(delivery_date)) update.delivery_date = delivery_date;
    else return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
  if (is_handled !== undefined) update.is_handled = Boolean(is_handled);
  if (!Object.keys(update).length) return NextResponse.json({ ok: true });
  const supabase = createAdminClient();
  const { error } = await supabase.from("enquiries").update(update).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
