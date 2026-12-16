import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createLedger } from './src/application/ledger';
import { notificationReminder } from './src/infrastructure/notificationReminder';
import { createSqliteLedgerStore, migrate } from './src/infrastructure/sqliteLedgerStore';
import { Till } from './src/ui/Till';

function ConnectedTill() {
  const db = useSQLiteContext();
  const ledger = useMemo(() => createLedger(createSqliteLedgerStore(db)), [db]);
  return <Till ledger={ledger} reminder={notificationReminder} />;
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <StatusBar style="auto" />
          <SQLiteProvider databaseName="till.db" onInit={migrate}>
            <ConnectedTill />
          </SQLiteProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
