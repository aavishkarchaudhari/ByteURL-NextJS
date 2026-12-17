import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";
import { getShortDisplayHost } from "@/lib/links/shortUrl";

export const alt = `${siteConfig.brand.name} - ${siteConfig.brand.tagline}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          backgroundColor: "#FAF9F5",
          color: "#181816",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              fontSize: "36px",
              fontWeight: 700,
              color: "#4A5D23",
              letterSpacing: "-0.05em",
            }}
          >
            {siteConfig.brand.name.toLowerCase()}
          </div>
          <div
            style={{
              padding: "6px 14px",
              borderRadius: "9999px",
              backgroundColor: "rgba(196, 131, 38, 0.12)",
              color: "#9A6318",
              fontSize: "14px",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {siteConfig.brand.eyebrow}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 400,
              lineHeight: 1.1,
              letterSpacing: "-0.04em",
              color: "#181816",
            }}
          >
            {siteConfig.brand.tagline}
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#6B6A65",
              maxWidth: "850px",
            }}
          >
            {siteConfig.brand.description}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(24, 24, 22, 0.12)",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#6B6A65",
          }}
        >
          <span>{getShortDisplayHost()}</span>
          <span>Safe - Smart Links</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

