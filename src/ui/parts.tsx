import type { ReactNode } from 'react';
import {
  type AccessibilityProps,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { tapFeedback } from './haptics';
import { SNAP } from './motion';
import { BOLD, type Colors, REGULAR, TAP_TARGET, useColors } from './theme';

type TxtProps = TextProps & { size?: 14 | 15 | 16 | 20 | 32; bold?: boolean; color?: keyof Colors };

export function Txt({ size = 16, bold, color = 'ink', style, ...props }: TxtProps) {
  const colors = useColors();
  return (
    <Text
      {...props}
      style={[
        styles.text,
        { fontSize: size, fontFamily: bold ? BOLD : REGULAR, color: colors[color] },
        style,
      ]}
    />
  );
}

type PressProps = AccessibilityProps & {
  onPress: () => void;
  children: ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Squeezes under the finger and springs back. */
export function Press({ onPress, style, disabled, ...props }: PressProps) {
  const pressed = useSharedValue(0);
  const squeeze = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.get() * 0.05 }],
    opacity: 1 - pressed.get() * 0.25,
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      {...props}
      disabled={disabled}
      onPressIn={() => pressed.set(withTiming(1, { duration: 70 }))}
      onPressOut={() => pressed.set(withSpring(0, SNAP))}
      onPress={() => {
        tapFeedback();
        onPress();
      }}
      style={[style, squeeze]}
    />
  );
}

type ButtonProps = Omit<PressProps, 'children'> & { label: string; outline?: boolean };

export function Button({ label, outline, disabled, style, ...props }: ButtonProps) {
  const colors = useColors();
  return (
    <Press
      {...props}
      disabled={disabled}
      style={[
        styles.button,
        { borderColor: disabled ? colors.line : colors.ink },
        !outline && { backgroundColor: disabled ? colors.line : colors.ink },
        style,
      ]}
    >
      <Txt bold color={disabled ? 'soft' : outline ? 'ink' : 'paper'} style={styles.centered}>
        {label}
      </Txt>
    </Press>
  );
}

type ArrowProps = { label: string; sign: '‹' | '›'; onPress?: () => void };

/** Steps back or forward. Disabled when there is nowhere to go. */
export function ArrowButton({ label, sign, onPress }: ArrowProps) {
  return (
    <Press
      accessibilityLabel={label}
      disabled={!onPress}
      onPress={() => onPress?.()}
      style={styles.arrow}
    >
      <Txt size={32} color={onPress ? 'ink' : 'line'}>
        {sign}
      </Txt>
    </Press>
  );
}

const styles = StyleSheet.create({
  text: { includeFontPadding: false, fontVariant: ['tabular-nums'] },
  button: {
    minHeight: TAP_TARGET,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderRadius: 4,
  },
  centered: { textAlign: 'center' },
  arrow: {
    minWidth: TAP_TARGET,
    minHeight: TAP_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
