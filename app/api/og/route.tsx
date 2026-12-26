import { ImageResponse } from "next/og";
import { envelopeSvgDataUri, sparkleSvgDataUri } from "@/lib/envelope-svg";
import { loadOgFonts } from "@/lib/og-fonts";
import { seededDots } from "@/lib/og";
import { getSiteUrl, siteHost } from "@/lib/site";
import { getTheme } from "@/lib/themes";
import { getTargetYear } from "@/lib/time";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const year = getTargetYear();
  const theme = getTheme("midnight");
  const host = siteHost(getSiteUrl());
  const dots = seededDots(2027, 42, 1200, 630);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(135deg, #05060f 0%, #0b1030 55%, #151a44 100%)",
          color: "#f7f1e5",
          fontFamily: "Manrope",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: "640px",
            height: "640px",
            borderRadius: "999px",
            left: "700px",
            top: "-260px",
            background: "rgba(108,130,255,0.28)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: "520px",
            height: "520px",
            borderRadius: "999px",
            left: "-180px",
            top: "340px",
            background: "rgba(242,200,121,0.13)",
            display: "flex",
          }}
        />
        {dots.map((d, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${d.x}px`,
              top: `${d.y}px`,
              width: `${d.size}px`,
              height: `${d.size}px`,
              borderRadius: "999px",
              background: "#ffffff",
              opacity: d.opacity,
              display: "flex",
            }}
          />
        ))}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            paddingLeft: "76px",
            width: "780px",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", marginBottom: "24px" }}>
            <img src={sparkleSvgDataUri("#f2c879")} width={22} height={22} />
            <div
              style={{
                fontSize: "20px",
                letterSpacing: "4px",
                color: "#f2c879",
                fontWeight: 600,
                marginLeft: "12px",
              }}
            >
              NEW YEAR&apos;S EVE · 12:00 AM IST
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Instrument Serif",
              fontSize: "92px",
              lineHeight: 1,
              letterSpacing: "-1px",
            }}
          >
            <div style={{ display: "flex" }}>Write a letter to</div>
            <div style={{ display: "flex", color: "#f2c879", fontStyle: "italic" }}>{year}.</div>
            <div style={{ display: "flex", fontSize: "60px", marginTop: "16px", color: "#ece5d6" }}>
              We&apos;ll keep it sealed until midnight.
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", marginTop: "40px" }}>
            <div
              style={{
                display: "flex",
                padding: "10px 22px",
                borderRadius: "999px",
                border: "1px solid rgba(247,241,229,0.22)",
                color: "#f7f1e5",
                fontSize: "22px",
                marginRight: "16px",
              }}
            >
              {host}
            </div>
            <div style={{ display: "flex", fontSize: "22px", color: "#a9b2d6" }}>
              Free to write · Opens Jan 1, {year}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "420px",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: "420px",
              height: "420px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.045)",
              display: "flex",
            }}
          />
          <img
            src={envelopeSvgDataUri(theme)}
            width={420}
            height={308}
            style={{ position: "relative" }}
          />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: loadOgFonts(),
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
    },
  );
}
