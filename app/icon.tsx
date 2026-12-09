import { ImageResponse } from "next/og";
import { LOGO_DATA_URI } from "@/lib/brand";

// Favicon (browser tab + Google search results) generated from the brand logo.
export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FFFFFF", borderRadius: 36 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO_DATA_URI} width={164} height={164} alt="" style={{ objectFit: "contain" }} />
      </div>
    ),
    { ...size }
  );
}
