import { AndroidHaptics, performAndroidHapticsAsync } from 'expo-haptics';

// A phone without a vibration motor is no reason to fail.
const play = (type: AndroidHaptics) => void performAndroidHapticsAsync(type).catch(() => {});

export const tapFeedback = () => play(AndroidHaptics.Virtual_Key);
export const successFeedback = () => play(AndroidHaptics.Confirm);
