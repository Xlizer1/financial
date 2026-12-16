import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';

import { formatDinar } from '../domain/dinar';
import type { Entry } from '../domain/entry';
import { FADE, GLIDE } from './motion';
import { Press, Txt } from './parts';
import { GUTTER, TAP_TARGET } from './theme';

type Props = {
  entry: Entry;
  /** Just added, so it arrives with an animation. */
  isNew: boolean;
  onPress: () => void;
};

export function EntryRow({ entry: { category, note, amount }, isNew, onPress }: Props) {
  const shown = amount > 0 ? `+${formatDinar(amount)}` : formatDinar(-amount);
  return (
    <Animated.View
      entering={
        isNew
          ? FadeInDown.springify().duration(GLIDE.duration).dampingRatio(GLIDE.dampingRatio)
          : undefined
      }
      exiting={FadeOut.duration(FADE)}
    >
      <Press
        accessibilityLabel={[category, note, shown].filter(Boolean).join(', ')}
        accessibilityHint="Opens it to change or delete"
        onPress={onPress}
        style={styles.row}
      >
        <View style={styles.name}>
          <Txt>{category}</Txt>
          {note !== '' && (
            <Txt size={14} color="soft">
              {note}
            </Txt>
          )}
        </View>
        <Txt>{shown}</Txt>
      </Press>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: TAP_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 8,
    paddingHorizontal: GUTTER,
  },
  name: { flexShrink: 1 },
});
