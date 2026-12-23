// Locale-aware display helpers. Georgian month abbreviations are spelled out because
// ICU short months for "ka" vary between runtimes.
const KA_MONTHS = ["იან", "თებ", "მარ", "აპრ", "მაი", "ივნ", "ივლ", "აგვ", "სექ", "ოქტ", "ნოე", "დეკ"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-10-17" -> "17 ოქტ" / "17 Oct" (adds year when not the current one). */
export function formatDay(ymd: string, locale: string, withYear?: boolean) {
  const [y, m, d] = ymd.split("-").map(Number);
  const months = locale === "ka" ? KA_MONTHS : EN_MONTHS;
  const showYear = withYear ?? y !== new Date().getFullYear();
  return `${d} ${months[m - 1]}${showYear ? ` ${y}` : ""}`;
}

/** "17 ოქტ – 5 მაი 2027" */
export function formatDateRange(start: string, end: string, locale: string) {
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${formatDay(start, locale, !sameYear)} – ${formatDay(end, locale, true)}`;
}

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
}

/** Keep " — " attached to the word before it so a line never starts with a dash. */
export const glueDash = (s: string) => s.replace(/ ([—–]) /g, " $1 ");

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
