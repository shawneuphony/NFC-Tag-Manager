// src/lib/nfc/NFCService.ts
import * as Haptics from 'expo-haptics';
import NfcManager, { Ndef, NfcTech } from 'react-native-nfc-manager';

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

// NFC Forum URI prefix table (prefix code → string)
// https://nfc-forum.org/specs/nfc-forum-technical-specifications/
const URI_PREFIX_MAP: Record<number, string> = {
  0x00: '',
  0x01: 'http://www.',
  0x02: 'https://www.',
  0x03: 'http://',
  0x04: 'https://',
  0x05: 'tel:',
  0x06: 'mailto:',
  0x07: 'ftp://anonymous:anonymous@',
  0x08: 'ftp://ftp.',
  0x09: 'ftps://',
  0x0A: 'sftp://',
  0x0B: 'smb://',
  0x0C: 'nfs://',
  0x0D: 'ftp://',
  0x0E: 'dav://',
  0x0F: 'news:',
  0x10: 'telnet://',
  0x11: 'imap:',
  0x12: 'rtsp://',
  0x13: 'urn:',
  0x14: 'pop:',
  0x15: 'sip:',
  0x16: 'sips:',
  0x17: 'tftp:',
  0x18: 'btspp://',
  0x19: 'btl2cap://',
  0x1A: 'btgoep://',
  0x1B: 'tcpobex://',
  0x1C: 'irdaobex://',
  0x1D: 'file://',
  0x1E: 'urn:epc:id:',
  0x1F: 'urn:epc:tag:',
  0x20: 'urn:epc:pat:',
  0x21: 'urn:epc:raw:',
  0x22: 'urn:epc:',
  0x23: 'urn:nfc:',
};

