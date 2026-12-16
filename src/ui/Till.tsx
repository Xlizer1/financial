import { StyleSheet, View } from 'react-native';

import type { Ledger } from '../application/ledger';
import type { Reminder } from '../application/reminder';
import { HomeScreen } from './HomeScreen';
import { Txt } from './parts';
import { StartScreen } from './StartScreen';
import { GUTTER, useColors } from './theme';
import { useLedger } from './useLedger';

/** The whole app: first the starting money, then home. */
export function Till({ ledger, reminder }: { ledger: Ledger; reminder: Reminder }) {
  const colors = useColors();
  const { data, failed, today, apply } = useLedger(ledger);

  return (
    <View style={[styles.screen, { backgroundColor: colors.paper }]}>
      {failed && (
        <Txt style={styles.failed}>
          Your entries could not be opened. Close the app and open it again.
        </Txt>
      )}
      {data &&
        (data.payday && data.entries.length > 0 ? (
          <HomeScreen
            entries={data.entries}
            payday={data.payday}
            lastCount={data.lastCount}
            today={today}
            apply={apply}
            reminder={reminder}
          />
        ) : (
          <StartScreen
            onStart={(money, payday) => apply((ledger) => ledger.start(money, payday, today))}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  failed: { margin: GUTTER, marginTop: 96 },
});
