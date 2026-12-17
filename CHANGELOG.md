# Changelog

Versions follow [semantic versioning](https://semver.org). `package.json` holds the version; Android's version code is calculated from it.

## 1.0.1

- Fixed: a quick pull on a sheet could be ignored when the phone stuttered.

## 1.0.0

The first version to use every day.

- Log spending in two taps, or by tapping the notes you paid with.
- Count your money at night. Missing money gets a category, or is logged as "Don't know".
- See where each salary went, and what you can spend per day until the next one.
- A reminder every night at 21:30.

## 0.10.0

- Fixed: opening the count from the reminder showed no sheet.
- Fixed: the keyboard covered the Start button.
- Fixed: about 1 in 100 launches could crash on Android 14 and later.
- The reminder comes at 21:30 sharp, and the app asks for fewer permissions.
- Every main flow is tested on an Android emulator.

## 0.9.1

- Sheets can be pulled down from anywhere, not only from the top.

## 0.9.0

- The app has its logo, and a launch screen that fades into home.

## 0.8.0

- A reminder every night at 21:30 that opens the count.

## 0.7.0

- On payday the app asks for your salary, filled in from last time, and starts a new cycle.
- Look back at where the money of earlier salaries went. Tap the date to change payday.

## 0.6.0

- Count your money: whatever is missing gets a category, or is logged as "Don't know".

## 0.5.0

- Log spending in two taps, or by tapping the notes you paid with.
- Change, delete and undo entries, log for an earlier day, and make your own categories.
- Sheets follow your finger; digits, bars and rows animate.

## 0.4.0

- First open asks for your money and payday.
- Home shows the balance, the daily amount, where the money went and every entry.

## 0.3.0

- Entries are stored on the phone in SQLite.
- The nightly count logs any difference.

## 0.2.0

- The rules: balance, categories, salary cycles, payday and the daily amount.

## 0.1.0

- Project setup: Expo, TypeScript, lint rules for the layers, tests on every push.
