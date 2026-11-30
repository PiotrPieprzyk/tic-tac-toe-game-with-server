import { ImageResponse } from "next/og";
import { BRAND, HEADLINE, LENSES, SITE_HOST } from "@/site/links";

// The link preview for LinkedIn, X and chat apps: the hero headline on the page's own dark frame.
// Rendered once at build time to out/opengraph-image.png. 1200×627 is LinkedIn's recommended size.
// The font is Geist, which next/og bundles (regular weight only).
export const alt = `${BRAND}, explained: ${HEADLINE}`;
export const size = { width: 1200, height: 627 };
export const contentType = "image/png";
export const dynamic = "force-static";

const C = {
  bg: "#0c0c0c",
  frame: "rgba(255,255,255,0.08)",
  edge: "#676764",
  ink: "#f4f4f2",
  ink2: "#a8a8a3",
  ink3: "#8c8c87",
  accent: "#7fd6a4",
  warn: "#f0b252",
};


function Plus({ x, y }: { x: number; y: number }) {
  return (
    <div style={{ position: "absolute", left: x - 5, top: y - 5, width: 11, height: 11, display: "flex" }}>
      <div style={{ position: "absolute", left: 5, top: 0, width: 1, height: 11, background: C.edge }} />
      <div style={{ position: "absolute", left: 0, top: 5, width: 11, height: 1, background: C.edge }} />
    </div>
  );
}

export default function Image() {
  const L = 48;
  const R = 1152;
  const lines = [72, 520];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: C.bg, color: C.ink }}>
        {[L, R].map((x) => (
          <div key={x} style={{ position: "absolute", left: x, top: 0, width: 1, height: 627, background: C.frame }} />
        ))}
        {lines.map((y) => (
          <div key={y} style={{ position: "absolute", left: 0, top: y, width: 1200, height: 1, background: C.frame }} />
        ))}
        {lines.flatMap((y) => [L, R].map((x) => <Plus key={`${x}-${y}`} x={x} y={y} />))}

        <div style={{ position: "absolute", left: L + 32, right: 1200 - R + 32, top: 0, height: 72, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 22 }}>
          <div style={{ display: "flex" }}>
            <span>{BRAND}</span>
            <span style={{ color: C.ink3 }}>&nbsp;/ explained</span>
          </div>
          <span style={{ color: C.ink3, fontSize: 20 }}>{SITE_HOST}</span>
        </div>

        <div style={{ position: "absolute", left: L + 32, right: 1200 - R + 32, top: 110, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 20, color: C.ink2 }}>
            <div style={{ width: 8, height: 8, borderRadius: 4, background: C.accent }} />
            Over-engineered on purpose · runs on demand
          </div>
          <div style={{ marginTop: 26, fontSize: 50, lineHeight: 1.12 }}>
            {HEADLINE}
          </div>
        </div>

        <div style={{ position: "absolute", left: L + 32, right: 1200 - R + 32, top: 448, display: "flex", alignItems: "center", gap: 12, fontSize: 20, color: C.ink2 }}>
          <div style={{ width: 8, height: 8, borderRadius: 4, background: C.warn }} />
          DDD · REST + WebSockets · PostgreSQL · Terraform on AWS · 157 tests
        </div>

        <div style={{ position: "absolute", left: L, right: 1200 - R, top: 521, height: 106, display: "flex", alignItems: "center", padding: "0 32px", justifyContent: "space-between", fontSize: 17, color: C.ink3 }}>
          {LENSES.slice(1).map(([n, name]) => (
            <div key={name} style={{ display: "flex", gap: 6 }}>
              <span style={{ color: C.edge }}>{n}</span>
              <span>{name}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
