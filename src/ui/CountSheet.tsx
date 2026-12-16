import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

import { formatDinar } from '../domain/dinar';
import { balance, type Entry } from '../domain/entry';
import { AmountInput } from './AmountInput';
import { CategoryTiles } from './CategoryTiles';
import { successFeedback } from './haptics';
import { Button, Txt } from './parts';
import { RollingNumber } from './RollingNumber';
import { Sheet } from './Sheet';

type Props = {
  entries: Entry[];
  /** Opens the entry sheet for part of what is missing. */
  onExplain: (category: string | null, missing: number) => void;
  /** Logs whatever still differs and closes. */
  onSettle: (counted: number) => Promise<unknown>;
  onClose: () => void;
  pull?: SharedValue<number>;
  covered: boolean;
};

/** First asks what you really have, then what happened to the difference. */
export function CountSheet({ entries, onExplain, onSettle, onClose, pull, covered }: Props) {
  const [amount, setAmount] = useState(0);
  const [counted, setCounted] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const missing = counted === null ? null : balance(entries) - counted;

  useEffect(() => {
    if (missing === 0) successFeedback();
  }, [missing]);

  if (counted === null || missing === null) {
    return (
      <Sheet
        key="question"
        title="Count your money"
        onClose={onClose}
        pull={pull}
        footer={<Button label="Check" onPress={() => setCounted(amount)} />}
      >
        <AmountInput label="Cash and card together" value={amount} onChange={setAmount} />
      </Sheet>
    );
  }

  const settle = () => {
    setFailed(false);
    onSettle(counted).catch(() => setFailed(true));
  };
  const outcome =
    missing === 0
      ? { title: 'All accounted for', action: 'Done' }
      : missing > 0
        ? { title: 'Missing', action: `I don't know, log ${formatDinar(missing)}` }
        : { title: 'More than expected', action: `Log ${formatDinar(-missing)} as money in` };

  return (
    <Sheet
      key="answer"
      title={outcome.title}
      onClose={onClose}
      pull={pull}
      covered={covered}
      footer={
        <View style={styles.footer}>
          {failed && (
            <Txt color="alert" accessibilityLiveRegion="polite">
              That could not be saved. Try again.
            </Txt>
          )}
          <Button label="Count again" outline onPress={() => setCounted(null)} />
          <Button label={outcome.action} onPress={settle} />
        </View>
      }
    >
      <View style={styles.result}>
        <RollingNumber
          value={missing === 0 ? counted : Math.abs(missing)}
          color={missing > 0 ? 'alert' : 'ink'}
        />
        {missing > 0 && (
          <>
            <Txt>What was it? Add what you remember.</Txt>
            <CategoryTiles onPick={(category) => onExplain(category, missing)} />
          </>
        )}
        {missing < 0 && <Txt>Money came in, or something was logged twice.</Txt>}
        {missing === 0 && <Txt>Everything you spent is logged.</Txt>}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  result: { gap: 16 },
  footer: { gap: 12 },
});
