import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ceremonyDate, coupleNames, invitation } from "../invitation";

export const alt = `${invitation.title} for ${coupleNames}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [font, rose] = await Promise.all([
    readFile(join(process.cwd(), "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff")),
    readFile(join(process.cwd(), "public/art/rose-social.png")),
  ]);
  const roseSrc = `data:image/png;base64,${rose.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#efe3cf", padding: 24 }}>
        <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", background: "#fcf5e9", border: "1px solid #b39664", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", inset: 12, border: "1px solid #ccb58e" }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={roseSrc} alt="" width={250} height={250} style={{ position: "absolute", top: 4, left: 4, objectFit: "contain" }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={roseSrc} alt="" width={250} height={250} style={{ position: "absolute", bottom: 4, right: 4, objectFit: "contain", transform: "rotate(180deg)" }} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", maxWidth: 950, color: "#745322", textAlign: "center", fontFamily: "Cormorant", fontWeight: 600 }}>
            <div style={{ color: "#795729", fontSize: 28, textTransform: "uppercase", letterSpacing: 5, marginBottom: 15 }}>{invitation.title}</div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 91, lineHeight: 0.93 }}>
              <div>{invitation.couple.groom}</div>
              <div style={{ color: "#795729", fontSize: 60, marginBlock: 4 }}>&amp;</div>
              <div>{invitation.couple.bride}</div>
            </div>
            {ceremonyDate && <div style={{ color: "#795729", fontSize: 30, marginTop: 24 }}>{ceremonyDate.full}</div>}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Cormorant", data: font, weight: 600 }] },
  );
}
