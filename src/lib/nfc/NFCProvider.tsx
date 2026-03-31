// src/lib/nfc/NFCProvider.tsx
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Alert, NativeModules, Platform } from 'react-native';

interface NFCContextType {
  isSupported: boolean;
  isEnabled: boolean;
  isInitialized: boolean;
  isNativeAvailable: boolean;
  checkNFCStatus: () => Promise<void>;
}

const NFCContext = createContext<NFCContextType>({
  isSupported: false,
  isEnabled: false,
  isInitialized: false,
  isNativeAvailable: false,
  checkNFCStatus: async () => {},
});

export const useNFC = () => useContext(NFCContext);

interface NFCProviderProps {
  children: React.ReactNode;
}

/**
 * Check whether the react-native-nfc-manager native module is present
 * WITHOUT importing the package. The package's NativeNfcManager.js calls
 * `new NativeEventEmitter(NativeModules.NfcManager)` at module scope —
 * if NativeModules.NfcManager is undefined (Expo Go) that throws an
 * Invariant Violation that React Fabric re-throws even if we catch it.
 *
 * By probing NativeModules.NfcManager first we can bail out before the
 * package is ever require()'d, keeping the app fully functional in Expo Go.
 */
function isNFCNativeModulePresent(): boolean {
  return !!NativeModules.NfcManager;
}

type NFCServiceInstance = Awaited<ReturnType<typeof import('./NFCService').NFCService['getInstance']>> extends infer T ? T : never;

export const NFCProvider: React.FC<NFCProviderProps> = ({ children }) => {
  const [isSupported, setIsSupported] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isNativeAvailable, setIsNativeAvailable] = useState(false);

  const nfcServiceRef = useRef<any>(null);

  const checkNFCStatus = async () => {
    const service = nfcServiceRef.current;
    if (!service) return;

    try {
      const supported = await service.isSupported();
      setIsSupported(supported);

      if (supported) {
        const enabled = await service.isEnabled();
        setIsEnabled(enabled);

        if (!enabled && Platform.OS === 'android') {
          Alert.alert(
            'NFC Disabled',
            'Please enable NFC in your device settings to use this feature.',
            [{ text: 'OK' }]
          );
        }
      } else if (Platform.OS === 'ios') {
        Alert.alert(
          'NFC Not Available',
          'This device does not support NFC or NFC is not enabled.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error checking NFC status:', error);
    }
  };

  useEffect(() => {
    // Guard: probe NativeModules BEFORE require()'ing the nfc package.
    // The package registers a NativeEventEmitter at module scope —
    // if the native module is absent that throws an Invariant Violation
    // that React Fabric re-throws even from inside a try/catch.
    if (!isNFCNativeModulePresent()) {
      console.warn(
        '[NFCProvider] NativeModules.NfcManager not found. ' +
        'NFC features require a development build (expo run:ios / expo run:android). ' +
        'See https://docs.expo.dev/development/introduction/'
      );
      setIsNativeAvailable(false);
      return;
    }

    setIsNativeAvailable(true);

    // Safe to require now — native module is confirmed present
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { NFCService } = require('./NFCService');
    nfcServiceRef.current = NFCService.getInstance();

    const initialize = async () => {
      const initialized = await nfcServiceRef.current.initialize();
      setIsInitialized(initialized);
      await checkNFCStatus();
    };

    initialize();

    return () => {
      nfcServiceRef.current?.cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <NFCContext.Provider
      value={{
        isSupported,
        isEnabled,
        isInitialized,
        isNativeAvailable,
        checkNFCStatus,
      }}
    >
      {children}
    </NFCContext.Provider>
  );
};