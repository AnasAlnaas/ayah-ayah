import type { Numerals } from '@/utils/arabic';

import type { ReminderSetting } from './times';

/** The web build has no reminders; the setting is hidden there. */
export async function requestReminderPermission(): Promise<boolean> {
  return false;
}

export async function syncReminders(_s: ReminderSetting, _g: number, _m: boolean, _n: Numerals): Promise<void> {}
