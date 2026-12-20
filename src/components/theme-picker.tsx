import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ThemeSetting } from '@/store/app-store';
import { fonts, type Palette, palettes, THEME_CHOICES, useTheme } from '@/theme';
import { ROW } from '@/utils/rtl';

function Swatch({ colors, half }: { colors: Palette; half?: Palette }) {
  return (
    <View style={[styles.swatch, { backgroundColor: colors.bg, borderColor: colors.line }]}>
      {half && <View style={[styles.half, { backgroundColor: half.bg }]} />}
      <Text style={[styles.sample, { color: colors.ink }]}>آية</Text>
      <View style={[styles.rule, { backgroundColor: colors.gold }]} />
    </View>
  );
}

/** Theme choices as small previews of the page, four to a row. */
export function ThemePicker({ value, onChange }: { value: ThemeSetting; onChange: (v: ThemeSetting) => void }) {
  const palette = useTheme();
  return (
    <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="المظهر">
      {THEME_CHOICES.map(({ value: v, label }) => {
        const selected = v === value;
        return (
          <Pressable
            key={v}
            onPress={() => onChange(v)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={label}
            style={styles.item}>
            <View style={[styles.ring, { borderColor: selected ? palette.goldDeep : 'transparent' }]}>
              {v === 'system' ? <Swatch colors={palettes.light} half={palettes.dark} /> : <Swatch colors={palettes[v]} />}
            </View>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={[styles.label, { color: selected ? palette.goldDeep : palette.chrome }, selected && { fontFamily: fonts.uiBold }]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: ROW,
    flexWrap: 'wrap',
    rowGap: 12,
  },
  item: {
    width: '25%',
    alignItems: 'center',
    gap: 4,
  },
  ring: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 2,
  },
  swatch: {
    width: 58,
    height: 58,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  half: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '50%',
  },
  sample: {
    fontFamily: fonts.quran,
    fontSize: 18,
    lineHeight: 30,
  },
  rule: {
    width: 22,
    height: 2,
    borderRadius: 1,
  },
  label: {
    fontFamily: fonts.ui,
    fontSize: 13,
    paddingHorizontal: 2,
  },
});
