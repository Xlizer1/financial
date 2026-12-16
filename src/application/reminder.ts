export const REMINDER_TIME = { hour: 21, minute: 30 };

/** The nightly nudge to count your money. */
export interface Reminder {
  /** Schedules it if the phone allows that, without asking. Tells whether it is on. */
  resume(): Promise<boolean>;
  /** Asks for permission first. */
  turnOn(): Promise<boolean>;
  /** Also calls back when tapping the reminder is what opened the app. Returns how to stop listening. */
  onTapped(listener: () => void): () => void;
}
