import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { formatDinar } from '../domain/dinar';
import { GLIDE } from './motion';
import { BOLD, type Colors, GUTTER, useColors } from './theme';

const DIGITS = [...'0123456789'];
const SIZE = 56;
const WIDTH_PER_CHARACTER = 0.6;

type TextLook = { color: string; fontSize: number; lineHeight: number };

function Digit({ digit, look }: { digit: string; look: TextLook }) {
  const roll = useAnimatedStyle(() => ({
    transform: [{ translateY: withSpring(-Number(digit) * look.lineHeight, GLIDE) }],
  }));
  return (
    <View style={[styles.window, { height: look.lineHeight }]}>
      <Animated.View style={roll}>
        {DIGITS.map((each) => (
          <Text key={each} allowFontScaling={false} style={[styles.digit, look]}>
            {each}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

/** A large amount whose digits roll to their new value. */
export function RollingNumber({ value, color = 'ink' }: { value: number; color?: keyof Colors }) {
  const colors = useColors();
  const { width, fontScale } = useWindowDimensions();
  const characters = [...formatDinar(value)];
  const widest = (width - 2 * GUTTER) / (characters.length * WIDTH_PER_CHARACTER);
  const fontSize = Math.min(SIZE * Math.min(fontScale, 1.3), widest);
  const look = { color: colors[color], fontSize, lineHeight: Math.round(fontSize * 1.2) };

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={formatDinar(value)}
      style={styles.row}
    >
      {characters.map((character, index) => {
        // Keyed from the right, so thousands stay thousands when the number gets shorter.
        const key = characters.length - index;
        return /\d/.test(character) ? (
          <Digit key={key} digit={character} look={look} />
        ) : (
          <Text key={key} allowFontScaling={false} style={[styles.digit, look]}>
            {character}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  window: { overflow: 'hidden' },
  digit: { fontFamily: BOLD, fontVariant: ['tabular-nums'], includeFontPadding: false },
});
