/** A plan to finish the Qur'an in a set number of days. */
export type Khatma = {
  /** Local day number the plan started (see dayNumber) */
  day0: number;
  days: number;
  /**
   * Where reading started, as a share of the whole Qur'an (0 = al-Fatiha). A share
   * rather than an ayah index, so the plan survives switching riwayah.
   */
  startShare: number;
};

export const KHATMA_LENGTHS = [7, 15, 30, 60, 365];

export type KhatmaStatus =
  | { kind: 'finished' }
  /** Today's portion is read; `ahead` ayahs past it */
  | { kind: 'done-today'; ahead: number }
  /** Today's portion is still open but the plan isn't behind */
  | { kind: 'on-track'; left: number }
  /** Behind: `behind` ayahs short of where yesterday's portion ended */
  | { kind: 'behind'; behind: number; left: number };

export type KhatmaProgress = {
  /** 1-based day of the plan; can pass `days` when overdue */
  day: number;
  daysLeft: number;
  /** Global index of the last ayah of today's portion */
  target: number;
  /** Share of the plan read, 0–1 */
  share: number;
  status: KhatmaStatus;
};

/**
 * Where the plan stands. `reached` is the global index of the ayah being read:
 * everything up to and including it counts as read. Each day's portion is an
 * equal slice of what the plan covers, so a day missed shows as behind and a
 * day read ahead shows as ahead.
 */
export function khatmaProgress(k: Khatma, reached: number, total: number, today: number): KhatmaProgress {
  const start = Math.min(Math.max(Math.round(k.startShare * total), 0), total - 1);
  const span = total - start;
  const day = Math.max(1, today - k.day0 + 1);
  const endOfDay = (d: number) => start + Math.ceil((span * Math.min(d, k.days)) / k.days); // exclusive
  const read = Math.max(0, reached + 1 - start);
  const share = Math.min(1, read / span);
  const target = endOfDay(day) - 1;
  const daysLeft = Math.max(0, k.days - day + 1);

  let status: KhatmaStatus;
  if (reached >= total - 1) status = { kind: 'finished' };
  else if (reached >= target) status = { kind: 'done-today', ahead: reached - target };
  else if (reached + 1 >= endOfDay(day - 1)) status = { kind: 'on-track', left: target - reached };
  else status = { kind: 'behind', behind: endOfDay(day - 1) - (reached + 1), left: target - reached };

  return { day, daysLeft, target, share, status };
}
