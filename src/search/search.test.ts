import { setActiveRiwayah } from '@/data/quran';

import { markWords, normalizeArabic, resetSearchIndex, search } from './search';

afterEach(() => {
  setActiveRiwayah('hafs');
  resetSearchIndex();
});

describe('normalizeArabic', () => {
  it('matches everyday spelling to the Uthmani script', () => {
    expect(normalizeArabic('ٱلْكِتَٰبِ')).toBe(normalizeArabic('الكتاب'));
    expect(normalizeArabic('هَٰذَا')).toBe(normalizeArabic('هذا'));
    expect(normalizeArabic('إِبْرَٰهِـۧمَ')).toBe(normalizeArabic('ابراهيم'));
    expect(normalizeArabic('رَحْمَةً')).toBe(normalizeArabic('رحمه'));
  });
});

describe('search', () => {
  it('finds Ayat al-Kursi by its opening words', () => {
    const r = search('الله لا اله الا هو الحي القيوم', 'hafs');
    expect(r.ayahs.map((h) => `${h.s}:${h.a}`)).toContain('2:255');
  });

  it('finds words in any order', () => {
    expect(search('القيوم الحي', 'hafs').ayahs.map((h) => `${h.s}:${h.a}`)).toContain('2:255');
  });

  it('reads typed references, in either digit style', () => {
    expect(search('2:255', 'hafs').reference).toEqual({ s: 2, a: 255 });
    expect(search('٢:٢٥٥', 'hafs').reference).toEqual({ s: 2, a: 255 });
    expect(search('2:999', 'hafs').reference).toBeNull();
  });

  it('matches surah names', () => {
    expect(search('الكهف', 'hafs').surahs).toEqual([18]);
  });

  it('searches the Qalun text when it is active', () => {
    setActiveRiwayah('qalun');
    const r = search('الحمد لله رب العالمين', 'qalun');
    expect(r.ayahs[0]).toMatchObject({ s: 1, a: 1 });
  });

  it('ignores queries too short to mean anything', () => {
    expect(search('ا', 'hafs').total).toBe(0);
  });
});

it('marks the words that matched', () => {
  const marked = markWords('ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ', 'القيوم');
  expect(marked.filter((w) => w.hit).map((w) => w.word)).toEqual(['ٱلْقَيُّومُ']);
});
