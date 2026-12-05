/**
 * app/_layout.tsx — the root layout that Expo Router renders first.
 *
 * Two jobs happen here:
 * 1. <SQLiteProvider> opens the database once and shares it with every screen
 *    below it. Any screen can then call useSQLiteContext() to get the same
 *    open connection, instead of each screen opening its own.
 * 2. A <Stack> holds the tab group and the modal. The modal is declared here,
 *    at the root, rather than inside (tabs), so it slides up over the whole
 *    app and does not appear as a third tab at the bottom.
 */
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { createDbIfNeeded, DATABASE_NAME } from '../src/database';
import { OU } from '../src/theme';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={createDbIfNeeded}>
      {/* Light status-bar icons so they show up on the crimson headers. */}
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          // Shared header styling for every stack screen: crimson bar, cream text.
          headerStyle: { backgroundColor: OU.crimson },
          headerTintColor: OU.cream,
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: OU.cream },
        }}
      >
        {/* The tab group draws its own headers, so hide the stack's header for it. */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* presentation: 'modal' makes this screen slide up from the bottom. */}
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'User' }} />
      </Stack>
    </SQLiteProvider>
  );
}
