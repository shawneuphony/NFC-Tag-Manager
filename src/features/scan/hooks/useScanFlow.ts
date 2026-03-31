import { useCallback, useState } from 'react';
import NFCService, { TagInfo } from '../../services/NFCService';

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
      const tag = await NFCService.scanTag();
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
    await NFCService.cancelScan();
    // FIX: was missing — UI was left stuck on scanning screen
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