// src/features/scan/utils/ndefDecoder.ts
import { NfcRecord } from '../types';

export class NdefDecoder {
  static decodeRecord(record: any): NfcRecord {
    // If we already have a parsed record
    if (record.payload && typeof record.payload === 'string') {
      return {
        type: record.type || 'text',
        payload: record.payload,
        rawBytes: record.rawBytes || [],
      };
    }
    
    return {
      type: 'unknown',
      payload: 'Unable to decode',
      rawBytes: [],
    };
  }
  
  static formatUid(uid: string): string {
    if (!uid) return 'Unknown';
    // Remove any existing colons and format
    const clean = uid.replace(/:/g, '');
    // Format with colons every 2 characters
    const parts = clean.match(/.{2}/g);
    return parts ? parts.join(':') : uid;
  }
  
  static formatBytes(bytes: number[]): string {
    if (!bytes || bytes.length === 0) return 'Empty';
    const hex = bytes.map(b => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
    return hex;
  }
  
  static getTagType(techTypes: string[]): string {
    if (!techTypes || techTypes.length === 0) return 'Unknown NFC Tag';
    
    if (techTypes.includes('Ndef')) {
      return 'NDEF Tag';
    } else if (techTypes.includes('NfcA')) {
      return 'NFC-A (MIFARE)';
    } else if (techTypes.includes('NfcB')) {
      return 'NFC-B';
    } else if (techTypes.includes('NfcF')) {
      return 'NFC-F (FeliCa)';
    } else if (techTypes.includes('NfcV')) {
      return 'NFC-V';
    } else if (techTypes.includes('IsoDep')) {
      return 'ISO-DEP (Smart Card)';
    }
    
    return techTypes[0] || 'Unknown NFC Tag';
  }
}