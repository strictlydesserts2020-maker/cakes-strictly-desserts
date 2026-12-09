import { ImageResponse } from "next/og";
import { LOGO_DATA_URI } from "@/lib/brand";

// Home-screen icon for iPhone/iPad.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FFFFFF" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO_DATA_URI} width={150} height={150} alt="" style={{ objectFit: "contain" }} />
      </div>
    ),
    { ...size }
  );
}
