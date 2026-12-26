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
    console.error("[story] lookup failed", err);
  }
  if (!letter) return new Response("Not found", { status: 404 });

  const theme = getTheme(letter.theme);
  const year = letter.year;
  const host = siteHost(getSiteUrl());
  const sender = letter.sender_name;
  const dots = seededDots(letter.id.length * 613 + 2027, 64, 1080, 1920);
  const headline = `${sender} sealed a letter to ${year}.`;
  const headlineSize = sender.length > 16 ? 84 : 98;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1080px",
          height: "1920px",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          overflow: "hidden",
          background: `linear-gradient(165deg, ${theme.storyFrom} 0%, ${theme.storyTo} 100%)`,
          color: theme.ink,
          fontFamily: "Manrope",
          padding: "86px 78px 78px 78px",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: "900px",
            height: "900px",
            borderRadius: "999px",
            left: "480px",
            top: "-360px",
            background: theme.glow1,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: "760px",
            height: "760px",
            borderRadius: "999px",
            left: "-300px",
            top: "1150px",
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
              width: `${d.size + 1}px`,
              height: `${d.size + 1}px`,
              borderRadius: "999px",
              background: "#ffffff",
              opacity: d.opacity * 0.85,
              display: "flex",
            }}
          />
        ))}

        <div
          style={{
            position: "absolute",
            left: "34px",
            top: "34px",
            width: "1012px",
            height: "1852px",
            borderRadius: "44px",
            border: `1.5px solid ${withAlpha(theme.accent, 0.28)}`,
            display: "flex",
          }}
        />

        {/* Top brand row */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <img src={sparkleSvgDataUri(theme.accent)} width={30} height={30} />
            <div
              style={{
                display: "flex",
                fontFamily: "Instrument Serif",
                fontSize: "46px",
                marginLeft: "12px",
              }}
            >
              Dear <span style={{ color: theme.accent, fontStyle: "italic", marginLeft: "10px" }}>{year}</span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              padding: "12px 24px",
              borderRadius: "999px",
              border: `1px solid ${withAlpha(theme.ink, 0.24)}`,
              fontSize: "20px",
              letterSpacing: "3px",
              color: theme.muted,
              fontWeight: 600,
            }}
          >
            SEALED UNTIL MIDNIGHT
          </div>
        </div>

        {/* Middle content */}
        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            paddingBottom: "40px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "720px",
              height: "560px",
              position: "relative",
              marginBottom: "38px",
            }}
          >
            <div
              style={{
                position: "absolute",
                width: "620px",
                height: "620px",
                borderRadius: "999px",
                background: withAlpha(theme.accent, 0.09),
                display: "flex",
              }}
            />
            <img src={envelopeSvgDataUri(theme)} width={600} height={440} />
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              fontFamily: "Instrument Serif",
              fontSize: `${headlineSize}px`,
              lineHeight: 1.03,
              letterSpacing: "-1.5px",
              maxWidth: "880px",
            }}
          >
            <div style={{ display: "flex", textAlign: "center", justifyContent: "center" }}>
              {headline}
            </div>
            <div
              style={{
                display: "flex",
                color: theme.accent,
                fontStyle: "italic",
                fontSize: "108px",
                marginTop: "18px",
                justifyContent: "center",
              }}
            >
              You should too.
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "20px 42px",
              borderRadius: "999px",
              background: withAlpha(theme.ink, 0.1),
              border: `1.5px solid ${withAlpha(theme.accent, 0.45)}`,
              fontSize: "32px",
              fontWeight: 600,
              color: theme.ink,
              letterSpacing: "0.5px",
            }}
          >
            {host}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: "22px",
              fontSize: "25px",
              color: theme.muted,
              textAlign: "center",
            }}
          >
            Free to write · Opens midnight · Jan 1, {year}
          </div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      fonts: loadOgFonts(),
      headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" },
    },
  );
}
