import { ImageResponse } from "next/og";
import { envelopeSvgDataUri, sparkleSvgDataUri, withAlpha } from "@/lib/envelope-svg";
import { seededDots } from "@/lib/og";
import { loadOgFonts } from "@/lib/og-fonts";
import { getSiteUrl, siteHost } from "@/lib/site";
import { getLetterMetaByToken } from "@/lib/store";
import { getTheme } from "@/lib/themes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
): Promise<Response> {
  const { token } = await params;

  let letter = null;
  try {
    letter = await getLetterMetaByToken(token);
  } catch (err) {
    console.error("[og/letter] lookup failed", err);
  }
  if (!letter) return new Response("Not found", { status: 404 });

  const theme = getTheme(letter.theme);
  const revealed = Date.now() >= new Date(letter.reveal_at).getTime();
  const host = siteHost(getSiteUrl());
  const dots = seededDots(letter.id.length * 977 + letter.year, 40, 1200, 630);

  const sender = letter.sender_name;
  const recipient = letter.recipient_name || "you";
  const firstLine = revealed ? `A letter from ${sender}` : `${sender} sealed a letter`;
  const secondLine = letter.kind === "self" ? `to ${letter.year}.` : `for ${recipient}.`;
  const eyebrow = revealed
    ? `THE SEAL IS BROKEN · JAN 1, ${letter.year}`
    : `A SEALED LETTER · OPENS MIDNIGHT`;
  const subline = revealed
    ? "The wait is over — read it inside."
    : `Opens 12:00 AM IST · Jan 1, ${letter.year} — tap to see the countdown`;
  const headingSize = firstLine.length > 24 ? 62 : firstLine.length > 18 ? 70 : 78;
  const secondSize = secondLine.length > 24 ? 62 : secondLine.length > 18 ? 70 : 78;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: `linear-gradient(135deg, ${theme.bg} 0%, ${theme.bg2} 100%)`,
          color: theme.ink,
          fontFamily: "Manrope",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: "680px",
            height: "680px",
            borderRadius: "999px",
            left: "690px",
            top: "-280px",
            background: theme.glow1,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: "540px",
            height: "540px",
            borderRadius: "999px",
            left: "-180px",
            top: "350px",
            background: theme.glow2,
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
              opacity: d.opacity * 0.8,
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
            width: "790px",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", marginBottom: "22px" }}>
            <img src={sparkleSvgDataUri(theme.accent)} width={22} height={22} />
            <div
              style={{
                fontSize: "19px",
                letterSpacing: "4px",
                color: theme.accent,
                fontWeight: 600,
                marginLeft: "12px",
              }}
            >
              {eyebrow}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Instrument Serif",
              lineHeight: 1.02,
              letterSpacing: "-1px",
            }}
          >
            <div style={{ display: "flex", fontSize: `${headingSize}px` }}>{firstLine}</div>
            <div
              style={{
                display: "flex",
                fontSize: `${secondSize}px`,
                color: theme.accent,
                fontStyle: "italic",
              }}
            >
              {secondLine}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "24px",
              color: theme.muted,
              marginTop: "26px",
              lineHeight: 1.4,
            }}
          >
            {subline}
          </div>

          <div style={{ display: "flex", alignItems: "center", marginTop: "34px" }}>
            <div
              style={{
                display: "flex",
                padding: "9px 20px",
                borderRadius: "999px",
                border: `1px solid ${withAlpha(theme.ink, 0.22)}`,
                color: theme.ink,
                fontSize: "20px",
              }}
            >
              {host}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "410px",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: "410px",
              height: "410px",
              borderRadius: "999px",
              background: withAlpha(theme.accent, 0.08),
              display: "flex",
            }}
          />
          <img
            src={envelopeSvgDataUri(theme)}
            width={410}
            height={300}
            style={{ position: "relative" }}
          />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: loadOgFonts(),
      headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" },
    },
  );
}
