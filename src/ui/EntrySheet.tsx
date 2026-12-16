import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import type { Details } from '../application/ledger';
import type { Day } from '../domain/day';
import { formatDinar } from '../domain/dinar';
import { type Entry, isMoneyIn, STARTING_MONEY, usualAmounts } from '../domain/entry';
import { AmountInput } from './AmountInput';
import { CategoryPicker } from './CategoryPicker';
import { DayStepper } from './DayStepper';
import { Button, Press, Txt } from './parts';
import { Sheet } from './Sheet';
import { REGULAR, TAP_TARGET, useColors } from './theme';

/** An entry being filled in. With an id it changes that entry; without a category it asks for one. */
export type Draft = Omit<Details, 'category'> & { id?: number; category: string | null };

type Props = {
  draft: Draft;
  /** Newest first. */
  entries: Entry[];
  today: Day;
  onSave: (details: Details) => Promise<unknown>;
  onDelete: () => Promise<unknown>;
  onClose: () => void;
  pull?: SharedValue<number>;
};

export function EntrySheet({ draft, entries, today, onSave, onDelete, onClose, pull }: Props) {
  const colors = useColors();
  const [category, setCategory] = useState(draft.category);
  const [amount, setAmount] = useState(draft.amount);
  const [day, setDay] = useState(draft.day);
  const [note, setNote] = useState(draft.note);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);

  /** Runs once even if tapped twice, and keeps the sheet as it is when saving fails. */
  async function attempt(action: () => Promise<unknown>) {
    if (busy.current) return;
    busy.current = true;
    setFailed(false);
    await action().catch(() => setFailed(true));
    busy.current = false;
  }

  if (category === null) {
    return (
      <Sheet key="picker" title="What was it for?" onClose={onClose} pull={pull}>
        <CategoryPicker entries={entries} onPick={setCategory} />
      </Sheet>
    );
  }

  const save = (value: number) => attempt(() => onSave({ category, amount: value, day, note }));
  const editing = draft.id !== undefined;
  const isStart = category === STARTING_MONEY;
  const offersUsual = !editing && !isMoneyIn(category) && draft.amount === 0;

  return (
    <Sheet
      key="amount"
      title={category}
      onClose={onClose}
      pull={pull}
      footer={
        <View style={styles.footer}>
          {failed && (
            <Txt color="alert" accessibilityLiveRegion="polite">
              That could not be saved. Nothing was lost, try again.
            </Txt>
          )}
          <View style={styles.actions}>
            {editing && !isStart && (
              <Button label="Delete" outline onPress={() => attempt(onDelete)} />
            )}
            <Button
              label={amount ? `Save ${formatDinar(amount)}` : 'Save'}
              disabled={amount === 0 && !isStart}
              onPress={() => save(amount)}
              style={styles.save}
            />
          </View>
        </View>
      }
    >
      {editing && !isStart && (
        <Press onPress={() => setCategory(null)} style={styles.change}>
          <Txt style={styles.link}>Change category</Txt>
        </Press>
      )}
      {offersUsual && (
        <View style={styles.usual}>
          {usualAmounts(entries, category).map((usual) => (
            <Press
              key={usual}
              accessibilityLabel={`Save ${formatDinar(usual)} now`}
              onPress={() => save(usual)}
              style={[styles.usualAmount, { borderColor: colors.ink }]}
            >
              <Txt size={20} bold numberOfLines={1} adjustsFontSizeToFit>
                {formatDinar(usual)}
              </Txt>
            </Press>
          ))}
        </View>
      )}
      <AmountInput
        label={offersUsual ? 'Or tap the notes you paid with' : 'How much?'}
        value={amount}
        onChange={setAmount}
      />
      {!isStart && (
        <DayStepper
          day={day}
          today={today}
          earliest={entries.at(-1)?.day ?? today}
          onChange={setDay}
        />
      )}
      <View>
        <Txt color="soft">Note (optional)</Txt>
        <TextInput
          accessibilityLabel="Note"
          value={note}
          onChangeText={setNote}
          maxLength={80}
          selectionColor={colors.ink}
          style={[styles.note, { color: colors.ink, borderColor: colors.line }]}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  usual: { flexDirection: 'row', gap: 8 },
  usualAmount: {
    flex: 1,
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderRadius: 4,
  },
  change: { alignSelf: 'flex-start', minHeight: TAP_TARGET, justifyContent: 'center' },
  link: { textDecorationLine: 'underline' },
  note: {
    minHeight: TAP_TARGET,
    padding: 0,
    borderBottomWidth: 1.5,
    fontFamily: REGULAR,
    fontSize: 16,
    includeFontPadding: false,
  },
  footer: { gap: 12 },
  actions: { flexDirection: 'row', gap: 12 },
  save: { flex: 1 },
});
