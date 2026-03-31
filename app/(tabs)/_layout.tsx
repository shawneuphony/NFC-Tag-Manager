/**
 * app/(tabs)/_layout.tsx
 *
 * Fixes:
 * - Uses @expo/vector-icons (Ionicons) for tab bar icons instead of missing custom icons.
 * - Tab bar background changed from white to a dark surface (#1A1A2E) with white labels/icons.
 * - "Explore" tab removed. Only "Scan" and "Write" remain.
 * - Active tint is the app accent (#6C63FF), inactive is muted white.
 */
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

const ACCENT = '#6C63FF';
const BAR_BG = '#1A1A2E';
const INACTIVE = '#8888AA';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACCENT,
        tabBarInactiveTintColor: INACTIVE,
        tabBarStyle: {
          backgroundColor: BAR_BG,
          borderTopWidth: 0,
          // Extra height on iOS for the home indicator area
          ...(Platform.OS === 'ios' ? { paddingBottom: 4 } : {}),
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Scan',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'scan' : 'scan-outline'}
              size={26}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="write"
        options={{
          title: 'Write',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'pencil' : 'pencil-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}