module.exports = {
  projects: [
    {
      displayName: 'unit',
      preset: 'jest-expo/android',
      testMatch: ['<rootDir>/src/**/*.test.ts'],
    },
    {
      displayName: 'integration',
      preset: 'jest-expo/android',
      testMatch: ['<rootDir>/tests/integration/**/*.test.{ts,tsx}'],
      resolver: 'react-native-reanimated/jest/resolver',
      setupFilesAfterEnv: ['<rootDir>/tests/support/setup.ts'],
      moduleNameMapper: {
        '^expo-sqlite$': '<rootDir>/tests/support/expoSqlite',
        '^expo-notifications$': '<rootDir>/tests/support/expoNotifications',
      },
    },
  ],
};
