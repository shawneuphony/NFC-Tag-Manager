/**
 * useWriteFlow
 * Location: src/features/write/hooks/useWriteFlow.ts
 *
 * Key fixes:
 * - startWrite() immediately calls NFCService.writeNdef(), which blocks until
 *   the user taps a tag. No separate "tap button" needed — write fires on tap.
 * - lastPayload is stored in a ref so "Write Same Payload" always has access
 *   to it without stale closure issues.
 * - writeSamePayload() reads lastPayload and calls startWrite() directly.
 */
import { useState, useCallback, useRef } from 'react';
import NFCService from '../../services/NFCService';
import { encodeNdefPayload } from '../../services/NdefEncoder';
import type { NdefPayload } from '../../services/NdefEncoder';

export type WriteStatus = 'idle' | 'waiting' | 'writing' | 'success' | 'error';

interface WriteFlowState {
  status: WriteStatus;
  error: string | null;
}

export function useWriteFlow() {
  const [state, setState] = useState<WriteFlowState>({
    status: 'idle',
    error: null,
  });

  // Persist the last payload in a ref so "Write Same" never has stale closure issues
  const lastPayloadRef = useRef<NdefPayload | null>(null);

  const _doWrite = useCallback(async (payload: NdefPayload): Promise<boolean> => {
    lastPayloadRef.current = payload;
    // 'waiting' = NFC stack is active, waiting for user to tap tag
    setState({ status: 'waiting', error: null });
    try {
      const records = encodeNdefPayload(payload);
      // This call blocks until the tag is physically tapped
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
    (payload: NdefPayload) => _doWrite(payload),
    [_doWrite],
  );

  /**
   * Re-runs the write with the exact same payload as the previous write.
   * This powers the "Write Same Payload" button on the success screen.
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