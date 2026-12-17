<img src="assets/logo.svg" width="96" alt="A till drawer with three notes and one empty slot">

# Till

An Android app that shows where your money goes.

- **Log spending in two taps.** Pick a category, then one of your usual amounts. Or tap the notes you paid with.
- **Count every night.** A reminder at 21:30 asks what you really have. Whatever is missing gets a category, or is logged as "Don't know", so nothing disappears unnoticed.
- **Follow your salary.** Each salary starts a new cycle, and the app shows what you can spend per day until the next one.

Everything stays on the phone. There is no account and no server.

## Install

Open the [latest release](https://github.com/Xlizer1/financial/releases/latest) on your phone, download the APK and open it. Android asks once to allow installs from your browser.

## Develop

```sh
npm ci
npm start          # opens in Expo Go
npm run check      # types, lint, unit and integration tests
```

Dependencies point inward, and lint fails when they don't:

| Folder | Holds |
|---|---|
| `src/domain` | The rules: dinars, days, categories, cycles, payday. Pure functions. |
| `src/application` | What the app can do, and the interfaces it needs from the phone |
| `src/infrastructure` | Those interfaces on SQLite and Android notifications |
| `src/ui` | Screens, sheets and motion |
| `App.tsx` | Connects them |

| Tests | Where |
|---|---|
| Unit | Next to the code in `src/domain` |
| Integration | `tests/integration`: the whole app on a real SQLite database |
| End-to-end | `tests/e2e`: the release APK on an Android emulator, with its clock set to payday and 21:30 |

## Release

1. Raise `version` in `package.json` and describe it in `CHANGELOG.md`.
2. Merge to `main`, then tag it: `git tag v1.2.3 && git push origin v1.2.3`.

GitHub builds the signed APK, runs the end-to-end tests and publishes the release.

Every version must be signed with the same key, or Android refuses to update the installed app. The key is in the repository secrets `SIGNING_KEYSTORE` and `SIGNING_PASSWORD`, and in the Expo project.

When the database changes, add a step to `MIGRATIONS` in `src/infrastructure/sqliteLedgerStore.ts` and leave the earlier ones alone.
