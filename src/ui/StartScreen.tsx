import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmountInput } from './AmountInput';
import { Button, Txt } from './parts';
import { isPayday, PaydayInput } from './PaydayInput';
import { GUTTER, TAP_TARGET, useColors } from './theme';

const FOOTER_HEIGHT = TAP_TARGET + 28;

type Props = { onStart: (money: number, payday: number) => Promise<void> };

export function StartScreen({ onStart }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [money, setMoney] = useState(0);
  const [payday, setPayday] = useState(0);
  const [failed, setFailed] = useState(false);

  return (
    <View style={styles.screen}>
      <KeyboardAwareScrollView
        keyboardShouldPersistTaps="handled"
        bottomOffset={FOOTER_HEIGHT + GUTTER}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 48 }]}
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
      </KeyboardAwareScrollView>
      {/* Rides on top of the keyboard, so it is never hidden behind it. */}
      <KeyboardStickyView offset={{ opened: insets.bottom }}>
        <View
          style={[
            styles.footer,
            { paddingBottom: insets.bottom + 16, backgroundColor: colors.paper },
          ]}
        >
          <Button
            label="Start"
            disabled={!isPayday(payday)}
            onPress={() => {
              setFailed(false);
              onStart(money, payday).catch(() => setFailed(true));
            }}
          />
        </View>
      </KeyboardStickyView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: GUTTER, paddingBottom: GUTTER, gap: 40 },
  footer: { paddingHorizontal: GUTTER, paddingTop: 12 },
  intro: { gap: 8 },
});
