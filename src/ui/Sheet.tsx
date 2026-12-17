import { type ReactNode, useEffect, useState } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, {
  FadeIn,
  FadeOut,
  type SharedValue,
  SlideOutDown,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { FADE, GLIDE } from './motion';
import { Press, Txt } from './parts';
import { GUTTER, TAP_TARGET, useColors } from './theme';

const FLICK_SPEED = 700;
const HEADER_HEIGHT = 69;

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Stays visible below the scrolling part, above the keyboard. */
  footer?: ReactNode;
  /** How far the sheet is pulled down, from 0 to 1, for whatever lies behind it. */
  pull?: SharedValue<number>;
  /** Another sheet lies on top, so screen readers should skip this one. */
  covered?: boolean;
};

/** Makes a screen step back while a sheet is open, and come forward as the sheet is pulled down. */
export function useStepBack(sheetOpen: boolean) {
  const pull = useSharedValue(0);
  const depth = useDerivedValue(() => withSpring(sheetOpen ? 1 : 0, GLIDE));

  useEffect(() => {
    if (sheetOpen) pull.set(0);
  }, [sheetOpen, pull]);

  const stepBack = useAnimatedStyle(() => {
    const amount = depth.get() * (1 - pull.get());
    return {
      borderRadius: 28 * amount,
      transform: [{ translateY: 10 * amount }, { scale: 1 - 0.07 * amount }],
    };
  });
  return { pull, stepBack };
}

/** Slides up from below, follows the finger, and closes when flicked or pulled down. */
export function Sheet({ title, onClose, children, footer, pull, covered }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const keyboard = useReanimatedKeyboardAnimation();
  const height = useSharedValue(windowHeight);
  // How far below its resting place the sheet is: it starts off screen and springs up.
  const offset = useSharedValue(windowHeight);
  const grabbedAt = useSharedValue(0);
  const touchedAt = useSharedValue(0);
  const [room, setRoom] = useState(0);
  const [content, setContent] = useState(0);
  const scrolls = content > room + 1;

  useEffect(() => offset.set(withSpring(0, GLIDE)), [offset]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  const pan = usePanGesture({
    activeOffsetY: 8,
    // Pull anywhere, except when that would fight with scrolling: then only the header counts.
    hitSlop: scrolls ? { top: 0, height: HEADER_HEIGHT } : undefined,
    onBegin: ({ absoluteY }) => {
      'worklet';
      touchedAt.set(absoluteY);
    },
    // Taking hold of it also works while it is still moving.
    onActivate: () => {
      'worklet';
      grabbedAt.set(offset.get());
    },
    onUpdate: ({ translationY }) => {
      'worklet';
      const position = grabbedAt.get() + translationY;
      // Pulling up meets resistance instead of a hard stop.
      offset.set(position > 0 ? position : position / 8);
      pull?.set(Math.max(0, position) / height.get());
    },
    onDeactivate: ({ velocityY, absoluteY }) => {
      'worklet';
      // Measured from touching down: translationY starts late when frames were dropped, and a quick
      // pull would then look too short.
      const pulled = grabbedAt.get() + absoluteY - touchedAt.get();
      if (velocityY > FLICK_SPEED || pulled > height.get() / 3) {
        scheduleOnRN(onClose);
      } else {
        offset.set(withSpring(0, { ...GLIDE, velocity: velocityY }));
        pull?.set(withSpring(0, GLIDE));
      }
    },
  });

  // The footer already leaves room for the navigation bar, which the keyboard covers.
  const aboveKeyboard = useAnimatedStyle(() => ({
    paddingBottom: Math.max(0, -keyboard.height.get() - insets.bottom * keyboard.progress.get()),
  }));
  const position = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));

  const header = (
    <View style={styles.header}>
      <View style={[styles.handle, { backgroundColor: colors.line }]} />
      <View style={styles.titleRow}>
        <Txt size={20} bold accessibilityRole="header" style={styles.title}>
          {title}
        </Txt>
        <Press onPress={onClose} style={styles.cancel}>
          <Txt>Cancel</Txt>
        </Press>
      </View>
    </View>
  );

  return (
    <Animated.View
      importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
      style={[StyleSheet.absoluteFill, aboveKeyboard]}
    >
      <Animated.View
        entering={FadeIn.duration(FADE)}
        exiting={FadeOut.duration(FADE)}
        style={StyleSheet.absoluteFill}
      >
        <Pressable
          accessibilityLabel="Close"
          importantForAccessibility="no"
          onPress={onClose}
          style={styles.scrim}
        />
      </Animated.View>
      <Animated.View
        exiting={SlideOutDown.duration(FADE + 40)}
        pointerEvents="box-none"
        style={[styles.slide, { paddingTop: insets.top + GUTTER }]}
      >
        <GestureDetector gesture={pan}>
          <Animated.View
            onLayout={({ nativeEvent }) => height.set(nativeEvent.layout.height)}
            style={[styles.sheet, { backgroundColor: colors.sheet }, position]}
          >
            {header}
            <ScrollView
              onLayout={({ nativeEvent }) => setRoom(nativeEvent.layout.height)}
              onContentSizeChange={(_, size) => setContent(size)}
              scrollEnabled={scrolls}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.content}
              style={styles.scroll}
            >
              {children}
            </ScrollView>
            <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>{footer}</View>
            {/* Covers the gap when the sheet is pulled up or overshoots. */}
            <View style={[styles.below, { backgroundColor: colors.sheet }]} />
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.45)' },
  slide: { flex: 1, justifyContent: 'flex-end' },
  sheet: { flexShrink: 1, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  header: { minHeight: HEADER_HEIGHT, paddingHorizontal: GUTTER, paddingTop: 10 },
  handle: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 6 },
  title: { flex: 1 },
  cancel: { minHeight: TAP_TARGET, justifyContent: 'center' },
  scroll: { flexGrow: 0 },
  content: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 8, gap: 24 },
  footer: { paddingHorizontal: GUTTER, paddingTop: 12 },
  below: { position: 'absolute', top: '100%', left: 0, right: 0, height: 200 },
});
