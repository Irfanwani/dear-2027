import fs from "node:fs";
import path from "node:path";

export interface OgFont {
  name: string;
  data: Buffer;
  weight: 400 | 600;
  style: "normal" | "italic";
}

let cached: OgFont[] | null = null;

export function loadOgFonts(): OgFont[] {
  if (!cached) {
    const dir = path.join(process.cwd(), "assets", "fonts");
    cached = [
      {
        name: "Instrument Serif",
        data: fs.readFileSync(path.join(dir, "InstrumentSerif-Regular.ttf")),
        weight: 400,
        style: "normal",
      },
      {
        name: "Instrument Serif",
        data: fs.readFileSync(path.join(dir, "InstrumentSerif-Italic.ttf")),
        weight: 400,
        style: "italic",
      },
      {
        name: "Manrope",
        data: fs.readFileSync(path.join(dir, "Manrope-latin-400-normal.ttf")),
        weight: 400,
        style: "normal",
      },
      {
        name: "Manrope",
        data: fs.readFileSync(path.join(dir, "Manrope-latin-600-normal.ttf")),
        weight: 600,
        style: "normal",
      },
    ];
  }
  return cached;
}
