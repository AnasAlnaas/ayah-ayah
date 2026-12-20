import { useEffect, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';

import { activeRiwayah } from '@/data/quran';
import { fonts, quranFont } from '@/theme';
import { estimateTextHeight, type TextBox } from '@/utils/split-ayah';

import { lineHeightRatio } from './card-layout';
import { fitKey, getFit, setFit } from './fit-cache';

/** Small extra step down when a jump lands just over the box. */
const STEP = 0.95;
const HARD_FLOOR = 0.45;

function firstGuess(text: string, box: TextBox, baseFont: number, minScale: number): number {
  // Start a little above the estimate: measuring only ever shrinks the text.
  for (let size = baseFont; size > baseFont * minScale; size *= 0.96) {
    if (estimateTextHeight(text, size, lineHeightRatio(size, baseFont), box.width) <= box.height) {
      return Math.min(baseFont, Math.round(size * 1.12));
    }
  }
  return Math.round(baseFont * minScale);
}

type Props = {
  text: string;
  cacheKey: string;
  box: TextBox;
  baseFont: number;
  color: string;
  /** Smallest size allowed, as a share of baseFont */
  minScale?: number;
};

/**
 * Ayah text at the largest size (up to the chosen size) that fits the box.
 * It renders hidden, measures itself, steps down until it fits, then shows.
 */
export function FittedText({ text, cacheKey, box, baseFont, color, minScale = HARD_FLOOR }: Props) {
  const font = quranFont();
  const key = fitKey(activeRiwayah(), font, `${Math.round(box.width)}x${Math.round(box.height)}@${baseFont}`, cacheKey);
  const cached = getFit(key);
  const [size, setSize] = useState(() => cached ?? firstGuess(text, box, baseFont, minScale));
  const [ready, setReady] = useState(cached !== undefined);
  const floor = Math.round(baseFont * minScale);

  // If a measurement never arrives (same height twice in a row), show the text anyway.
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setReady(true), 400);
    return () => clearTimeout(timer);
  }, [ready, size]);

  const onLayout = (e: LayoutChangeEvent) => {
    if (ready) return;
    const height = e.nativeEvent.layout.height;
    if (height > box.height + 1 && size > floor) {
      // Height grows with roughly the square of the size (more lines, each taller), so
      // jump straight to the size that should fit instead of creeping down step by step.
      const jump = Math.floor(size * Math.sqrt(box.height / height) * 0.98);
      setSize((s) => Math.max(floor, Math.min(jump, Math.floor(s * STEP))));
    } else {
      setFit(key, size);
      setReady(true);
    }
  };

  const ratio = lineHeightRatio(size, baseFont);
  return (
    <View style={{ width: box.width }} onLayout={onLayout}>
      {/* Sizes here are final: the layout has already applied the phone's font size. */}
      <Text
        allowFontScaling={false}
        style={[
          styles.text,
          { fontFamily: font },
          { color, fontSize: size, lineHeight: Math.round(size * ratio), opacity: ready ? 1 : 0 },
        ]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  text: {
    fontFamily: fonts.quran,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
});
