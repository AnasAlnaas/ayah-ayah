import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useAppStore } from '@/store/app-store';
import { dayNumber } from '@/utils/streak';

import { syncReminders } from './schedule';

/**
 * Keeps the queued reminders in step with the app: on launch, whenever the app comes
 * back, when the setting or goal changes, and the moment today's goal is met (so
 * tonight's reminder is dropped).
 */
export function useReminderSync(): void {
  const reminder = useAppStore((s) => s.reminder);
  const goal = useAppStore((s) => s.dailyGoal);
  const numerals = useAppStore((s) => s.numerals);
  const [today, setToday] = useState(dayNumber);
  const metToday = useAppStore((s) => (s.readLog[today] ?? 0) >= s.dailyGoal);
  const [wake, setWake] = useState(0);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      setToday(dayNumber());
      setWake((n) => n + 1);
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    syncReminders(reminder, goal, metToday, numerals);
  }, [reminder, goal, metToday, numerals, wake]);
}
