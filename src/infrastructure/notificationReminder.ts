import {
  addNotificationResponseReceivedListener,
  AndroidImportance,
  clearLastNotificationResponse,
  getLastNotificationResponse,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';
import { Linking } from 'react-native';

import { type Reminder, REMINDER_TIME } from '../application/reminder';

const ID = 'nightly-count';
const CHANNEL = 'nightly-count';

// The fixed identifier makes scheduling it again replace it instead of adding a second one.
async function schedule() {
  await scheduleNotificationAsync({
    identifier: ID,
    content: {
      title: 'Count your money',
      body: 'If something is missing, tonight is when you still remember it.',
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      channelId: CHANNEL,
      ...REMINDER_TIME,
    },
  });
  return true;
}

// Android only shows the permission question once a channel exists.
const createChannel = () =>
  setNotificationChannelAsync(CHANNEL, {
    name: 'Nightly count',
    importance: AndroidImportance.HIGH,
  });

export const notificationReminder: Reminder = {
  async resume() {
    await createChannel();
    const { granted } = await getPermissionsAsync();
    return granted && schedule();
  },

  async turnOn() {
    await createChannel();
    const { granted, canAskAgain } = await requestPermissionsAsync();
    if (granted) return schedule();
    if (!canAskAgain) await Linking.openSettings();
    return false;
  },

  onTapped(listener) {
    const handle = () => {
      clearLastNotificationResponse();
      listener();
    };
    if (getLastNotificationResponse()) handle();
    const subscription = addNotificationResponseReceivedListener(handle);
    return () => subscription.remove();
  },
};