export class NFCService {
  private static instance: NFCService | null = null;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): NFCService {
    if (!NFCService.instance) {
      NFCService.instance = new NFCService();
    }
    return NFCService.instance;
  }

  async initialize(): Promise<boolean> {
    if (this.isInitialized) return true;

    try {
      await NfcManager.start();
      this.isInitialized = true;
      console.log('NFC initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize NFC:', error);
      return false;
    }
  }

  async isSupported(): Promise<boolean> {
    try {
      const supported = await NfcManager.isSupported();
      return supported;
    } catch (error) {
      console.error('Error checking NFC support:', error);
      return false;
    }
  }

  async isEnabled(): Promise<boolean> {
    try {
      const enabled = await NfcManager.isEnabled();
      return enabled;
    } catch (error) {
      console.error('Error checking NFC enabled:', error);
      return false;
    }
  }

  async startScan(
    onTagFound: (tag: TagInfo) => void,
    onError?: (error: string) => void
  ): Promise<void> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef, {
        alertMessage: 'Hold your phone near an NFC tag',
      });

      const tag = await NfcManager.getTag();

      if (tag) {
        console.log('Tag found:', tag.id);
        console.log('Raw tag data:', JSON.stringify(tag, null, 2));

        const tagInfo = this.parseTag(tag);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onTagFound(tagInfo);
      }
    } catch (error) {
      console.error('NFC scan error:', error);

      let errorMessage = 'Failed to read tag';
      if (error instanceof Error) {
        if (error.message.includes('User cancelled')) {
          errorMessage = 'Scan cancelled';
        } else if (error.message.includes('NFC is disabled')) {
          errorMessage = 'Please enable NFC in your device settings';
        } else {
          errorMessage = error.message;
        }
      }

      if (onError) {
        onError(errorMessage);
      }
    } finally {
      await this.cancelScan();
    }
  }

  async cancelScan(): Promise<void> {
    // cancelTechnologyRequest is always safe to call — errors are irrelevant
    // (e.g. called when no session is active). Swallow silently.
    try {
      await NfcManager.cancelTechnologyRequest();
    } catch {
      // intentionally ignored
    }
  }

  async writeToTag(
    records: Ndef.NdefRecord[],
    options?: { lock?: boolean; password?: string }
  ): Promise<boolean> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef, {
        alertMessage: 'Hold your phone near an NFC tag to write',
      });

      await NfcManager.ndefHandler.writeNdefMessage(records);

      // Verify the write by reading back
      const readBack = await NfcManager.ndefHandler.getNdefMessage();
      if (readBack && readBack.length > 0) {
        console.log('Write verified successfully');
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return true;
    } catch (error) {
      console.error('Write error:', error);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      throw error;
    } finally {
      await NfcManager.cancelTechnologyRequest();
    }
  }

  private parseTag(tag: any): TagInfo {
    const ndefRecords: NfcRecord[] = [];

    console.log('Parsing tag, ndefMessage:', tag.ndefMessage);

    if (tag.ndefMessage && Array.isArray(tag.ndefMessage)) {
      for (let i = 0; i < tag.ndefMessage.length; i++) {
        const record = tag.ndefMessage[i];
        try {
          console.log(`Record ${i}:`, record);
          const parsed = this.parseNdefRecord(record);
          if (parsed) {
            ndefRecords.push(parsed);
          }
        } catch (error) {
          console.error(`Error parsing NDEF record ${i}:`, error);
        }
      }
    } else {
      console.log('No NDEF message found on tag');
    }

    // BUG FIX: original had `!tag.isWritable === false` which always evaluated
    // to true. Correctly read the flag directly from the tag object.
    const isWritable: boolean =
      tag.isWritable !== undefined ? Boolean(tag.isWritable) : true;

    return {
      uid: tag.id || 'Unknown',
      techTypes: tag.techTypes || [],
      ndefRecords,
      maxSize: tag.maxSize || 540,
      isWritable,
    };
  }

  private parseNdefRecord(record: any): NfcRecord | null {
    try {
      const tnf = record.tnf;
      const type = record.type;
      const payload = record.payload;

      console.log(`Parsing record - TNF: ${tnf}, Type: ${type}, Payload length: ${payload?.length}`);

      if (!payload || payload.length === 0) {
        console.log('Empty payload');
        return null;
      }

      const payloadArray: Uint8Array =
        payload instanceof Uint8Array ? payload : new Uint8Array(payload);

      if (tnf === Ndef.TNF_WELL_KNOWN) {
        const typeString = String.fromCharCode(...(type as number[]));
        console.log('Well-known type:', typeString);

        // Text record — type byte 'T' (0x54)
        if (typeString === 'T') {
          const decoded = this.decodeTextPayload(payloadArray);
          if (decoded !== null) {
            console.log('Decoded text:', decoded);
            return {
              type: 'text',
              payload: decoded,
              rawBytes: Array.from(payloadArray),
            };
          }
        }

        // URI record — type byte 'U' (0x55)
        if (typeString === 'U') {
          const decoded = this.decodeUriPayload(payloadArray);
          if (decoded !== null) {
            console.log('Decoded URI:', decoded);
            return {
              type: 'uri',
              payload: decoded,
              rawBytes: Array.from(payloadArray),
            };
          }
        }
      } else if (tnf === Ndef.TNF_MIME_MEDIA) {
        const mimeType = type
          ? String.fromCharCode(...(type as number[]))
          : 'application/octet-stream';
        console.log('MIME type:', mimeType);

        try {
          const decoder = new TextDecoder('utf-8');
          const text = decoder.decode(payloadArray);
          const recordType =
            mimeType.toLowerCase().includes('vcard') ? 'vcard' : 'mime';
          return {
            type: recordType,
            payload: text,
            rawBytes: Array.from(payloadArray),
          };
        } catch (e) {
          console.error('Error decoding MIME payload:', e);
        }
      }

      // Fallback: attempt generic UTF-8 decode
      try {
        const decoder = new TextDecoder('utf-8');
        const text = decoder.decode(payloadArray);
        if (text && text.length > 0) {
          console.log('Decoded as generic text:', text);
          return {
            type: 'text',
            payload: text,
            rawBytes: Array.from(payloadArray),
          };
        }
      } catch (e) {
        console.error('Error decoding as generic text:', e);
      }

      // Last resort: hex dump (capped at 100 bytes)
      const hexString = Array.from(payloadArray)
        .slice(0, 100)
        .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
        .join(' ');

      console.log('Returning hex representation:', hexString);
      return {
        type: 'unknown',
        payload: hexString,
        rawBytes: Array.from(payloadArray),
      };
    } catch (error) {
      console.error('Error parsing NDEF record:', error);
      return null;
    }
  }

  /**
   * Decode an NFC Forum Text record payload manually.
   *
   * Layout (NFC Forum Text RTD spec):
   *   Byte 0  – status byte
   *     Bit 7  : 0 = UTF-8, 1 = UTF-16
   *     Bits 5–0: length of the IANA language code (e.g. "en" = 2)
   *   Bytes 1..langLen – language code (ASCII)
   *   Remaining bytes – the text string
   *
   * NOTE: Ndef.Utils.textHelper does NOT exist in react-native-nfc-manager v3.
   */
  private decodeTextPayload(payload: Uint8Array): string | null {
    try {
      if (payload.length < 1) return null;

      const statusByte = payload[0];
      const isUtf16 = (statusByte & 0x80) !== 0;
      const langCodeLen = statusByte & 0x3f; // lower 6 bits

      const textStart = 1 + langCodeLen;
      if (textStart > payload.length) return null;

      const textBytes = payload.slice(textStart);
      const encoding = isUtf16 ? 'utf-16' : 'utf-8';
      const decoder = new TextDecoder(encoding);
      return decoder.decode(textBytes);
    } catch (e) {
      console.error('decodeTextPayload error:', e);
      return null;
    }
  }

  /**
   * Decode an NFC Forum URI record payload manually.
   *
   * Layout (NFC Forum URI RTD spec):
   *   Byte 0  – URI identifier code (index into URI_PREFIX_MAP)
   *   Bytes 1..N – the rest of the URI (UTF-8)
   *
   * NOTE: Ndef.Utils.uriHelper does NOT exist in react-native-nfc-manager v3.
   */
  private decodeUriPayload(payload: Uint8Array): string | null {
    try {
      if (payload.length < 1) return null;

      const prefixCode = payload[0];
      const prefix = URI_PREFIX_MAP[prefixCode] ?? '';
      const rest = new TextDecoder('utf-8').decode(payload.slice(1));
      return prefix + rest;
    } catch (e) {
      console.error('decodeUriPayload error:', e);
      return null;
    }
  }

  async cleanup(): Promise<void> {
    try {
      await NfcManager.cancelTechnologyRequest();
      await NfcManager.stop();
      this.isInitialized = false;
    } catch (error) {
      console.error('Error cleaning up NFC:', error);
    }
  }
}