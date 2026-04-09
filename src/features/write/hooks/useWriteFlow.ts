// src/features/write/hooks/useWriteFlow.ts
//
// CHANGE: startWrite now accepts RecordEntry[] for multi-record writes.
// Single-record writes are still supported by passing a one-item array.

import type { RecordEntry } from '@/src/features/write/types';
import { NdefEncoder } from '@/src/lib/nfc/NdefEncoder';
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

  const lastEntriesRef = useRef<RecordEntry[] | null>(null);

  const _doWrite = useCallback(async (entries: RecordEntry[]): Promise<boolean> => {
    lastEntriesRef.current = entries;
    setState({ status: 'waiting', error: null });
    try {
      const records = NdefEncoder.encodeMultiple(entries);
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
    (entries: RecordEntry[]) => _doWrite(entries),
    [_doWrite],
  );

  const writeSamePayload = useCallback(async (): Promise<boolean> => {
    const entries = lastEntriesRef.current;
    if (!entries) return false;
    return _doWrite(entries);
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