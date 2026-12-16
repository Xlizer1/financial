import { StyleSheet, View } from 'react-native';

import type { Day } from '../domain/day';
import { formatDinar } from '../domain/dinar';
import { balance, type Entry } from '../domain/entry';
import { nextPayday, perDay } from '../domain/payday';
import { dayLabel, shortDate } from './labels';
import { Button, Txt } from './parts';
import { RollingNumber } from './RollingNumber';

type Props = {
  entries: Entry[];
  today: Day;
  payday: number;
  lastCount: Day | null;
  onCount: () => void;
};

/** What should be in the wallet, and how far it has to go. */
export function Balance({ entries, today, payday, lastCount, onCount }: Props) {
  const left = balance(entries);
  return (
    <View>
      <Txt color="soft">You should have</Txt>
      <RollingNumber value={left} color={left < 0 ? 'alert' : 'ink'} />
      <View style={styles.below}>
        {left < 0 ? (
          <Txt>You logged more than you had.</Txt>
        ) : (
          <Txt>
            {formatDinar(perDay(entries, today, payday))} a day until{' '}
            {shortDate(nextPayday(entries, today, payday))}
          </Txt>
        )}
      </View>
      <View style={styles.count}>
        <Button label="Count my money" outline={lastCount === today} onPress={onCount} />
        {lastCount && (
          <Txt size={14} color="soft" style={styles.lastCount}>
            Last count: {dayLabel(lastCount, today).toLowerCase()}
          </Txt>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  below: { marginTop: 4 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 24 },
  lastCount: { flex: 1 },
});
