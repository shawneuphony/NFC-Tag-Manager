// src/features/write/types.ts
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

export interface WriteState {
  currentStep: 1 | 2 | 3 | 4;
  payloadType: PayloadType;
  payloadData: PayloadData;
  options: WriteOptions;
  batchCount: number;
}