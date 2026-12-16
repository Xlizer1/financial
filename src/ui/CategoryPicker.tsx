import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import {
  type Entry,
  MONEY_IN,
  resolveCategory,
  SALARY,
  spendingCategories,
} from '../domain/entry';
import { Button, Press, Txt } from './parts';
import { REGULAR, TAP_TARGET, useColors } from './theme';

type Props = { entries: Entry[]; onPick: (category: string) => void };

/** Every category, plus a field to make a new one. */
export function CategoryPicker({ entries, onPick }: Props) {
  const colors = useColors();
  const [typed, setTyped] = useState('');
  const existing = spendingCategories(entries);
  const name = resolveCategory(typed, existing);

  const choice = (category: string) => (
    <Press
      key={category}
      onPress={() => onPick(category)}
      style={[styles.choice, { borderColor: colors.line }]}
    >
      <Txt bold>{category}</Txt>
    </Press>
  );

  return (
    <>
      <View style={styles.choices}>{existing.map(choice)}</View>
      <View>
        <Txt color="soft">New category</Txt>
        <View style={styles.newRow}>
          <TextInput
            accessibilityLabel="New category"
            value={typed}
            onChangeText={setTyped}
            onSubmitEditing={() => name && onPick(name)}
            maxLength={30}
            returnKeyType="done"
            selectionColor={colors.ink}
            style={[styles.input, { color: colors.ink, borderColor: colors.ink }]}
          />
          <Button label="Use" outline disabled={!name} onPress={() => name && onPick(name)} />
        </View>
        {typed.trim() !== '' && !name && (
          <Txt size={14} color="alert" accessibilityLiveRegion="polite" style={styles.error}>
            The app uses that name itself. Pick another.
          </Txt>
        )}
      </View>
      <View style={styles.group}>
        <Txt color="soft">Got money instead?</Txt>
        <View style={styles.choices}>{[SALARY, MONEY_IN].map(choice)}</View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: {
    minHeight: TAP_TARGET,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 4,
  },
  newRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 16 },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: TAP_TARGET,
    padding: 0,
    borderBottomWidth: 1.5,
    fontFamily: REGULAR,
    fontSize: 20,
    includeFontPadding: false,
  },
  error: { marginTop: 8 },
});
