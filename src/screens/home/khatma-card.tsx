import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';

import { ayahAt, getSurah, globalAyahIndex, totalAyahs } from '@/data/quran';
import { khatmaProgress } from '@/khatma/plan';
import { useAppStore } from '@/store/app-store';
import { fonts, useTheme } from '@/theme';
import { ayahCountLabel, formatNumber } from '@/utils/arabic';
import { ALIGN_START, ROW } from '@/utils/rtl';
import { dayCountLabel, dayNumber } from '@/utils/streak';

function useToday(): number {
  const [today, setToday] = useState(dayNumber);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && setToday(dayNumber()));
    return () => sub.remove();
  }, []);
  return today;
}

/** The khatma plan on the home screen: today's portion and whether it's on time. */
export function KhatmaCard() {
  const palette = useTheme();
  const numerals = useAppStore((s) => s.numerals);
  const khatma = useAppStore((s) => s.khatma);
  const position = useAppStore((s) => s.position);
  const today = useToday();
  const open = () => router.push('/khatma');

  if (!khatma) {
    return (
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel="خطة الختمة: اختم القرآن في مدة تختارها"
        style={({ pressed }) => [styles.card, styles.invite, { backgroundColor: pressed ? palette.highlight : palette.surface, borderColor: palette.line }]}>
        <View style={styles.inviteText}>
          <Text style={[styles.kicker, { color: palette.goldDeep }]}>خطة الختمة</Text>
          <Text style={[styles.sub, { color: palette.chrome }]}>اختم القرآن في مدة تختارها، بوِرد يومي محسوب.</Text>
        </View>
        <Text style={[styles.cta, { color: palette.goldDeep }]}>ابدأ ←</Text>
      </Pressable>
    );
  }

  const total = totalAyahs();
  const reached = globalAyahIndex(position.s, position.a) - (position.a === 0 ? 1 : 0);
  const p = khatmaProgress(khatma, reached, total, today);
  const target = ayahAt(p.target);
  const targetText = `حتى سورة ${getSurah(target.s).name}، الآية ${formatNumber(target.a, numerals)}`;

  let headline: string;
  let note: string;
  switch (p.status.kind) {
    case 'finished':
      headline = 'ختمت القرآن، تقبّل الله منك';
      note = 'ابدأ ختمة جديدة متى شئت.';
      break;
    case 'done-today':
      headline = 'أتممت وِرد الختمة اليوم';
      note = p.status.ahead > 0 ? `متقدّم بـ${ayahCountLabel(p.status.ahead, numerals)}` : 'على الموعد تمامًا';
      break;
    case 'on-track':
      headline = `وِرد اليوم ${targetText}`;
      note = `بقي ${ayahCountLabel(p.status.left, numerals)}`;
      break;
    case 'behind':
      headline = `وِرد اليوم ${targetText}`;
      note = `متأخّر بـ${ayahCountLabel(p.status.behind, numerals)} عن الخطة`;
      break;
  }
  const dayText =
    p.daysLeft > 0
      ? `اليوم ${formatNumber(Math.min(p.day, khatma.days), numerals)} من ${formatNumber(khatma.days, numerals)}`
      : p.status.kind === 'finished'
        ? ''
        : `انتهت المدة منذ ${dayCountLabel(p.day - khatma.days, numerals)}`;

  return (
    <Pressable
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={`خطة الختمة. ${dayText}. ${headline}. ${note}`}
      accessibilityHint="يفتح إعدادات الخطة"
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: palette.surface, borderColor: p.status.kind === 'behind' ? palette.line : palette.gold, opacity: pressed ? 0.9 : 1 },
      ]}>
      <View style={styles.top}>
        <Text style={[styles.kicker, { color: palette.goldDeep }]}>خطة الختمة</Text>
        <Text style={[styles.small, { color: palette.muted }]}>{dayText}</Text>
      </View>
      <Text style={[styles.headline, { color: palette.ink }]}>{headline}</Text>
      <View style={[styles.track, { backgroundColor: palette.line }]}>
        <View style={[styles.fill, { backgroundColor: palette.gold, width: `${Math.max(p.share * 100, p.share > 0 ? 2 : 0)}%` }]} />
      </View>
      <View style={styles.top}>
        <Text style={[styles.small, { color: p.status.kind === 'behind' ? palette.goldDeep : palette.muted }]}>{note}</Text>
        <Text style={[styles.small, { color: palette.muted }]}>{formatNumber(Math.floor(p.share * 100), numerals)}٪</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    gap: 8,
  },
  invite: {
    flexDirection: ROW,
    alignItems: 'center',
    gap: 12,
  },
  inviteText: {
    flex: 1,
    gap: 2,
  },
  top: {
    flexDirection: ROW,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    fontFamily: fonts.uiBold,
    fontSize: 14,
    alignSelf: ALIGN_START,
  },
  sub: {
    fontFamily: fonts.ui,
    fontSize: 13,
    lineHeight: 22,
    writingDirection: 'rtl',
  },
  cta: {
    fontFamily: fonts.uiBold,
    fontSize: 15,
  },
  headline: {
    fontFamily: fonts.uiBold,
    fontSize: 17,
    lineHeight: 30,
    writingDirection: 'rtl',
    alignSelf: ALIGN_START,
  },
  small: {
    fontFamily: fonts.ui,
    fontSize: 13,
    writingDirection: 'rtl',
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});
