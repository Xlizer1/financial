import { StyleSheet, View } from 'react-native';

import { addDays, type Day } from '../domain/day';
import { dayLabel } from './labels';
import { ArrowButton, Txt } from './parts';

type Props = { day: Day; today: Day; earliest: Day; onChange: (day: Day) => void };

export function DayStepper({ day, today, earliest, onChange }: Props) {
  return (
    <View style={styles.row}>
      <ArrowButton
        label="Day before"
        sign="‹"
        onPress={day > earliest ? () => onChange(addDays(day, -1)) : undefined}
      />
      <Txt accessibilityLiveRegion="polite" style={styles.day}>
        {dayLabel(day, today)}
      </Txt>
      <ArrowButton
        label="Day after"
        sign="›"
        onPress={day < today ? () => onChange(addDays(day, 1)) : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  day: { flex: 1, textAlign: 'center' },
});
