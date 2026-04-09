// FIX: NFCService is now loaded lazily via require() instead of a static import.
// A static import causes react-native-nfc-manager to be required at bundle load
// time, which calls `new NativeEventEmitter(NativeModules.NfcManager)` before
// the native module is confirmed present — crashing the app immediately on launch.
// The lazy getter below is safe because the native module check in NFCProvider
// runs first; by the time any scan is triggered, the module is confirmed available.
import type NFCServiceType from '@/src/lib/nfc/NFCService';
import type { TagInfo } from '@/src/lib/nfc/NFCService';
import { useCallback, useState } from 'react';


const getNFCService = (): typeof NFCServiceType =>
  require('@/src/lib/nfc/NFCService').default;

export type ScanStatus = 'idle' | 'scanning' | 'success' | 'error';

interface ScanFlowState {
  status: ScanStatus;
  tagInfo: TagInfo | null;
  error: string | null;
}

async function saveToHistory(_tag: TagInfo): Promise<void> {
  // Replace with your persistence implementation (AsyncStorage, Redux, etc.)
}

export function useScanFlow() {
  const [state, setState] = useState<ScanFlowState>({
    status: 'idle',
    tagInfo: null,
    error: null,
  });

  const startScan = useCallback(async () => {
    setState({ status: 'scanning', tagInfo: null, error: null });
    try {
      const tag = await getNFCService().scanTag();
      await saveToHistory(tag);
      setState({ status: 'success', tagInfo: tag, error: null });
    } catch (err: any) {
      const msg: string = err?.message ?? '';
      if (msg.toLowerCase().includes('cancel')) {
        setState({ status: 'idle', tagInfo: null, error: null });
      } else {
        setState({ status: 'error', tagInfo: null, error: msg || 'Scan failed' });
      }
    }
  }, []);

  const stopScan = useCallback(async () => {
    await getNFCService().cancelScan();
    setState({ status: 'idle', tagInfo: null, error: null });
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle', tagInfo: null, error: null });
  }, []);

  return {
    status: state.status,
    tagInfo: state.tagInfo,
    error: state.error,
    startScan,
    stopScan,
    reset,
  };
}