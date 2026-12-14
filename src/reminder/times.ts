import { formatNumber, type Numerals } from '@/utils/arabic';

export type ReminderSetting = { on: boolean; hour: number; minute: number };

export const DEFAULT_REMINDER: ReminderSetting = { on: false, hour: 20, minute: 0 };

/** How far ahead reminders are queued. Opening the app tops the queue up again. */
export const REMINDER_DAYS = 7;

/** Time steps in the settings stepper. */
export const REMINDER_STEP_MINUTES = 30;

/**
 * The moments to remind, one a day for the next few days. Today is skipped when its goal
 * is already met or its time has passed, so nobody is nudged for reading they've done.
 */
export function reminderDates(now: Date, hour: number, minute: number, metToday: boolean, days = REMINDER_DAYS): Date[] {
  const out: Date[] = [];
  for (let i = 0; i < days + 1 && out.length < days; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hour, minute, 0, 0);
    if (i === 0 && (metToday || d.getTime() <= now.getTime())) continue;
    out.push(d);
  }
  return out;
}

/** Moves the time by whole steps and wraps around midnight. */
export function stepTime(hour: number, minute: number, steps: number): { hour: number; minute: number } {
  const total = (((hour * 60 + minute + steps * REMINDER_STEP_MINUTES) % 1440) + 1440) % 1440;
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

/** 8:30 م — a 12-hour clock with ص/م, as most Arabic phones show it. */
export function formatTime(hour: number, minute: number, numerals: Numerals = 'arabic'): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const mm = formatNumber(minute, numerals).padStart(2, numerals === 'arabic' ? '٠' : '0');
  return `${formatNumber(h12, numerals)}:${mm} ${hour < 12 ? 'ص' : 'م'}`;
}

const BODIES = [
  'وِردك اليوم {goal} آية. افتح المصحف من حيث توقفت.',
  'لم تُكمل وِردك اليوم بعد: {goal} آية تنتظرك.',
  '{goal} آية، دقائق قليلة. ابدأ من حيث توقفت.',
];

/** A short message for each day, varied so it doesn't read like a machine. */
export function reminderBody(goal: number, date: Date, numerals: Numerals = 'arabic'): string {
  return BODIES[date.getDate() % BODIES.length].replace('{goal}', formatNumber(goal, numerals));
}
