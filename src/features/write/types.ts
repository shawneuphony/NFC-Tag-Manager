// src/features/write/types.ts
//
// CHANGE: Added MultiRecord support. A tag can now hold multiple NDEF records.
// WriteSession replaces the single-record model in WriteScreen.

export type PayloadType =
  | 'text'
  | 'url'
  | 'vcard'
  | 'mime'
  | 'wifi'
  | 'raw';

export interface WriteOptions {
  lockTag: boolean;
  passwordProtect: boolean;
  batchMode: boolean;
  password?: string;
}

export interface TextPayload {
  message: string;
  language?: string;
}

export interface UrlPayload {
  url: string;
  scheme?: string;
}

export interface VCardPayload {
  name: string;
  phone?: string;
  email?: string;
}

export interface MimePayload {
  mimeType: string;
  data: string;
}

export interface WifiPayload {
  ssid: string;
  password: string;
  security: 'WPA2' | 'WPA3' | 'WEP' | 'None';
}

export interface RawPayload {
  hex: string;
}

export type PayloadData =
  | TextPayload
  | UrlPayload
  | VCardPayload
  | MimePayload
  | WifiPayload
  | RawPayload;

// A single record entry in the multi-record list
export interface RecordEntry {
  id: string;           // local uuid for list keys
  type: PayloadType;
  data: PayloadData;
}

export interface WriteState {
  currentStep: 1 | 2 | 3 | 4;
  payloadType: PayloadType;
  payloadData: PayloadData;
  options: WriteOptions;
  batchCount: number;
}