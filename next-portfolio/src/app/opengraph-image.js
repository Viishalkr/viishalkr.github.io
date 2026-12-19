import { ImageResponse } from "next/og";
import { join } from "node:path";
import { readFile } from "node:fs/promises";

export const alt = "Vishal Kumar, designer and video editor. Brand, posters, editing and motion.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const load = async (path) =>
  `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "public", path))).toString("base64")}`;

export default async function Image() {
  const [a, b, c] = await Promise.all([
    load("work/my-seven-evil-exes/cover.jpg"),
    load("work/doerte-space-explainers/cover.jpg"),
    load("work/pantheon-26-branding/cover.jpg"),
  ]);
  const card = (src, w, h, x, y, r, o) => (
    // eslint-disable-next-line jsx-a11y/alt-text
    <img
      src={src}
      width={w}
      height={h}
      style={{ position: "absolute", left: x, top: y, borderRadius: 22, objectFit: "cover", transform: `rotate(${r}deg)`, opacity: o }}
    />
  );

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#141312", color: "#f3f2ef", fontFamily: "sans-serif" }}>
        {card(a, 250, 330, 600, 40, -8, 0.55)}
        {card(c, 420, 280, 740, 300, 6, 0.8)}
        {card(b, 460, 258, 640, 170, -3, 1)}
        <div style={{ position: "absolute", left: 72, bottom: 72, display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 600, letterSpacing: -3, lineHeight: 1 }}>VISHAL KUMAR</div>
          <div style={{ fontSize: 34, color: "#a3a19c", marginTop: 18 }}>designer & video editor, india</div>
        </div>
      </div>
    ),
    size
  );
}
