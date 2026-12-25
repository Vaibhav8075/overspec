import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const PREVIEW_SIZE = { width: 1200, height: 630 };

const INK = "#14302a";
const EXCESS = "#ad261c";
const BAR_WIDTH = 1072;

/** The renderer has no repeating gradients, so the hatching is drawn as lines. */
function hatching(width: number, height: number): string {
  const lines = Array.from({ length: Math.ceil((width + height) / 14) }, (_, index) => {
    const x = index * 14;
    return `<path d="M${x} 0L${x - height} ${height}" stroke="${EXCESS}" stroke-width="3"/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${lines.join("")}<rect x="1.5" y="1.5" width="${width - 3}" height="${height - 3}" fill="none" stroke="${EXCESS}" stroke-width="3"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

interface PreviewProps {
  lead: string;
  figure: string;
  detail: string;
  /** Share of today's bill that is needed, 0 to 1. The rest is hatched. */
  needed: number;
}

/** The card people see when a link is shared. The figure must be readable at thumbnail size. */
export async function previewImage({ lead, figure, detail, needed }: PreviewProps): Promise<ImageResponse> {
  const [regular, bold] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/sofia-sans-400.ttf")),
    readFile(join(process.cwd(), "src/assets/sofia-sans-700.ttf")),
  ]);
  const solid = Math.max(6, Math.round(BAR_WIDTH * needed));
  const excess = BAR_WIDTH - solid;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "52px 64px",
        background: "#e3ebdd",
        color: INK,
        fontFamily: "Sofia Sans",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 38 }}>
        <span style={{ fontWeight: 700 }}>Overspec</span>
        <span>Is your LLM overspecced for the job?</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 48, fontWeight: 700 }}>{lead}</span>
        <span style={{ fontSize: 208, fontWeight: 700, lineHeight: 1, letterSpacing: -6, marginLeft: -8 }}>{figure}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", height: 64 }}>
          <div style={{ width: solid, height: 64, background: INK }} />
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn into an image, never sent to a browser */}
          {excess > 0 && <img alt="" width={excess} height={64} src={hatching(excess, 64)} />}
        </div>
        <span style={{ fontSize: 42 }}>{detail}</span>
      </div>
    </div>,
    {
      ...PREVIEW_SIZE,
      fonts: [
        { name: "Sofia Sans", data: regular, weight: 400 },
        { name: "Sofia Sans", data: bold, weight: 700 },
      ],
    },
  );
}
