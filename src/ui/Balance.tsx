import { StyleSheet, View } from 'react-native';

import type { Day } from '../domain/day';
import { formatDinar } from '../domain/dinar';
import { balance, type Entry } from '../domain/entry';
import { nextPayday, perDay } from '../domain/payday';
import { shortDate } from './labels';
import { Txt } from './parts';
import { RollingNumber } from './RollingNumber';

type Props = { entries: Entry[]; today: Day; payday: number };

/** What should be in the wallet, and how far it has to go. */
export function Balance({ entries, today, payday }: Props) {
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
    </View>
  );
}

const styles = StyleSheet.create({
  below: { marginTop: 4 },
});
