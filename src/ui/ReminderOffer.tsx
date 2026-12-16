import { StyleSheet, View } from 'react-native';

import { REMINDER_TIME } from '../application/reminder';
import { Button, Txt } from './parts';
import { useColors } from './theme';

const { hour, minute } = REMINDER_TIME;
const time = `${hour}:${String(minute).padStart(2, '0')}`;

export function ReminderOffer({ onAccept }: { onAccept: () => void }) {
  const colors = useColors();
  return (
    <View style={[styles.offer, { borderColor: colors.line }]}>
      <Txt>The night reminder is off. Money you forget to log is hard to trace later.</Txt>
      <Button label={`Remind me at ${time}`} outline onPress={onAccept} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  offer: { gap: 12, padding: 16, borderWidth: 1, borderRadius: 4 },
  button: { alignSelf: 'flex-start' },
});
