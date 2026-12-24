import { ImageResponse } from "next/og";
import { join } from "node:path";
import { readFile } from "node:fs/promises";

export const alt = "Vishal Kumar, designer and video editor. Brand, posters, editing and motion.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const load = async (path) =>
  `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "public", path))).toString("base64")}`;

export default async function Image() {
  const [a, b, c, d, e, f] = await Promise.all(
    ["ehsaas-tee-design/tee", "doerte-space-explainers/cover", "goswagger-tee-designs/03_Couple_Sol_Sun", "shopfloor-agency-brand/slide-1", "my-seven-evil-exes/p4", "pantheon-26-branding/heritage-night"].map((p) => load(`work/${p}.jpg`))
  );
  const photo = await load("assets/profile.jpg");
  const card = (src, left, top) => (
    // eslint-disable-next-line jsx-a11y/alt-text
    <img src={src} width={210} height={262} style={{ position: "absolute", left, top, borderRadius: 6, objectFit: "cover" }} />
  );

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#ffffff", color: "#2b2b38", fontFamily: "sans-serif" }}>
        {card(a, -20, -60)}
        {card(b, -20, 206)}
        {card(c, -20, 472)}
        {card(d, 1010, -120)}
        {card(e, 1010, 146)}
        {card(f, 1010, 412)}
        <div style={{ position: "absolute", left: 190, right: 190, top: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img src={photo} width={130} height={130} style={{ borderRadius: 65, objectFit: "cover" }} />
          <div style={{ fontSize: 30, color: "#777788", marginTop: 26 }}>Vishal Kumar, designer & video editor</div>
          <div style={{ fontSize: 84, letterSpacing: -4, lineHeight: 1.08, marginTop: 14 }}>I design the brand</div>
          <div style={{ fontSize: 84, letterSpacing: -4, lineHeight: 1.08 }}>and edit the film</div>
        </div>
      </div>
    ),
    size
  );
}
