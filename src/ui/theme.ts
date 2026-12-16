import { useColorScheme } from 'react-native';

const light = {
  paper: '#EEF1EC',
  sheet: '#FFFFFF',
  ink: '#16241D',
  soft: '#55645B',
  line: '#C9D1C9',
  alert: '#A8321F',
};

export type Colors = typeof light;

const dark: Colors = {
  paper: '#101713',
  sheet: '#1B2520',
  ink: '#E8EEE9',
  soft: '#9DADA3',
  line: '#34423A',
  alert: '#F0907C',
};

export const useColors = () => (useColorScheme() === 'dark' ? dark : light);

/** The only colours besides ink and paper: those of the real notes. */
export const NOTE_COLORS: Record<number, string> = {
  250: '#3A6EA5',
  500: '#1F6F6B',
  1_000: '#7A5230',
  5_000: '#2B3F73',
  10_000: '#2E6B3E',
  25_000: '#A23A3A',
  50_000: '#6E4277',
};
export const ON_NOTE = '#FFFFFF';

export const REGULAR = 'IBMPlexSans_400Regular';
export const BOLD = 'IBMPlexSans_600SemiBold';

export const GUTTER = 24;
export const TAP_TARGET = 48;
