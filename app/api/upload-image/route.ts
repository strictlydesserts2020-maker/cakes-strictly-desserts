import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { clientIp, isRateLimited } from "@/lib/ratelimit";

// Public endpoint used by the "Customise your cake" form to attach reference photos.
// Hardened: images only (checked by file signature, not just the declared type),
// size-capped, rate-limited, and stored under a server-chosen name/extension.

const MAX_BYTES = 6 * 1024 * 1024; // 6 MB per image

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/heic": "heic",
  "image/heif": "heif",
};

/** Detect the real image type from the first bytes of the file. */
function sniff(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (buf.subarray(0, 4).toString("ascii") === "GIF8") return "image/gif";
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (["heic", "heix", "hevc", "hevx", "heim", "heis"].includes(brand)) return "image/heic";
    if (["mif1", "msf1"].includes(brand)) return "image/heif";
  }
  return null;
}

export async function POST(req: Request) {
  if (isRateLimited("upload:" + clientIp(req), 12, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many uploads. Please try again in a few minutes." }, { status: 429 });
  }

  const len = Number(req.headers.get("content-length") || 0);
  if (len && len > MAX_BYTES * 1.4 + 2048) {
    return NextResponse.json({ error: "Image is too large (max 6 MB)." }, { status: 413 });
  }

  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  const dataUri = body?.dataUri;
  if (!dataUri || typeof dataUri !== "string") {
    return NextResponse.json({ error: "Missing image" }, { status: 400 });
  }

  // dataUri = "data:<mime>;base64,<data>"
  const match = dataUri.match(/^data:([a-z0-9.+\/-]+);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) return NextResponse.json({ error: "Invalid image data" }, { status: 400 });

  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > MAX_BYTES) {
    return NextResponse.json({ error: "Image is too large (max 6 MB)." }, { status: 413 });
  }

  const realType = sniff(buffer);
  if (!realType || !TYPES[realType]) {
    return NextResponse.json({ error: "Only JPG, PNG, WEBP, GIF or HEIC images are allowed." }, { status: 415 });
  }

  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${TYPES[realType]}`;

  const supabase = createAdminClient();
  const { data, error } = await supabase.storage
    .from("ref-images")
    .upload(safeName, buffer, { contentType: realType, upsert: false, cacheControl: "31536000" });

  if (error) {
    console.error("upload-image failed:", error.message);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }

  const { data: { publicUrl } } = supabase.storage.from("ref-images").getPublicUrl(data.path);
  return NextResponse.json({ url: publicUrl });
}
