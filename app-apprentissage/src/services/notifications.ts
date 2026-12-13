/**
 * Notifications LOCALES (aucun serveur, rien ne quitte le téléphone).
 *
 * Règles (PRODUCT.md §4.6) :
 * - 1 notification par jour maximum, à l'heure choisie ;
 * - pas de rappel aujourd'hui si l'objectif est déjà atteint ;
 * - si au moins 5 notions sont à revoir ce jour-là, le rappel devient un rappel de révision ;
 * - rappel honnête 2 jours avant la fin de l'essai gratuit.
 *
 * On reprogramme tout à chaque ouverture de l'app et après chaque leçon :
 * c'est simple, fiable et ne dépend d'aucune tâche de fond.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { getLesson } from '@/content';
import i18n from '@/i18n';
import { dayKey, fromDayKey } from '@/lib/dates';
import { dailyGoalXp } from '@/lib/gamification';
import { todayActionText } from '@/lib/plan';
import { pickMessageIndex, reminderDays, trialReminderDate } from '@/lib/reminders';
import { forecast } from '@/lib/srs';
import { useStore } from '@/store';

const supported = Platform.OS !== 'web';
const REVIEW_THRESHOLD = 5;

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!supported) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Rappels',
      // eslint-disable-next-line import/namespace -- réexport non résolu par le plugin
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Reprogramme toutes les notifications à partir de l'état actuel. */
export async function rescheduleNotifications(): Promise<void> {
  if (!supported) return;
  try {
    const permission = await Notifications.getPermissionsAsync();
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!permission.granted) return;

    const state = useStore.getState();
    const now = new Date();
    const today = dayKey(now);

    // Rappel de fin d'essai (indépendant du rappel quotidien).
    if (state.premium.trial && state.premium.expiresAt) {
      const date = trialReminderDate(new Date(state.premium.expiresAt), now);
      if (date) {
        await Notifications.scheduleNotificationAsync({
          content: { title: i18n.t('reminders.trialTitle'), body: i18n.t('reminders.trialBody') },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
        });
      }
    }

    const reminder = state.profile.reminder;
    if (!reminder) return;

    const reminderToday = new Date(now);
    reminderToday.setHours(reminder.hour, reminder.minute, 0, 0);
    const goalReached = (state.progress.xpByDay[today] ?? 0) >= dailyGoalXp(state.profile.dailyMinutes);
    const days = reminderDays({ today, goalReachedToday: goalReached, reminderPassed: now >= reminderToday, days: 7 });
    const reviews = forecast(Object.values(state.progress.srs), today, 9);

    const recent = [...state.recentReminders];
    for (const day of days) {
      const date = fromDayKey(day);
      date.setHours(reminder.hour, reminder.minute, 0, 0);
      // Notions dues ce jour-là (y compris celles déjà en retard).
      const due = reviews.filter((r) => r.day <= day).reduce((sum, r) => sum + r.count, 0);
      let title: string;
      let body: string;
      if (due >= REVIEW_THRESHOLD) {
        title = i18n.t('reminders.reviewTitle');
        body = i18n.t('reminders.reviewBody', { count: due });
      } else {
        const index = pickMessageIndex(recent);
        recent.push(index);
        title = i18n.t('reminders.dailyTitle');
        body = (i18n.t('reminders.daily', { returnObjects: true }) as string[])[index];
      }
      await Notifications.scheduleNotificationAsync({
        content: { title, body, data: { url: '/' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
      });
    }
    useStore.setState({ recentReminders: recent.slice(-6) });
  } catch (e) {
    if (__DEV__) console.warn('Notifications non programmées', e);
  }
}

/** Option Premium : rappel « Utilise-le aujourd'hui » à 19 h (ou dans 1 h s'il est plus tard). */
export async function scheduleUseTodayReminder(lessonId: string): Promise<boolean> {
  if (!supported || !(await requestNotificationPermission())) return false;
  const lesson = getLesson(lessonId);
  if (!lesson) return false;
  const date = new Date();
  if (date.getHours() >= 19) date.setTime(date.getTime() + 3_600_000);
  else date.setHours(19, 0, 0, 0);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: i18n.t('reminders.useTodayTitle'),
      body: i18n.t('reminders.useTodayBody', { lesson: lesson.title, action: todayActionText(lesson, useStore.getState().profile.goals) }),
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  });
  return true;
}
