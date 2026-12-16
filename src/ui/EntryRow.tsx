import { StyleSheet, View } from 'react-native';

import { formatDinar } from '../domain/dinar';
import type { Entry } from '../domain/entry';
import { Txt } from './parts';
import { GUTTER, TAP_TARGET } from './theme';

export function EntryRow({ entry: { category, note, amount } }: { entry: Entry }) {
  return (
    <View style={styles.row}>
      <View style={styles.name}>
        <Txt>{category}</Txt>
        {note !== '' && (
          <Txt size={14} color="soft">
            {note}
          </Txt>
        )}
      </View>
      <Txt>{amount > 0 ? `+${formatDinar(amount)}` : formatDinar(-amount)}</Txt>
    </View>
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
