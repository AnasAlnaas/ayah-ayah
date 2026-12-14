import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

import type { Numerals } from '@/utils/arabic';

import { reminderBody, reminderDates, type ReminderSetting } from './times';

const CHANNEL = 'daily-reminder';

// Shown as a banner if it fires while the app is open, which is rare but possible.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

let channelReady: Promise<unknown> | null = null;
function ensureChannel() {
  channelReady ??= Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'تذكير الوِرد اليومي',
    importance: AndroidImportance.DEFAULT,
  }).catch(() => null);
  return channelReady;
}

/** Asks once; returns whether reminders can be shown. */
export async function requestReminderPermission(): Promise<boolean> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

let queue = Promise.resolve();

/**
 * Replaces the queued reminders with the next few days'. Runs one at a time so quick
 * changes (stepping the time) can't leave two sets behind.
 */
export function syncReminders(setting: ReminderSetting, goal: number, metToday: boolean, numerals: Numerals): Promise<void> {
  queue = queue
    .then(async () => {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (!setting.on) return;
      if (!(await Notifications.getPermissionsAsync()).granted) return;
      await ensureChannel();
      for (const date of reminderDates(new Date(), setting.hour, setting.minute, metToday)) {
        await Notifications.scheduleNotificationAsync({
          content: { title: 'آية آية', body: reminderBody(goal, date, numerals) },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
        });
      }
    })
    .catch(() => {});
  return queue;
}
