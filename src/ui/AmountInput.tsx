import { StyleSheet, TextInput, View } from 'react-native';

import { formatDinar, MAX_AMOUNT, NOTES, parseDinar } from '../domain/dinar';
import { Press, Txt } from './parts';
import { BOLD, NOTE_COLORS, ON_NOTE, REGULAR, TAP_TARGET, useColors } from './theme';

type Props = { label: string; value: number; onChange: (amount: number) => void };

/** An amount, either typed or added up by tapping the notes. */
export function AmountInput({ label, value, onChange }: Props) {
  const colors = useColors();
  return (
    <View style={styles.group}>
      <View>
        <Txt color="soft">{label}</Txt>
        <View style={[styles.field, { borderColor: colors.ink }]}>
          <TextInput
            testID="amount"
            accessibilityLabel={label}
            inputMode="numeric"
            value={value ? formatDinar(value) : ''}
            onChangeText={(text) => onChange(parseDinar(text))}
            placeholder="0"
            placeholderTextColor={colors.soft}
            selectionColor={colors.ink}
            maxLength={14}
            maxFontSizeMultiplier={1.4}
            style={[styles.input, { color: colors.ink, fontFamily: value ? BOLD : REGULAR }]}
          />
          {value > 0 && (
            <Press onPress={() => onChange(0)} style={styles.clear}>
              <Txt>Clear</Txt>
            </Press>
          )}
        </View>
      </View>
      <View style={styles.notes}>
        {NOTES.map((note) => (
          <Press
            key={note}
            accessibilityLabel={`Add ${formatDinar(note)}`}
            onPress={() => onChange(Math.min(value + note, MAX_AMOUNT))}
            style={[styles.note, { backgroundColor: NOTE_COLORS[note], borderColor: colors.line }]}
          >
            <Txt bold maxFontSizeMultiplier={1.4} style={styles.noteText}>
              {formatDinar(note)}
            </Txt>
          </Press>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 16 },
  field: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1.5 },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 56,
    padding: 0,
    fontSize: 32,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  },
  clear: { minHeight: TAP_TARGET, justifyContent: 'center', paddingHorizontal: 8 },
  notes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  // Shaped like the notes: about twice as wide as they are tall.
  note: {
    flexGrow: 1,
    flexBasis: '22%',
    minHeight: TAP_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 3,
    borderWidth: StyleSheet.hairlineWidth,
  },
  noteText: { color: ON_NOTE },
});
