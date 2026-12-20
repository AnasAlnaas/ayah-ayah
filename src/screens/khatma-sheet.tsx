import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Segmented } from '@/components/segmented';
import { SheetFrame } from '@/components/sheet-frame';
import { getSurah, globalAyahIndex, totalAyahs } from '@/data/quran';
import { KHATMA_LENGTHS } from '@/khatma/plan';
import { useAppStore } from '@/store/app-store';
import { fonts, useTheme } from '@/theme';
import { ayahCountLabel, formatNumber } from '@/utils/arabic';
import { ALIGN_START, ROW } from '@/utils/rtl';
import { dayCountLabel } from '@/utils/streak';

/** A printed mushaf has 604 pages; used only to describe the daily portion. */
const MUSHAF_PAGES = 604;

function lengthLabel(days: number, numerals: 'arabic' | 'western'): string {
  if (days === 365) return 'سنة';
  if (days === 7) return 'أسبوع';
  return dayCountLabel(days, numerals);
}

/** Choose how long the khatma takes and where it starts. */
export function KhatmaSheet() {
  const palette = useTheme();
  const insets = useSafeAreaInsets();
  const { numerals, position, khatma, startKhatma, endKhatma } = useAppStore();
  const [days, setDays] = useState(khatma?.days ?? 30);
  const midway = position.s > 1 || position.a > 1;
  const [from, setFrom] = useState<'start' | 'here'>(midway && !khatma ? 'here' : 'start');

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const total = totalAyahs();
  const startIndex = from === 'start' ? 0 : globalAyahIndex(position.s, position.a);
  const span = total - startIndex;
  const perDay = Math.ceil(span / days);
  const pagesPerDay = (span / total) * (MUSHAF_PAGES / days);
  const pagesText = pagesPerDay >= 1 ? `نحو ${formatNumber(Math.round(pagesPerDay * 10) / 10, numerals)} صفحة` : 'أقل من صفحة';

  const start = () => {
    startKhatma(days, from === 'start');
    close();
  };

  const end = () => {
    const doEnd = () => {
      endKhatma();
      close();
    };
    if (Platform.OS === 'web') return doEnd();
    Alert.alert('إنهاء الخطة؟', 'يبقى موضع قراءتك كما هو.', [
      { text: 'تراجع', style: 'cancel' },
      { text: 'إنهاء', style: 'destructive', onPress: doEnd },
    ]);
  };

  return (
    <SheetFrame onClose={close}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.chrome }]}>
          {khatma ? 'خطة الختمة' : 'خطة لختم القرآن'}
        </Text>
        <Pressable onPress={close} hitSlop={8} accessibilityRole="button">
          <Text style={[styles.close, { color: palette.muted }]}>إغلاق</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 24 }]}>
        <Text style={[styles.lead, { color: palette.chrome }]}>
          اختر المدة، ونقسم لك القرآن على الأيام بالتساوي. يظهر وِرد كل يوم في الصفحة الرئيسية، ويتكيّف مع قراءتك إن تقدّمت أو تأخّرت.
        </Text>

        <Text style={[styles.label, { color: palette.muted }]}>المدة</Text>
        <Segmented
          accessibilityLabel="مدة الختمة"
          value={String(days)}
          onChange={(v) => setDays(Number(v))}
          options={KHATMA_LENGTHS.map((d) => ({ value: String(d), label: lengthLabel(d, numerals) }))}
        />

        <Text style={[styles.label, { color: palette.muted }]}>البداية</Text>
        <Segmented
          accessibilityLabel="بداية الختمة"
          value={from}
          onChange={(v) => setFrom(v as 'start' | 'here')}
          options={[
            { value: 'start', label: 'من الفاتحة' },
            { value: 'here', label: midway ? `من ${getSurah(position.s).name}` : 'من موضعي' },
          ]}
        />

        <View style={[styles.summary, { backgroundColor: palette.bg, borderColor: palette.line }]}>
          <Text style={[styles.summaryBig, { color: palette.goldDeep }]}>{ayahCountLabel(perDay, numerals)} في اليوم</Text>
          <Text style={[styles.summarySmall, { color: palette.muted }]}>
            {pagesText} من المصحف يوميًّا، لمدة {lengthLabel(days, numerals)}
          </Text>
        </View>

        <Pressable
          onPress={start}
          accessibilityRole="button"
          style={({ pressed }) => [styles.primary, { backgroundColor: palette.goldDeep, opacity: pressed ? 0.85 : 1 }]}>
          <Text style={[styles.primaryText, { color: palette.surface }]}>{khatma ? 'ابدأ خطة جديدة' : 'ابدأ الخطة'}</Text>
        </Pressable>
        {khatma && (
          <Pressable onPress={end} accessibilityRole="button" style={styles.secondary}>
            <Text style={[styles.secondaryText, { color: palette.muted }]}>إنهاء الخطة الحالية</Text>
          </Pressable>
        )}
      </ScrollView>
    </SheetFrame>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: ROW,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
  },
  title: {
    fontFamily: fonts.uiBold,
    fontSize: 19,
  },
  close: {
    fontFamily: fonts.ui,
    fontSize: 15,
  },
  body: {
    paddingHorizontal: 16,
    gap: 10,
  },
  lead: {
    fontFamily: fonts.ui,
    fontSize: 14,
    lineHeight: 24,
    writingDirection: 'rtl',
    marginBottom: 6,
  },
  label: {
    fontFamily: fonts.uiBold,
    fontSize: 13,
    alignSelf: ALIGN_START,
    marginTop: 6,
  },
  summary: {
    marginTop: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    alignItems: 'center',
    gap: 2,
  },
  summaryBig: {
    fontFamily: fonts.uiBold,
    fontSize: 20,
  },
  summarySmall: {
    fontFamily: fonts.ui,
    fontSize: 13,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  primary: {
    marginTop: 12,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryText: {
    fontFamily: fonts.uiBold,
    fontSize: 17,
  },
  secondary: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  secondaryText: {
    fontFamily: fonts.ui,
    fontSize: 14,
  },
});
