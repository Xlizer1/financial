import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Details } from '../application/ledger';
import type { Reminder } from '../application/reminder';
import { cycles } from '../domain/cycle';
import { type Day, toDay } from '../domain/day';
import { formatDinar } from '../domain/dinar';
import { type Entry, SALARY } from '../domain/entry';
import { Balance } from './Balance';
import { Breakdown } from './Breakdown';
import { CategoryTiles } from './CategoryTiles';
import { CountSheet } from './CountSheet';
import { EntryRow } from './EntryRow';
import { type Draft, EntrySheet } from './EntrySheet';
import { dayLabel } from './labels';
import { GLIDE, REFLOW } from './motion';
import { Notice, type NoticeContent } from './Notice';
import { Txt } from './parts';
import { PaydaySheet } from './PaydaySheet';
import { ReminderOffer } from './ReminderOffer';
import { GUTTER, useColors } from './theme';
import type { Apply } from './useLedger';
import { useReminder } from './useReminder';

type Props = {
  entries: Entry[];
  payday: number;
  lastCount: Day | null;
  today: Day;
  apply: Apply;
  reminder: Reminder;
};
type Row = { key: string; day: Day } | { key: string; entry: Entry };

/** The entries with a heading in front of each day. */
function toRows(entries: Entry[]): Row[] {
  return entries.flatMap((entry, index) => {
    const row = { key: String(entry.id), entry };
    return entry.day === entries[index - 1]?.day
      ? [row]
      : [{ key: entry.day, day: entry.day }, row];
  });
}

const toDetails = ({ day, category, amount, note }: Entry): Details => ({
  day,
  category,
  amount: Math.abs(amount),
  note,
});

const highestId = (entries: Entry[]) => Math.max(...entries.map((entry) => entry.id));

