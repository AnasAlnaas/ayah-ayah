import { hafsQuran, qalunQuran } from '@/data/quran';
import { estimateTextHeight } from '@/utils/split-ayah';

import { cardLayout, lineHeightRatio, makeSplitter, minFontSize } from './card-layout';

// jest hoists this above the imports; the theme pulls in the store.
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// A 1080×2400 Android phone at density 2.75: 393×873 points.
const phone = { width: 393, height: 873, insets: { top: 32, bottom: 24 } };
const layoutAt = (fontScale: number, system = 1) => cardLayout(phone.width, phone.height, phone.insets, fontScale, system);

describe('cardLayout', () => {
  it("includes the phone's own font size in the ayah size", () => {
    expect(layoutAt(1.6).baseFont).toBe(50);
    expect(layoutAt(1.6, 1.25).baseFont).toBe(62);
    expect(layoutAt(1.6, 1.25).key).not.toBe(layoutAt(1.6).key);
  });

  it('splits long ayahs into more cards when the phone enlarges text', () => {
    const longest = hafsQuran().surahs[1].ayahs[281]; // 2:282
    expect(makeSplitter(layoutAt(1.6, 1.25))(longest).length).toBeGreaterThan(makeSplitter(layoutAt(1.6))(longest).length);
  });

  it.each([
    [1, 1],
    [1.6, 1],
    [1.6, 1.25],
    [1.6, 1.5],
  ])('gives every part room at the smallest size (text %s, phone %s)', (fontScale, system) => {
    const layout = layoutAt(fontScale, system);
    const split = makeSplitter(layout);
    const size = minFontSize(layout.baseFont);
    const ratio = lineHeightRatio(size, layout.baseFont);
    for (const surah of [...hafsQuran().surahs, ...qalunQuran().surahs]) {
      for (const ayah of surah.ayahs) {
        for (const part of split(ayah)) {
          expect(estimateTextHeight(part, size, ratio, layout.textBox.width)).toBeLessThanOrEqual(layout.textBox.height);
        }
      }
    }
  });
});
