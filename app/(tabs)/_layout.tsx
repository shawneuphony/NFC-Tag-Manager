import { Tabs } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colorScheme === 'dark' ? '#fff' : '#000',
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index"   options={{ title: 'Home' }} />
      <Tabs.Screen name="scan"    options={{ title: 'Scan' }} />
      <Tabs.Screen name="write"   options={{ title: 'Write' }} />
    </Tabs>
  );
}