export function HomeScreen({ entries, payday, lastCount, today, apply, reminder }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [counting, setCounting] = useState(false);
  const [changingPayday, setChangingPayday] = useState(false);
  const [notice, setNotice] = useState<NoticeContent | null>(null);
  const [dockHeight, setDockHeight] = useState(0);
  const [lastOldId] = useState(() => highestId(entries));
  const [restoredId, setRestoredId] = useState<number | null>(null);
  const all = cycles(entries);
  // Counted from the oldest, so a new salary doesn't change which one is on screen; null is the latest.
  const [fromOldest, setFromOldest] = useState<number | null>(null);
  const position = Math.min(fromOldest ?? all.length, all.length);
  const cycle = all[all.length - position]!;

  const closeDraft = useCallback(() => setDraft(null), []);
  const closeCount = useCallback(() => setCounting(false), []);
  const closePayday = useCallback(() => setChangingPayday(false), []);
  const clearNotice = useCallback(() => setNotice(null), []);

  function announce(text: string, undo?: () => Promise<unknown>) {
    setNotice({
      id: Date.now(),
      text,
      undo:
        undo &&
        (() => {
          undo().then(clearNotice, () => announce('That could not be undone.'));
        }),
    });
  }

  async function save(details: Details) {
    const before = entries.find((entry) => entry.id === draft?.id);
    const what = `${details.category} ${formatDinar(details.amount)}`;
    if (before) {
      await apply((ledger) => ledger.edit(before.id, details));
      announce(`Changed to ${what}`, () =>
        apply((ledger) => ledger.edit(before.id, toDetails(before))),
      );
    } else {
      const added = await apply((ledger) => ledger.record(details));
      announce(`${what} saved`, () => apply((ledger) => ledger.remove(added)));
      setFromOldest(null);
    }
    closeDraft();
  }

  async function remove() {
    const entry = entries.find(({ id }) => id === draft?.id);
    if (!entry) return;
    await apply((ledger) => ledger.remove(entry));
    announce(`${entry.category} ${formatDinar(Math.abs(entry.amount))} deleted`, () => {
      setRestoredId(entry.id);
      return apply((ledger) => ledger.restore(entry));
    });
    closeDraft();
  }

  async function settle(counted: number) {
    await apply((ledger) => ledger.settle(counted, toDay(new Date())));
    announce('Counted. Everything adds up.');
    closeCount();
  }

  async function savePayday(day: number) {
    await apply((ledger) => ledger.changePayday(day));
    closePayday();
  }

  // While a sheet is open, home steps back; pulling the sheet down brings it forward again.
  const pull = useSharedValue(0);
  const sheetOpen = draft !== null || counting || changingPayday;
  const depth = useDerivedValue(() => withSpring(sheetOpen ? 1 : 0, GLIDE));
  const stepBack = useAnimatedStyle(() => {
    const amount = depth.get() * (1 - pull.get());
    return {
      borderRadius: 28 * amount,
      transform: [{ translateY: 10 * amount }, { scale: 1 - 0.07 * amount }],
    };
  });

  function open(next: Draft) {
    if (!counting) pull.set(0);
    setDraft(next);
  }
  const add = (category: string | null, amount = 0) =>
    open({ category, amount, day: toDay(new Date()), note: '' });

  const addSalary = () => add(SALARY, entries.find(({ category }) => category === SALARY)?.amount);

  const openCount = useCallback(() => {
    pull.set(0);
    setCounting(true);
  }, [pull]);
  function openPayday() {
    pull.set(0);
    setChangingPayday(true);
  }

  const { isOn: reminderIsOn, turnOn: turnReminderOn } = useReminder(reminder);
  useEffect(() => reminder.onTapped(openCount), [reminder, openCount]);

  return (
    <View style={styles.stage}>
      <Animated.View
        importantForAccessibility={sheetOpen ? 'no-hide-descendants' : 'auto'}
        style={[styles.home, { backgroundColor: colors.paper }, stepBack]}
      >
        <Animated.FlatList
          data={toRows(cycle.entries)}
          keyExtractor={(row) => row.key}
          itemLayoutAnimation={REFLOW}
          ListHeaderComponent={
            <View style={[styles.header, { paddingTop: insets.top + 32 }]}>
              <Balance
                entries={entries}
                today={today}
                payday={payday}
                lastCount={lastCount}
                onCount={openCount}
                onSalary={addSalary}
                onChangePayday={openPayday}
              />
              {reminderIsOn === false && <ReminderOffer onAccept={turnReminderOn} />}
              <Breakdown
                cycle={cycle}
                onOlder={position > 1 ? () => setFromOldest(position - 1) : undefined}
                onNewer={position < all.length ? () => setFromOldest(position + 1) : undefined}
              />
            </View>
          }
          renderItem={({ item }) =>
            'entry' in item ? (
              <EntryRow
                entry={item.entry}
                isNew={item.entry.id > lastOldId || item.entry.id === restoredId}
                onPress={() => open({ id: item.entry.id, ...toDetails(item.entry) })}
              />
            ) : (
              <Txt bold accessibilityRole="header" style={styles.day}>
                {dayLabel(item.day, today)}
              </Txt>
            )
          }
          contentContainerStyle={{ paddingBottom: dockHeight + GUTTER }}
        />
        <View
          onLayout={({ nativeEvent }) => setDockHeight(nativeEvent.layout.height)}
          style={[
            styles.dock,
            {
              paddingBottom: insets.bottom + 12,
              backgroundColor: colors.paper,
              borderColor: colors.line,
            },
          ]}
        >
          {notice && <Notice notice={notice} onGone={clearNotice} />}
          <CategoryTiles onPick={add} />
        </View>
      </Animated.View>
      {counting && (
        <CountSheet
          entries={entries}
          onExplain={add}
          onSettle={settle}
          onClose={closeCount}
          pull={pull}
          covered={draft !== null}
        />
      )}
      {changingPayday && (
        <PaydaySheet payday={payday} onSave={savePayday} onClose={closePayday} pull={pull} />
      )}
      {draft && (
        <EntrySheet
          draft={draft}
          entries={entries}
          today={today}
          onSave={save}
          onDelete={remove}
          onClose={closeDraft}
          pull={counting ? undefined : pull}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, backgroundColor: '#000000' },
  home: { flex: 1, overflow: 'hidden' },
  header: { paddingHorizontal: GUTTER, gap: 40, paddingBottom: 16 },
  day: { paddingHorizontal: GUTTER, paddingTop: 24, paddingBottom: 4 },
  dock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    gap: 12,
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
});
