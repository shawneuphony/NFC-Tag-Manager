// FIX: Buffer polyfill must be imported at the very top of the entry file,
// before any other imports. react-native-nfc-manager's NFCService uses
// Buffer.from() to decode tag payloads. React Native does not include Buffer
// natively — without this polyfill the app crashes on first scan or write.
//
// Setup: run `npm install buffer` if you haven't already.
import { Buffer } from 'buffer';
global.Buffer = Buffer;

import { Stack } from 'expo-router';
import { RoleProvider } from '../src/lib/auth/RoleContext';
import { NFCProvider } from '../src/lib/nfc/NFCProvider';

export default function RootLayout() {
  return (
    <RoleProvider>
      <NFCProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </NFCProvider>
    </RoleProvider>
  );
}