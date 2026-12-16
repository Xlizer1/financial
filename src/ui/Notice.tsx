import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { FADE, GLIDE } from './motion';
import { Press, Txt } from './parts';
import { TAP_TARGET, useColors } from './theme';

const VISIBLE_MS = 6_000;

export type NoticeContent = { id: number; text: string; undo?: () => void };

type Props = { notice: NoticeContent; onGone: () => void };

/** Says what just happened, with a way back. */
export function Notice({ notice, onGone }: Props) {
  const colors = useColors();
  useEffect(() => {
    const timer = setTimeout(onGone, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice.id, onGone]);

  return (
    <Animated.View
      entering={FadeInDown.springify().duration(GLIDE.duration).dampingRatio(GLIDE.dampingRatio)}
      exiting={FadeOutDown.duration(FADE)}
      accessibilityLiveRegion="polite"
      style={[styles.notice, { backgroundColor: colors.ink }]}
    >
      <Txt color="paper" style={styles.text}>
        {notice.text}
      </Txt>
      {notice.undo && (
        <Press onPress={notice.undo} style={styles.undo}>
          <Txt bold color="paper">
            Undo
          </Txt>
        </Press>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TAP_TARGET,
    paddingLeft: 16,
    borderRadius: 4,
  },
  text: { flex: 1, paddingVertical: 12 },
  undo: { minHeight: TAP_TARGET, justifyContent: 'center', paddingHorizontal: 16 },
});
