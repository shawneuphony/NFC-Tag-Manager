// src/features/scan/hooks/useScanFlow.ts
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { NativeModules } from 'react-native';
import { ScanState, TagInfo } from '../types';

// Probe NativeModules BEFORE require()'ing react-native-nfc-manager.
// The package registers a NativeEventEmitter at module scope — if the
// native module is absent that throws an Invariant Violation which React
// Fabric re-throws even from inside a try/catch block. Checking
// NativeModules.NfcManager first lets us bail out cleanly.
function isNFCNativeModulePresent(): boolean {
  return !!NativeModules.NfcManager;
}

export const useScanFlow = () => {
  const [state, setState] = useState<ScanState>({
    status: 'idle',
    currentTag: null,
    error: null,
  });

  const nfcServiceRef = useRef<any>(null);
  const isScanningRef = useRef(false);

  useEffect(() => {
    if (!isNFCNativeModulePresent()) {
      // Running in Expo Go or a simulator without the native NFC module.
      // Set a clear error state so the UI can inform the user gracefully.
      setState({
        status: 'error',
        currentTag: null,
        error: 'NFC requires a development build. Run expo run:ios or expo run:android.',
      });
      return;
    }

    // Safe to require now — native module confirmed present
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { NFCService } = require('../../../lib/nfc/NFCService');
    nfcServiceRef.current = NFCService.getInstance();
    nfcServiceRef.current.initialize();

    return () => {
      if (isScanningRef.current) {
        nfcServiceRef.current?.cancelScan();
      }
    };
  }, []);

  const startScan = useCallback(async () => {
    const service = nfcServiceRef.current;
    if (!service) {
      setState({
        status: 'error',
        currentTag: null,
        error: 'NFC requires a development build.',
      });
      return;
    }

    if (isScanningRef.current) return;

    try {
      const supported = await service.isSupported();
      if (!supported) {
        setState({ status: 'error', currentTag: null, error: 'NFC is not supported on this device' });
        return;
      }

      const enabled = await service.isEnabled();
      if (!enabled) {
        setState({ status: 'error', currentTag: null, error: 'Please enable NFC in your device settings' });
        return;
      }

      setState({ status: 'scanning', currentTag: null, error: null });
      isScanningRef.current = true;

      await service.startScan(
        (tag: TagInfo) => {
          setState({ status: 'success', currentTag: tag, error: null });
          isScanningRef.current = false;
        },
        (error: string) => {
          setState({ status: 'error', currentTag: null, error });
          isScanningRef.current = false;
        }
      );
    } catch (error) {
      setState({
        status: 'error',
        currentTag: null,
        error: error instanceof Error ? error.message : 'Failed to start NFC scan',
      });
      isScanningRef.current = false;
    }
  }, []);

  const stopScan = useCallback(async () => {
    if (!isScanningRef.current) return;

    try {
      await nfcServiceRef.current?.cancelScan();
    } catch (error) {
      console.error('Error stopping scan:', error);
    } finally {
      isScanningRef.current = false;
      setState({ status: 'idle', currentTag: null, error: null });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle', currentTag: null, error: null });
  }, []);

  const saveToHistory = useCallback(async (tag: TagInfo, label?: string) => {
    console.log('Saving to history:', { tag, label });
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    return { success: true };
  }, []);

  return {
    state,
    startScan,
    stopScan,
    reset,
    saveToHistory,
    isScanning: isScanningRef.current,
  };
};