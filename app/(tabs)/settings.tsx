/**
 * app/(tabs)/settings.tsx — the Settings tab.
 *
 * In the tutorial this tab is a placeholder for a later video. Here it shows
 * where the data lives and how many rows are stored, read fresh from SQLite
 * each time the tab is opened, styled to match the Home screen.
 */
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DATABASE_NAME } from '../../src/database';
import { OU } from '../../src/theme';

export default function SettingsScreen() {
  const database = useSQLiteContext();
  const [count, setCount] = useState(0);

  // Re-count the rows whenever this tab gains focus, so it matches Home.
  useFocusEffect(
    useCallback(() => {
      database
        .getFirstAsync<{ total: number }>('SELECT COUNT(*) AS total FROM users;')
        .then((row) => setCount(row?.total ?? 0))
        .catch((error) => console.error('Error counting users:', error));
    }, [database])
  );

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <FontAwesome name="database" size={28} color={OU.crimson} />
        <View style={styles.cardText}>
          <Text style={styles.title}>Offline storage</Text>
          <Text style={styles.body}>
            Data is saved on this device in the SQLite file{' '}
            <Text style={styles.code}>{DATABASE_NAME}</Text>, so the app works without an internet
            connection and keeps your records after it is closed.
          </Text>
          <Text style={styles.stat}>
            {count} {count === 1 ? 'user' : 'users'} stored
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: OU.cream, padding: 16 },
  card: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: OU.white,
    borderRadius: 10,
    borderLeftWidth: 6,
    borderLeftColor: OU.crimson,
    padding: 16,
  },
  cardText: { flex: 1 },
  title: { fontSize: 18, fontWeight: 'bold', color: OU.crimson },
  body: { marginTop: 6, fontSize: 15, lineHeight: 21, color: OU.ink },
  code: { fontFamily: 'monospace', color: OU.crimsonDark },
  stat: { marginTop: 10, fontSize: 15, fontWeight: '600', color: OU.crimson },
});
