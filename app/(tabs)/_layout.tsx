/**
 * app/(tabs)/_layout.tsx — the bottom tab bar with Home and Settings.
 *
 * The (tabs) folder name is in parentheses, which makes it a "group" in Expo
 * Router: it organizes files without adding "/tabs" to the URL, so the Home
 * tab's route is simply "/".
 */
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';

import { OU } from '../../src/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        // Crimson headers to match the rest of the app.
        headerStyle: { backgroundColor: OU.crimson },
        headerTintColor: OU.cream,
        headerTitleStyle: { fontWeight: 'bold' },
        // Crimson tab bar: the selected tab is cream, the others a faded cream.
        tabBarStyle: { backgroundColor: OU.crimson, borderTopColor: OU.crimsonDark },
        tabBarActiveTintColor: OU.cream,
        tabBarInactiveTintColor: 'rgba(253, 249, 216, 0.55)',
        sceneStyle: { backgroundColor: OU.cream },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <FontAwesome size={26} name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <FontAwesome size={24} name="cog" color={color} />,
        }}
      />
    </Tabs>
  );
}
