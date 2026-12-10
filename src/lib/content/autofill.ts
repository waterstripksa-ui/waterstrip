/**
 * Values the dashboard fills in so data entry does not have to: an article's
 * read time, and the written-out dates on articles and events.
 *
 * Pure functions with no imports, because both sides use them: the article
 * input schema in repo.ts computes the read time on save, and the dashboard's
 * date picker (fields/DatePickerField.tsx) fills the date fields in the browser.
 *
 * The output matches what the existing content already holds ("قراءة دقيقتان",
 * "8 ديسمبر 2025" / "December 8, 2025", event month "سبتمبر" / "September"), so
 * filled-in rows look like the ones typed by hand.
 */

const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
] as const;

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

// ---------------------------------------------------------------------------
// Read time

const WORDS_PER_MINUTE = 200;

function countWords(texts: readonly string[]): number {
  return texts.reduce((n, t) => n + (t.match(/[\p{L}\p{N}]+/gu)?.length ?? 0), 0);
}

function minutesAr(n: number): string {
  if (n === 1) return 'دقيقة';
  if (n === 2) return 'دقيقتان';
  if (n <= 10) return `${n} دقائق`;
  return `${n} دقيقة`;
}

/**
 * "قراءة دقيقتان" / "2 min read", from the article's own text. Each language
 * is timed on its own text; an untranslated article times the English from
 * the Arabic, which is what the English page falls back to.
 */
export function readTime(
  ar: readonly string[],
  en: readonly string[],
): { readAr: string; readEn: string } {
  const arWords = countWords(ar);
  const enWords = countWords(en) || arWords;
  const minutes = (words: number) => Math.max(1, Math.round(words / WORDS_PER_MINUTE));
  return {
    readAr: `قراءة ${minutesAr(minutes(arWords))}`,
    readEn: `${minutes(enWords)} min read`,
  };
}

// ---------------------------------------------------------------------------
// Dates

/** `YYYY-MM-DD` as an `<input type="date">` gives it, split into numbers. */
function parts(iso: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { y, m, d };
}

const pad = (n: number) => String(n).padStart(2, '0');

function iso(y: number, m: number, d: number): string {
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** An article's date line: "8 ديسمبر 2025" / "December 8, 2025". */
export function articleDate(date: string): { dateAr: string; dateEn: string } | null {
  const p = parts(date);
  if (!p) return null;
  return {
    dateAr: `${p.d} ${MONTHS_AR[p.m - 1]} ${p.y}`,
    dateEn: `${MONTHS_EN[p.m - 1]} ${p.d}, ${p.y}`,
  };
}

/** An event's date badge: day "29", month "سبتمبر" / "September". */
export function eventDate(date: string): { day: string; monthAr: string; monthEn: string } | null {
  const p = parts(date);
  if (!p) return null;
  return {
    day: pad(p.d),
    monthAr: MONTHS_AR[p.m - 1],
    monthEn: MONTHS_EN[p.m - 1],
  };
}

function monthIndex(word: string): number {
  const w = word.toLowerCase();
  const en = MONTHS_EN.findIndex((m) => w.length >= 3 && m.toLowerCase().startsWith(w));
  if (en >= 0) return en + 1;
  const ar = MONTHS_AR.indexOf(word as (typeof MONTHS_AR)[number]);
  return ar >= 0 ? ar + 1 : 0;
}

/**
 * The picker's starting value for an article saved before the picker existed,
 * read back from its written date. `''` when the text is not a full date, such
 * as "2025"; the picker then starts empty and the text stays as is.
 */
export function parseArticleDate(dateAr: string, dateEn: string): string {
  let m = /^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(dateEn.trim());
  if (m && monthIndex(m[1])) return iso(Number(m[3]), monthIndex(m[1]), Number(m[2]));
  m = /^(\d{1,2})\s+(\S+)\s+(\d{4})$/.exec(dateAr.trim());
  if (m && monthIndex(m[2])) return iso(Number(m[3]), monthIndex(m[2]), Number(m[1]));
  return '';
}
