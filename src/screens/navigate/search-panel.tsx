import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { activeRiwayah, getSurah } from '@/data/quran';
import type { Position } from '@/feed/build-feed';
import { type AyahHit, markWords, search } from '@/search/search';
import { fonts, quranFont, useTheme } from '@/theme';
import { ayahCountLabel, formatNumber, type Numerals } from '@/utils/arabic';
import { ALIGN_START } from '@/utils/rtl';

type Props = {
  numerals: Numerals;
  onSelect: (position: Position) => void;
};

/** Search by words (vowel marks optional), a surah name, or a reference like ٢:٢٥٥. */
export function SearchPanel({ numerals, onSelect }: Props) {
  const palette = useTheme();
  const [query, setQuery] = useState('');
  // Typing stays responsive; results catch up a moment later.
  const deferred = useDeferredValue(query);
  const result = useMemo(() => search(deferred, activeRiwayah()), [deferred]);
  const stale = deferred !== query;

  const header = (
    <View>
      {result.reference && (
        <Pressable
          onPress={() => onSelect(result.reference!)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.chip, { borderColor: palette.gold }, pressed && { opacity: 0.7 }]}>
          <Text style={[styles.chipText, { color: palette.goldDeep }]}>
            انتقل إلى سورة {getSurah(result.reference.s).name}، الآية {formatNumber(result.reference.a, numerals)} ←
          </Text>
        </Pressable>
      )}
      {result.surahs.map((s) => (
        <Pressable
          key={s}
          onPress={() => onSelect({ s, a: 0 })}
          accessibilityRole="button"
          style={({ pressed }) => [styles.chip, { borderColor: palette.line }, pressed && { opacity: 0.7 }]}>
          <Text style={[styles.chipText, { color: palette.chrome }]}>
            سورة {getSurah(s).name} · {ayahCountLabel(getSurah(s).ayahs.length, numerals)}
          </Text>
        </Pressable>
      ))}
      {result.total > 0 && (
        <Text style={[styles.count, { color: palette.muted }]}>
          {ayahCountLabel(result.total, numerals)}
          {result.total > result.ayahs.length ? ` · تظهر أول ${formatNumber(result.ayahs.length, numerals)}` : ''}
        </Text>
      )}
    </View>
  );

  const renderItem = ({ item }: { item: AyahHit }) => {
    const ref = `سورة ${getSurah(item.s).name}، الآية ${formatNumber(item.a, numerals)}`;
    return (
      <Pressable
        onPress={() => onSelect({ s: item.s, a: item.a })}
        accessibilityRole="button"
        accessibilityLabel={`${ref}: ${item.text}`}
        style={({ pressed }) => [styles.row, { borderColor: palette.line }, pressed && { backgroundColor: palette.highlight }]}>
        <Text style={[styles.ref, { color: palette.goldDeep }]}>{ref}</Text>
        <Text numberOfLines={3} style={[styles.ayah, { fontFamily: quranFont(), color: palette.ink }]}>
          {markWords(item.text, deferred).map((w, i) => (
            <Text key={i} style={w.hit ? { color: palette.goldDeep, backgroundColor: palette.highlight } : undefined}>
              {i > 0 ? ' ' : ''}
              {w.word}
            </Text>
          ))}
        </Text>
      </Pressable>
    );
  };

  const nothing = deferred.trim().length >= 2 && !result.reference && result.surahs.length === 0 && result.total === 0;

  return (
    <View style={styles.root}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        autoFocus
        placeholder="كلمة من آية، أو اسم سورة، أو ٢:٢٥٥"
        placeholderTextColor={palette.muted}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel="البحث في المصحف"
        style={[styles.input, { color: palette.ink, borderColor: palette.line, backgroundColor: palette.bg }]}
      />
      {deferred.trim() === '' ? (
        <Text style={[styles.hint, { color: palette.muted }]}>
          اكتب بلا تشكيل، والهمزات والألفات لا تهم: «الكتاب» تجد ٱلْكِتَٰبِ.
        </Text>
      ) : nothing ? (
        <Text style={[styles.hint, { color: palette.muted }]}>لا نتائج. جرّب كلمة أقصر أو كلمات أقل.</Text>
      ) : (
        <FlatList
          style={stale && { opacity: 0.6 }}
          data={result.ayahs}
          keyExtractor={(h) => `${h.s}:${h.a}`}
          renderItem={renderItem}
          ListHeaderComponent={header}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={12}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  input: {
    minHeight: 48,
    marginHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 4,
    fontFamily: fonts.ui,
    fontSize: 16,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  hint: {
    fontFamily: fonts.ui,
    fontSize: 14,
    lineHeight: 24,
    paddingHorizontal: 24,
    paddingTop: 16,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  chip: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  chipText: {
    fontFamily: fonts.uiBold,
    fontSize: 14,
    alignSelf: ALIGN_START,
    writingDirection: 'rtl',
  },
  count: {
    fontFamily: fonts.ui,
    fontSize: 12,
    paddingHorizontal: 20,
    paddingVertical: 4,
    alignSelf: ALIGN_START,
    writingDirection: 'rtl',
  },
  row: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  ref: {
    fontFamily: fonts.uiBold,
    fontSize: 13,
    alignSelf: ALIGN_START,
    writingDirection: 'rtl',
  },
  ayah: {
    fontSize: 19,
    lineHeight: 40,
    writingDirection: 'rtl',
    textAlign: 'right',
  },
});
