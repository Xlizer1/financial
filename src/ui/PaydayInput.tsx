import { StyleSheet, TextInput, View } from 'react-native';

import { parseDinar } from '../domain/dinar';
import { Txt } from './parts';
import { BOLD, REGULAR, useColors } from './theme';

type Props = { value: number; onChange: (payday: number) => void };

export const isPayday = (value: number) => value >= 1 && value <= 31;

export function PaydayInput({ value, onChange }: Props) {
  const colors = useColors();
  return (
    <View>
      <Txt color="soft">What day of the month do you get paid?</Txt>
      <TextInput
        accessibilityLabel="Payday"
        inputMode="numeric"
        value={value ? String(value) : ''}
        onChangeText={(text) => onChange(parseDinar(text))}
        placeholder="1 to 31"
        placeholderTextColor={colors.soft}
        selectionColor={colors.ink}
        maxLength={2}
        maxFontSizeMultiplier={1.4}
        style={[
          styles.input,
          { color: colors.ink, borderColor: colors.ink, fontFamily: value ? BOLD : REGULAR },
        ]}
      />
      {value > 31 && (
        <Txt size={14} color="alert" accessibilityLiveRegion="polite" style={styles.error}>
          Pick a day from 1 to 31.
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 56,
    padding: 0,
    borderBottomWidth: 1.5,
    fontSize: 32,
    includeFontPadding: false,
  },
  error: { marginTop: 8 },
});
