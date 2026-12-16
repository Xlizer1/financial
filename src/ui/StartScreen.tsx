import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmountInput } from './AmountInput';
import { Button, Txt } from './parts';
import { isPayday, PaydayInput } from './PaydayInput';
import { GUTTER } from './theme';

type Props = { onStart: (money: number, payday: number) => Promise<void> };

export function StartScreen({ onStart }: Props) {
  const insets = useSafeAreaInsets();
  const [money, setMoney] = useState(0);
  const [payday, setPayday] = useState(0);
  const [failed, setFailed] = useState(false);

  return (
    <KeyboardAwareScrollView
      keyboardShouldPersistTaps="handled"
      bottomOffset={GUTTER}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 48, paddingBottom: insets.bottom + GUTTER },
      ]}
    >
      <View style={styles.intro}>
        <Txt size={32} bold accessibilityRole="header">
          Start with what you have
        </Txt>
        <Txt color="soft">Count your cash and add anything on your card.</Txt>
      </View>
      <AmountInput label="Money you have right now" value={money} onChange={setMoney} />
      <PaydayInput value={payday} onChange={setPayday} />
      {failed && (
        <Txt color="alert" accessibilityLiveRegion="polite">
          That could not be saved. Try again.
        </Txt>
      )}
      <Button
        label="Start"
        disabled={!isPayday(payday)}
        onPress={() => {
          setFailed(false);
          onStart(money, payday).catch(() => setFailed(true));
        }}
      />
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: GUTTER, gap: 40 },
  intro: { gap: 8 },
});
