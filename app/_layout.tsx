// app/_layout.tsx
import { Stack } from 'expo-router';
import { NFCProvider } from '../src/lib/nfc/NFCProvider';

export default function RootLayout() {
  return (
    <NFCProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </NFCProvider>
  );
}