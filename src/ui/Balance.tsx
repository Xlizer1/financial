import { StyleSheet, View } from 'react-native';

import type { Day } from '../domain/day';
import { formatDinar } from '../domain/dinar';
import { balance, type Entry } from '../domain/entry';
import { nextPayday, perDay, salaryDue } from '../domain/payday';
import { dayLabel, shortDate } from './labels';
import { Button, Press, Txt } from './parts';
import { RollingNumber } from './RollingNumber';
import { TAP_TARGET } from './theme';

type Props = {
  entries: Entry[];
  today: Day;
  payday: number;
  lastCount: Day | null;
  onCount: () => void;
  onSalary: () => void;
  onChangePayday: () => void;
};

/** What should be in the wallet, and how far it has to go. */
export function Balance(props: Props) {
  const { entries, today, payday, lastCount, onCount, onSalary, onChangePayday } = props;
  const left = balance(entries);
  const due = salaryDue(entries, today, payday);

  return (
    <View>
      <Txt color="soft">You should have</Txt>
      <RollingNumber value={left} color={left < 0 ? 'alert' : 'ink'} />
      {left < 0 && <Txt style={styles.below}>You logged more than you had. Count to fix it.</Txt>}
      {due && <Button label="Salary arrived" onPress={onSalary} style={styles.salary} />}
      {!due && left >= 0 && (
        <Press
          accessibilityHint="Changes your payday"
          onPress={onChangePayday}
          style={styles.daily}
        >
          <Txt>
            {formatDinar(perDay(entries, today, payday))} a day until{' '}
            <Txt style={styles.link}>{shortDate(nextPayday(entries, today, payday))}</Txt>
          </Txt>
        </Press>
      )}
      <View style={styles.count}>
        <Button label="Count my money" outline={due || lastCount === today} onPress={onCount} />
        {lastCount && (
          <Txt size={14} color="soft">
            Last count: {dayLabel(lastCount, today).toLowerCase()}
          </Txt>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  below: { marginTop: 8 },
  daily: { alignSelf: 'flex-start', minHeight: TAP_TARGET, justifyContent: 'center' },
  link: { textDecorationLine: 'underline' },
  salary: { marginTop: 16 },
  // With large text the last count moves below the button.
  count: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 16,
    rowGap: 8,
    marginTop: 12,
  },
});
