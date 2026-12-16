import { StyleSheet, View } from 'react-native';

import { addDays, type Day } from '../domain/day';
import { dayLabel } from './labels';
import { Press, Txt } from './parts';
import { TAP_TARGET } from './theme';

type Props = { day: Day; today: Day; earliest: Day; onChange: (day: Day) => void };

export function DayStepper({ day, today, earliest, onChange }: Props) {
  const step = (label: string, sign: string, to: Day) => {
    const disabled = to < earliest || to > today;
    return (
      <Press
        accessibilityLabel={label}
        disabled={disabled}
        onPress={() => onChange(to)}
        style={styles.step}
      >
        <Txt size={20} bold color={disabled ? 'line' : 'ink'}>
          {sign}
        </Txt>
      </Press>
    );
  };
  return (
    <View style={styles.row}>
      {step('Day before', '‹', addDays(day, -1))}
      <Txt accessibilityLiveRegion="polite" style={styles.day}>
        {dayLabel(day, today)}
      </Txt>
      {step('Day after', '›', addDays(day, 1))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  step: {
    minWidth: TAP_TARGET,
    minHeight: TAP_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: { flex: 1, textAlign: 'center' },
});
