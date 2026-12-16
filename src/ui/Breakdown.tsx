import { StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { categoryTotals, type CategoryTotal, type Cycle } from '../domain/cycle';
import { formatDinar } from '../domain/dinar';
import { UNKNOWN } from '../domain/entry';
import { shortDate } from './labels';
import { FADE, GLIDE, REFLOW } from './motion';
import { ArrowButton, Txt } from './parts';
import { useColors } from './theme';

type Props = {
  cycle: Cycle;
  /** Missing when there is no older or newer cycle. */
  onOlder?: () => void;
  onNewer?: () => void;
};

/** Where the money of one cycle went, biggest first. */
export function Breakdown({ cycle, onOlder, onNewer }: Props) {
  const totals = categoryTotals(cycle.entries);
  const spent = totals.reduce((sum, { total }) => sum + total, 0);
  const period = cycle.to
    ? `from ${shortDate(cycle.from)} to ${shortDate(cycle.to)}`
    : `since ${shortDate(cycle.from)}`;

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <View style={styles.shrink}>
          <Txt size={20} bold accessibilityRole="header">
            Where it went
          </Txt>
          <Txt color="soft">
            {spent || cycle.to
              ? `${formatDinar(spent)} ${period}`
              : 'Nothing yet. Tap below when you pay for something.'}
          </Txt>
        </View>
        {(onOlder || onNewer) && (
          <View style={styles.arrows}>
            <ArrowButton label="Earlier salary" sign="‹" onPress={onOlder} />
            <ArrowButton label="Later salary" sign="›" onPress={onNewer} />
          </View>
        )}
      </View>
      {totals.map((row) => (
        <Row key={row.category} row={row} share={row.total / (totals[0]?.total ?? 1)} />
      ))}
    </View>
  );
}

function Row({ row: { category, total, count }, share }: { row: CategoryTotal; share: number }) {
  const colors = useColors();
  const times = count === 1 ? 'once' : `${count} times`;
  const grow = useAnimatedStyle(() => ({ width: withSpring(`${share * 100}%`, GLIDE) }));

  return (
    <Animated.View
      accessible
      accessibilityLabel={`${category}, ${times}, ${formatDinar(total)}`}
      layout={REFLOW}
      entering={FadeIn.duration(FADE)}
      exiting={FadeOut.duration(FADE)}
      style={styles.row}
    >
      <View style={styles.rowText}>
        <Txt bold style={styles.shrink}>
          {category} <Txt color="soft">{times}</Txt>
        </Txt>
        <Txt bold>{formatDinar(total)}</Txt>
      </View>
      <Animated.View
        style={[
          styles.bar,
          { borderColor: colors.ink },
          // Hollow, because nobody knows what filled it.
          category !== UNKNOWN && { backgroundColor: colors.ink },
          grow,
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 16 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrows: { flexDirection: 'row' },
  row: { gap: 6 },
  rowText: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  shrink: { flexShrink: 1 },
  bar: { height: 12, minWidth: 4, borderWidth: 1.5, borderRadius: 2 },
});
