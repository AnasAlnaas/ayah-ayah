import { AYAH_FONT_SIZE, AYAH_LINE_HEIGHT, MAX_COLUMN_WIDTH, MIN_SHRINK } from '@/theme';
import { estimateTextHeight, partsNeeded, splitAyah, type TextBox } from '@/utils/split-ayah';

export type CardLayout = {
  /** Size of one card: the whole list viewport */
  width: number;
  height: number;
  /** Width of the readable column (narrower than the card on tablets and desktop) */
  columnWidth: number;
  /** Where the column starts from the left edge */
  columnLeft: number;
  padTop: number;
  padBottom: number;
  /** Space the ayah text may take */
  textBox: TextBox;
  /**
   * Ayah font size at the chosen text size, before any shrinking. It already includes the
   * phone's own font size setting, so the ayah text is drawn with font scaling turned off.
   */
  baseFont: number;
  /** Changes whenever the way ayahs are split could change */
  key: string;
};

const SIDE_PADDING = 30;
/** Ayah number diamond and the space above and below it */
export const FOOTER_HEIGHT = 96;

export function cardLayout(
  width: number,
  height: number,
  insets: { top: number; bottom: number },
  fontScale: number,
  /** The phone's accessibility font size (Android "Font size", iOS Dynamic Type); 1 = normal */
  systemFontScale = 1,
): CardLayout {
  const columnWidth = Math.min(width, MAX_COLUMN_WIDTH);
  const padTop = insets.top + 64;
  const padBottom = insets.bottom + 48;
  const textBox = {
    width: Math.max(120, columnWidth - SIDE_PADDING * 2),
    height: Math.max(120, height - padTop - padBottom - FOOTER_HEIGHT),
  };
  const baseFont = Math.round(AYAH_FONT_SIZE * fontScale * (systemFontScale > 0 ? systemFontScale : 1));
  return {
    width,
    height,
    columnWidth,
    columnLeft: (width - columnWidth) / 2,
    padTop,
    padBottom,
    textBox,
    baseFont,
    key: `${Math.round(textBox.width)}x${Math.round(textBox.height)}@${baseFont}`,
  };
}

/** Line height shrinks a little with the text, so long ayahs keep their room. */
export function lineHeightRatio(fontSize: number, baseFont: number): number {
  return fontSize >= baseFont * 0.85 ? AYAH_LINE_HEIGHT : 2.05;
}

export function minFontSize(baseFont: number): number {
  return Math.round(baseFont * MIN_SHRINK);
}

/** Decides how many cards each ayah needs for this layout. */
export function makeSplitter(layout: CardLayout): (text: string) => string[] {
  const size = minFontSize(layout.baseFont);
  const ratio = lineHeightRatio(size, layout.baseFont);
  const fits = (part: string) => estimateTextHeight(part, size, ratio, layout.textBox.width) <= layout.textBox.height;
  return (text) => {
    let parts = partsNeeded(text, layout.textBox, size, ratio);
    if (parts <= 1) return [text];
    // Cutting at a pause mark can leave one part longer than planned; when it would
    // not fit even at the smallest size, add a card and split again.
    for (;;) {
      const split = splitAyah(text, parts);
      if (split.every(fits) || split.length < parts) return split;
      parts++;
    }
  };
}
