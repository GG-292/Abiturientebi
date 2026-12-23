import type { Subject } from "@/lib/catalog";

type Cover = { bg: string; ink: string; art: React.ReactNode };

const K = "#3a0a1c", W = "#ffffff", PINK = "#ffa9c9", SKY = "#a9d8ff", SUN = "#ffc928", LEAF = "#0c7a58", LILAC = "#c2a8ff", RED = "#e0142f", BLUE = "#1f4bff";

/** Letter used as artwork: drawn huge and cropped by the cover edge. */
const glyph = (c: string, fill: string, x: number, y: number, size: number) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={fill} style={{ fontFamily: "var(--font-sans)" }}>{c}</text>
);

/* Art lives in a 300×400 box; the bottom ~110 units belong to the subject name. */
const COVERS: Record<Subject, Cover> = {
  math: { bg: BLUE, ink: W, art: <>
    <circle cx="150" cy="140" r="112" fill={SUN} />
    <path d="M150 28 247 196H53Z" fill={RED} />
    <path d="M150 28v168H53Z" fill={W} />
    <path d="M94 196a56 56 0 0 1 112 0Z" fill={K} />
  </> },
  georgian: { bg: RED, ink: W, art: <>{glyph("ა", PINK, 22, 262, 430)}{glyph("ი", K, 176, 292, 250)}</> },
  english: { bg: SKY, ink: K, art: <>{glyph("A", BLUE, -14, 266, 340)}{glyph("a", RED, 158, 270, 250)}</> },
  russian: { bg: LILAC, ink: K, art: <>{glyph("Я", K, 34, 268, 340)}<circle cx="238" cy="60" r="38" fill={RED} /></> },
  german: { bg: SUN, ink: K, art: <>{glyph("ß", K, 40, 268, 350)}<path d="M214 0h86v86h-86z" fill={RED} /></> },
  physics: { bg: K, ink: W, art: <g fill="none" stroke={PINK} strokeWidth="13">
    <ellipse cx="150" cy="146" rx="132" ry="48" />
    <ellipse cx="150" cy="146" rx="132" ry="48" transform="rotate(60 150 146)" stroke={SKY} />
    <ellipse cx="150" cy="146" rx="132" ry="48" transform="rotate(120 150 146)" stroke={SUN} />
    <circle cx="150" cy="146" r="27" fill={W} stroke="none" />
    <circle cx="268" cy="124" r="17" fill={RED} stroke="none" />
  </g> },
  chemistry: { bg: LEAF, ink: W, art: <>
    {[[92, 78, SUN], [196, 78, W], [144, 168, PINK], [248, 168, K], [40, 168, SKY]].map(([x, y, f]) => (
      <path key={`${x}`} fill={f as string} transform={`translate(${x} ${y})`} d="M0-58 50-29V29L0 58-50 29V-29Z" />
    ))}
  </> },
  biology: { bg: PINK, ink: K, art: <>
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <path key={a} d="M150 146C104 104 112 46 150 18c38 28 46 86 0 128Z" fill={a % 120 ? LEAF : "#7fd14b"} transform={`rotate(${a} 150 146)`} />
    ))}
    <circle cx="150" cy="146" r="26" fill={SUN} />
  </> },
  history: { bg: "#ffe3d3", ink: K, art: <>
    {[[134, RED], [104, SUN], [74, K], [42, PINK]].map(([r, f]) => (
      <path key={r} fill={f as string} d={`M${150 - +r} 282V${158}a${r} ${r} 0 0 1 ${+r * 2} 0V282Z`} />
    ))}
  </> },
  geography: { bg: "#5cc8d8", ink: K, art: <>
    <circle cx="150" cy="146" r="122" fill={BLUE} />
    <g fill="none" stroke={W} strokeWidth="9">
      <ellipse cx="150" cy="146" rx="60" ry="122" /><path d="M150 24v244M28 146h244M46 84h208M46 208h208" />
    </g>
    <path d="M62 60c50-34 92 8 66 44s-10 60-46 48-48-70-20-92Z" fill={SUN} />
  </> },
  civics: { bg: SUN, ink: K, art: <>
    <circle cx="108" cy="108" r="84" fill={RED} /><circle cx="196" cy="130" r="84" fill={BLUE} />
    <path d="M158.6 55A84 84 0 0 1 145.4 183.300 84 84 0 0 1 158.600 55Z" fill={W} />
    <path d="M92 180h56l-56 62ZM204 206h50v54Z" fill={K} />
  </> },
  informatics: { bg: "#17122e", ink: W, art: <>
    {["1110111", "1000001", "1011101", "0010100", "1011101", "1000001", "1110111"].flatMap((row, y) =>
      [...row].map((v, x) => v === "1" && <path key={`${x}-${y}`} d={`M${31 + x * 35} ${24 + y * 35}h30v30h-30z`} fill={x === y || x === 6 - y ? SUN : LILAC} />))}
  </> },
  other: { bg: LEAF, ink: W, art: <>
    <path d="M30 30h112v112H30z" fill={SUN} /><circle cx="214" cy="86" r="56" fill={PINK} />
    <path d="M30 270 86 158l56 112Z" fill={W} /><path d="M158 158h112a112 112 0 0 1-112 112Z" fill={RED} />
  </> },
};

/** The artwork alone, cropped to fill its box. */
export function SubjectArt({ subject }: { subject: Subject }) {
  return (
    <svg viewBox="0 0 300 292" preserveAspectRatio="xMidYMid slice" aria-hidden className="size-full" style={{ background: COVERS[subject].bg }}>
      {COVERS[subject].art}
    </svg>
  );
}

/** A subject as a record cover: flat geometric art, name set at the bottom. */
export function SubjectCover({ subject, name }: { subject: Subject; name: string }) {
  const c = COVERS[subject];
  return (
    <span className="absolute inset-0" style={{ background: c.bg, color: c.ink }}>
      <svg viewBox="0 0 300 400" aria-hidden className="absolute inset-0 size-full">{c.art}</svg>
      <span className="absolute inset-x-0 bottom-0 flex h-[28%] items-center px-[7%] text-[calc(var(--w)*0.105)] leading-[1.1] font-extrabold [font-stretch:78%]" style={{ background: c.bg }}>
        {name}
      </span>
    </span>
  );
}
