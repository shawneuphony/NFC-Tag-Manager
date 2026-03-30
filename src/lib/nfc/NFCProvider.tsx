// src/lib/nfc/NFCProvider.tsx
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { NFCService } from './NFCService';
import { Platform, Alert } from 'react-native';

interface NFCContextType {
  isSupported: boolean;
  isEnabled: boolean;
  isInitialized: boolean;
  checkNFCStatus: () => Promise<void>;
}

const NFCContext = createContext<NFCContextType>({
  isSupported: false,
  isEnabled: false,
  isInitialized: false,
  checkNFCStatus: async () => {},
});

export const useNFC = () => useContext(NFCContext);

interface NFCProviderProps {
  children: React.ReactNode;
}

export const NFCProvider: React.FC<NFCProviderProps> = ({ children }) => {
  const [isSupported, setIsSupported] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const nfcService = useRef(NFCService.getInstance());

  const checkNFCStatus = async () => {
    try {
      const supported = await nfcService.current.isSupported();
      setIsSupported(supported);
      
      if (supported) {
        const enabled = await nfcService.current.isEnabled();
        setIsEnabled(enabled);
        
        if (!enabled && Platform.OS === 'android') {
          // On Android, we can prompt to enable NFC
          Alert.alert(
            'NFC Disabled',
            'Please enable NFC in your device settings to use this feature.',
            [{ text: 'OK' }]
          );
        }
      } else if (Platform.OS === 'ios') {
        // On iOS, NFC might be available but not enabled in settings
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
    const initialize = async () => {
      const initialized = await nfcService.current.initialize();
      setIsInitialized(initialized);
      await checkNFCStatus();
    };
    
    initialize();
    
    return () => {
      nfcService.current.cleanup();
    };
  }, []);

  const contextValue: NFCContextType = {
    isSupported,
    isEnabled,
    isInitialized,
    checkNFCStatus,
  };

  return (
    <NFCContext.Provider value={contextValue}>
      {children}
    </NFCContext.Provider>
  );
};