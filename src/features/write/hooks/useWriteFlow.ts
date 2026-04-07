import { NdefEncoder, WritePayload } from '@/src/lib/nfc/NdefEncoder';
import NFCService from '@/src/lib/nfc/NFCService';
import { useCallback, useRef, useState } from 'react';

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
      await NFCService.writeNdef(records);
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
    await NFCService.cancelScan();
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