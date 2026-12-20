import { getSurah, SURAH_COUNT } from '@/data/quran';
import { toWesternDigits } from '@/utils/arabic';

/** Harakat, Qur'anic annotation signs, tatweel and the small alif/waw/ya. */
const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿـ]/g;

/**
 * Reduces Uthmani script and everyday typing to the same skeleton, so "الكتاب"
 * finds ٱلْكِتَٰبِ and "هذا" finds هَٰذَا. Alifs are dropped entirely because
 * the mushaf often writes them small or leaves them out where people type them.
 */
export function normalizeArabic(text: string): string {
  return toWesternDigits(text)
    // The small high ya stands for a written ya (إِبْرَٰهِـۧمَ, ٱلنَّبِيِّـۧنَ).
    .replace(/\u06E7/g, 'ي')
    .replace(MARKS, '')
    .replace(/[ٱأإآا]/g, '')
    .replace(/[ىے]/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export type AyahHit = { s: number; a: number; text: string };
export type SearchResult = {
  /** A typed reference such as 2:255 or ٢:٢٥٥ */
  reference: { s: number; a: number } | null;
  surahs: number[];
  ayahs: AyahHit[];
  /** Matches found, which can be more than the ayahs returned */
  total: number;
};

let index: { riwayah: string; ayahs: { s: number; a: number; norm: string }[]; names: string[] } | null = null;

function buildIndex(riwayah: string) {
  if (index?.riwayah === riwayah) return index;
  const ayahs: { s: number; a: number; norm: string }[] = [];
  const names: string[] = [];
  for (let s = 1; s <= SURAH_COUNT; s++) {
    const surah = getSurah(s);
    names[s] = normalizeArabic(surah.name);
    surah.ayahs.forEach((text, i) => ayahs.push({ s, a: i + 1, norm: ` ${normalizeArabic(text)} ` }));
  }
  index = { riwayah, ayahs, names };
  return index;
}

const MIN_QUERY = 2;

/** Every word of the query must appear in the ayah, in any order. */
export function search(query: string, riwayah: string, limit = 200): SearchResult {
  const empty: SearchResult = { reference: null, surahs: [], ayahs: [], total: 0 };
  const western = toWesternDigits(query.trim());
  const ref = western.match(/^(\d{1,3})\s*[:：.\-/ ]\s*(\d{1,3})$/);
  if (ref) {
    const s = Number(ref[1]);
    const a = Number(ref[2]);
    if (s >= 1 && s <= SURAH_COUNT && a >= 1 && a <= getSurah(s).ayahs.length) return { ...empty, reference: { s, a } };
  }

  const norm = normalizeArabic(query);
  if (norm.replace(/\s/g, '').length < MIN_QUERY) return empty;
  const words = norm.split(' ');
  const idx = buildIndex(riwayah);

  const surahs: number[] = [];
  for (let s = 1; s <= SURAH_COUNT; s++) if (idx.names[s].includes(norm)) surahs.push(s);

  const ayahs: AyahHit[] = [];
  let total = 0;
  for (const item of idx.ayahs) {
    if (words.every((w) => item.norm.includes(w))) {
      total++;
      if (ayahs.length < limit) ayahs.push({ s: item.s, a: item.a, text: getSurah(item.s).ayahs[item.a - 1] });
    }
  }
  return { reference: null, surahs, ayahs, total };
}

/** Splits an ayah into words, marking those that contain part of the query. */
export function markWords(text: string, query: string): { word: string; hit: boolean }[] {
  const words = normalizeArabic(query).split(' ').filter(Boolean);
  return text.split(' ').map((word) => {
    const n = normalizeArabic(word);
    return { word, hit: n.length > 0 && words.some((w) => n.includes(w)) };
  });
}

/** Test hook: the index is rebuilt for the next search. */
export function resetSearchIndex(): void {
  index = null;
}
