import type { ExpoConfig } from 'expo/config';
import { AndroidConfig, withAndroidManifest } from 'expo/config-plugins';

import { version } from './package.json';

const [major = 0, minor = 0, patch = 0] = version.split('.').map(Number);
const fonts = 'node_modules/@expo-google-fonts/ibm-plex-sans';

const config: ExpoConfig = {
  name: 'Till',
  slug: 'till',
  owner: 'xlizer1',
  version,
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  platforms: ['android'],
  android: {
    // Permanent: Android treats a different package as a different app, with its own data.
    package: 'com.xlizer1.till',
    versionCode: major * 10000 + minor * 100 + patch,
    // For a reminder at 21:30 sharp. Google Play only allows USE_EXACT_ALARM for alarm and calendar
    // apps, so remove it before publishing there; the reminder then comes a few minutes late.
    permissions: ['android.permission.SCHEDULE_EXACT_ALARM', 'android.permission.USE_EXACT_ALARM'],
    blockedPermissions: [
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
    ],
    adaptiveIcon: {
      backgroundColor: '#EEF1EC',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  extra: { eas: { projectId: 'c1bdd5a3-5911-465c-988a-adeffa117024' } },
  plugins: [
    'expo-sqlite',
    ['expo-notifications', { icon: './assets/notification-icon.png', color: '#16241D' }],
    [
      'expo-splash-screen',
      {
        image: './assets/splash.png',
        imageWidth: 288,
        backgroundColor: '#EEF1EC',
        dark: { image: './assets/splash-dark.png', backgroundColor: '#101713' },
      },
    ],
    'expo-status-bar',
    'expo-system-ui',
    [
      'expo-font',
      {
        fonts: [
          `${fonts}/400Regular/IBMPlexSans_400Regular.ttf`,
          `${fonts}/600SemiBold/IBMPlexSans_600SemiBold.ttf`,
        ],
      },
    ],
  ],
};

// Android 14 and later turn GWP-ASan, a memory checker, on for about 1% of app launches. It reads past
// the end of the stacks that Hermes makes for itself, which crashes the app.
export default withAndroidManifest(config, (mod) => {
  const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
  Object.assign(app.$, { 'android:gwpAsanMode': 'never' });
  return mod;
});
