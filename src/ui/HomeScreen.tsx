import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cycles } from '../domain/cycle';
import type { Day } from '../domain/day';
import type { Entry } from '../domain/entry';
import { Balance } from './Balance';
import { Breakdown } from './Breakdown';
import { EntryRow } from './EntryRow';
import { dayLabel } from './labels';
import { REFLOW } from './motion';
import { Txt } from './parts';
import { GUTTER } from './theme';

type Props = { entries: Entry[]; payday: number; today: Day };
type Row = { key: string; day: Day } | { key: string; entry: Entry };

/** The entries with a heading in front of each day. */
function toRows(entries: Entry[]): Row[] {
  return entries.flatMap((entry, index) => {
    const row = { key: String(entry.id), entry };
    return entry.day === entries[index - 1]?.day ? [row] : [{ key: entry.day, day: entry.day }, row];
  });
}

export function HomeScreen({ entries, payday, today }: Props) {
  const insets = useSafeAreaInsets();
  const cycle = cycles(entries)[0]!;

  return (
    <Animated.FlatList
      data={toRows(cycle.entries)}
      keyExtractor={(row) => row.key}
      itemLayoutAnimation={REFLOW}
      ListHeaderComponent={
        <View style={[styles.header, { paddingTop: insets.top + 32 }]}>
          <Balance entries={entries} today={today} payday={payday} />
          <Breakdown cycle={cycle} />
        </View>
      }
      renderItem={({ item }) =>
        'entry' in item ? (
          <EntryRow entry={item.entry} />
        ) : (
          <Txt bold accessibilityRole="header" style={styles.day}>
            {dayLabel(item.day, today)}
          </Txt>
        )
      }
      contentContainerStyle={{ paddingBottom: insets.bottom + GUTTER }}
    />
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: GUTTER, gap: 40, paddingBottom: 16 },
  day: { paddingHorizontal: GUTTER, paddingTop: 24, paddingBottom: 4 },
});
