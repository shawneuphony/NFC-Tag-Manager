// FIX: NFCService is now loaded lazily via require() instead of a static import.
// A static import causes react-native-nfc-manager to be required at bundle load
// time, which calls `new NativeEventEmitter(NativeModules.NfcManager)` before
// the native module is confirmed present — crashing the app immediately on launch.
// The lazy getter below is safe because the native module check in NFCProvider
// runs first; by the time any write is triggered, the module is confirmed available.
import { NdefEncoder, WritePayload } from '@/src/lib/nfc/NdefEncoder';
import { useCallback, useRef, useState } from 'react';
import type NFCServiceType from '@/src/lib/nfc/NFCService';

const getNFCService = (): typeof NFCServiceType =>
  require('@/src/lib/nfc/NFCService').default;

export type WriteStatus = 'idle' | 'waiting' | 'success' | 'error';

interface WriteFlowState {
  status: WriteStatus;
  error: string | null;
}

export function useWriteFlow() {
  const [state, setState] = useState<WriteFlowState>({
    status: 'idle',
    error: null,
  });

  // Store last payload in a ref so "Write Same Payload" never has stale closure issues
  const lastPayloadRef = useRef<WritePayload | null>(null);

  const _doWrite = useCallback(async (payload: WritePayload): Promise<boolean> => {
    lastPayloadRef.current = payload;
    // 'waiting' = NFC stack is active, blocking until user taps tag
    setState({ status: 'waiting', error: null });
    try {
      const records = NdefEncoder.encodePayload(payload);
      await getNFCService().writeNdef(records);
      setState({ status: 'success', error: null });
      return true;
    } catch (err: any) {
      const message = err?.message ?? 'Write failed';
      setState({ status: 'error', error: message });
      return false;
    }
  }, []);

  const startWrite = useCallback(
    (payload: WritePayload) => _doWrite(payload),
    [_doWrite],
  );

  /**
   * Re-runs the write with the exact same payload as the previous write.
   * Powers the "Write Same Payload" button on the success screen.
   */
  const writeSamePayload = useCallback(async (): Promise<boolean> => {
    const payload = lastPayloadRef.current;
    if (!payload) return false;
    return _doWrite(payload);
  }, [_doWrite]);

  const cancelWrite = useCallback(async () => {
    await getNFCService().cancelScan();
    setState({ status: 'idle', error: null });
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle', error: null });
  }, []);

  return {
    status: state.status,
    error: state.error,
    startWrite,
    writeSamePayload,
    cancelWrite,
    reset,
  };
}