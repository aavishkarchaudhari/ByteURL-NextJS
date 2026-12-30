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
          backgroundColor: "#F5EFE6",
          color: "#242424",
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
              color: "#5A5E33",
              letterSpacing: "-0.05em",
            }}
          >
            {siteConfig.brand.name.toLowerCase()}
          </div>
          <div
            style={{
              padding: "6px 14px",
              borderRadius: "9999px",
              backgroundColor: "rgba(209, 118, 44, 0.12)",
              color: "#9A4F18",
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
              color: "#242424",
            }}
          >
            {siteConfig.brand.tagline}
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#5E5E5E",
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
            borderTop: "1px solid #E3DAD1",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#5E5E5E",
          }}
        >
          <span>{getShortDisplayHost()}</span>
          <span>Privacy-first Short Links</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

