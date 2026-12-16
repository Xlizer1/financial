// Stands in for expo-notifications: a phone whose owner can refuse, and who can tap the reminder.
type Scheduled = { identifier: string; trigger: object };

export const phone = {
  granted: true,
  answer: true,
  canAskAgain: true,
  scheduled: new Map<string, Scheduled>(),
  openedBy: null as object | null,
  listeners: new Set<() => void>(),
  reset() {
    Object.assign(phone, { granted: true, answer: true, canAskAgain: true, openedBy: null });
    phone.scheduled.clear();
    phone.listeners.clear();
  },
};

export const SchedulableTriggerInputTypes = { DAILY: 'daily' };
export const AndroidImportance = { HIGH: 4 };
export const setNotificationChannelAsync = async () => null;
export const getPermissionsAsync = async () => ({ granted: phone.granted });
export async function requestPermissionsAsync() {
  phone.granted = phone.answer;
  return { granted: phone.granted, canAskAgain: phone.canAskAgain };
}
export async function scheduleNotificationAsync(request: Scheduled) {
  phone.scheduled.set(request.identifier, request);
  return request.identifier;
}
export const getLastNotificationResponse = () => phone.openedBy;
export const clearLastNotificationResponse = () => {
  phone.openedBy = null;
};
export function addNotificationResponseReceivedListener(listener: () => void) {
  phone.listeners.add(listener);
  return { remove: () => phone.listeners.delete(listener) };
}
