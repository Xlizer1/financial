import type { ExpoConfig } from 'expo/config';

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

export default config;
