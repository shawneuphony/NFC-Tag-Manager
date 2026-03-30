// src/features/scan/hooks/useScanFlow.ts
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { NFCService } from '../../../lib/nfc/NFCService';
import { ScanState } from '../types';

export const useScanFlow = () => {
  const [state, setState] = useState<ScanState>({
    status: 'idle',
    currentTag: null,
    error: null,
  });
  
  const nfcService = useRef(NFCService.getInstance());
  const isScanningRef = useRef(false);

  useEffect(() => {
    // Initialize NFC on mount
    const initNFC = async () => {
      await nfcService.current.initialize();
    };
    initNFC();

    return () => {
      if (isScanningRef.current) {
        nfcService.current.cancelScan();
      }
    };
  }, []);

  const startScan = useCallback(async () => {
    if (isScanningRef.current) return;
    
    try {
      // Check if NFC is supported
      const supported = await nfcService.current.isSupported();
      if (!supported) {
        setState({
          status: 'error',
          currentTag: null,
          error: 'NFC is not supported on this device',
        });
        return;
      }

      // Check if NFC is enabled
      const enabled = await nfcService.current.isEnabled();
      if (!enabled) {
        setState({
          status: 'error',
          currentTag: null,
          error: 'Please enable NFC in your device settings',
        });
        return;
      }

      setState({
        status: 'scanning',
        currentTag: null,
        error: null,
      });
      
      isScanningRef.current = true;
      
      await nfcService.current.startScan(
        (tag) => {
          setState({
            status: 'success',
            currentTag: tag,
            error: null,
          });
          isScanningRef.current = false;
        },
        (error) => {
          setState({
            status: 'error',
            currentTag: null,
            error: error,
          });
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
      await nfcService.current.cancelScan();
      isScanningRef.current = false;
    } catch (error) {
      console.error('Error stopping scan:', error);
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      status: 'idle',
      currentTag: null,
      error: null,
    });
  }, []);

  const saveToHistory = useCallback(async (tag: TagInfo, label?: string) => {
    // This will be implemented with SQLite later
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