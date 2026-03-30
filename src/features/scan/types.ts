// src/features/scan/types.ts
export type ScanStatus = 'idle' | 'scanning' | 'success' | 'error';

export interface NfcRecord {
  type: 'text' | 'uri' | 'vcard' | 'mime' | 'unknown';
  payload: string;
  rawBytes: number[];
}

export interface TagInfo {
  uid: string;
  techTypes: string[];
  ndefRecords: NfcRecord[];
  maxSize: number;
  isWritable: boolean;
}

export interface ScanResult extends TagInfo {
  scannedAt: string;
  label?: string;
  latitude?: number;
  longitude?: number;
}

export interface ScanState {
  status: ScanStatus;
  currentTag: TagInfo | null;
  error: string | null;
}