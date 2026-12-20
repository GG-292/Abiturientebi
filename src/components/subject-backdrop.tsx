import type { CSSProperties } from "react";
import { SUBJECT_INK, type Subject } from "@/lib/catalog";

// Decorative page backdrop: extruded 3D glyphs for each school subject, slowly turning in space.
// Positions are fixed (not random) so server and client render the same markup.

type Ink = Subject | "french";

const INK: Record<Ink, string> = { ...SUBJECT_INK, french: "oklch(0.55 0.16 285)" };

type Glyph = {
  text: string;
  ink: Ink;
  /** left / top in % of the viewport */
  x: number;
  y: number;
  /** font size in rem */
  size: number;
  /** resting tilt in degrees */
  tilt: number;
  /** animation length in s and start offset in s */
  dur: number;
  delay: number;
  /** shown on small screens too */
  mobile?: boolean;
};

const GLYPHS: Glyph[] = [
  { text: "π", ink: "math", x: 6, y: 12, size: 6, tilt: -14, dur: 18, delay: 0, mobile: true },
  { text: "ა", ink: "georgian", x: 22, y: 6, size: 5, tilt: 10, dur: 22, delay: -4, mobile: true },
  { text: "E=mc²", ink: "physics", x: 38, y: 14, size: 2.6, tilt: -6, dur: 26, delay: -9 },
  { text: "H₂O", ink: "chemistry", x: 62, y: 8, size: 3.4, tilt: 12, dur: 20, delay: -2, mobile: true },
  { text: "Aa", ink: "english", x: 82, y: 13, size: 4.6, tilt: -10, dur: 24, delay: -12 },
  { text: "1918", ink: "history", x: 90, y: 34, size: 2.8, tilt: 8, dur: 21, delay: -6 },
  { text: "√x", ink: "math", x: 72, y: 30, size: 4, tilt: -18, dur: 19, delay: -15 },
  { text: "É", ink: "french", x: 48, y: 32, size: 5.4, tilt: 14, dur: 23, delay: -7, mobile: true },
  { text: "DNA", ink: "biology", x: 14, y: 36, size: 2.8, tilt: -8, dur: 25, delay: -3 },
  { text: "∑", ink: "math", x: 30, y: 26, size: 5, tilt: 16, dur: 17, delay: -10 },
  { text: "ქ", ink: "georgian", x: 4, y: 58, size: 5.2, tilt: 12, dur: 21, delay: -14, mobile: true },
  { text: "Ж", ink: "russian", x: 24, y: 52, size: 4.4, tilt: -12, dur: 22, delay: -5 },
  { text: "λ", ink: "physics", x: 40, y: 64, size: 4.2, tilt: 9, dur: 20, delay: -11 },
  { text: "Ç", ink: "french", x: 58, y: 50, size: 4.4, tilt: -16, dur: 24, delay: -1 },
  { text: "ß", ink: "german", x: 76, y: 56, size: 4.6, tilt: 11, dur: 18, delay: -8, mobile: true },
  { text: "</>", ink: "informatics", x: 92, y: 66, size: 2.8, tilt: -9, dur: 26, delay: -13 },
  { text: "42°N", ink: "geography", x: 66, y: 74, size: 2.4, tilt: 7, dur: 23, delay: -4 },
  { text: "§", ink: "civics", x: 12, y: 80, size: 4.4, tilt: -15, dur: 19, delay: -16 },
  { text: "x²", ink: "math", x: 30, y: 86, size: 4.4, tilt: 13, dur: 21, delay: -2, mobile: true },
  { text: "NaCl", ink: "chemistry", x: 50, y: 88, size: 2.6, tilt: -7, dur: 25, delay: -9 },
  { text: "XII", ink: "history", x: 84, y: 86, size: 3.4, tilt: 10, dur: 20, delay: -6, mobile: true },
  { text: "ბ", ink: "georgian", x: 52, y: 4, size: 3.6, tilt: -10, dur: 22, delay: -17 },
  { text: "∞", ink: "math", x: 94, y: 4, size: 4, tilt: 15, dur: 18, delay: -12 },
  { text: "W", ink: "english", x: 2, y: 34, size: 3.8, tilt: 9, dur: 24, delay: -7 },
  { text: "Ω", ink: "physics", x: 74, y: 94, size: 3.6, tilt: -13, dur: 19, delay: -3 },
  { text: "Ä", ink: "german", x: 20, y: 70, size: 3.4, tilt: 8, dur: 23, delay: -10 },
];

export function SubjectBackdrop() {
  return (
    <div aria-hidden className="subject-backdrop">
      {GLYPHS.map((g) => (
        <span
          key={g.text}
          className={g.mobile ? "subject-glyph" : "subject-glyph max-sm:hidden"}
          style={
            {
              "--ink": INK[g.ink],
              "--tilt": `${g.tilt}deg`,
              left: `${g.x}%`,
              top: `${g.y}%`,
              fontSize: `${g.size}rem`,
              animationDuration: `${g.dur}s`,
              animationDelay: `${g.delay}s`,
            } as CSSProperties
          }
        >
          {g.text}
        </span>
      ))}
    </div>
  );
}
