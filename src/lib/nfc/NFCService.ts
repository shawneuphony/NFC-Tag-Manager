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
    try {
      await NfcManager.cancelTechnologyRequest();
    } catch (error) {
      console.error('Error canceling scan:', error);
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

      // Write the NDEF message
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

    return {
      uid: tag.id || 'Unknown',
      techTypes: tag.techTypes || [],
      ndefRecords,
      maxSize: 540,
      isWritable: true,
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

      // Convert payload to Uint8Array if it's not already
      const payloadArray = payload instanceof Uint8Array ? payload : new Uint8Array(payload);
      
      // Try to decode based on TNF and type
      if (tnf === Ndef.TNF_WELL_KNOWN) {
        const typeString = String.fromCharCode.apply(null, type);
        console.log('Well-known type:', typeString);
        
        if (typeString === 'T' || (type && type[0] === 84)) { // Text record
          try {
            // Decode text record
            const text = Ndef.Utils.textHelper.decodePayload(payloadArray);
            if (text) {
              console.log('Decoded text:', text);
              return {
                type: 'text',
                payload: text,
                rawBytes: Array.from(payloadArray),
              };
            }
          } catch (e) {
            console.error('Error decoding text:', e);
          }
        } else if (typeString === 'U' || (type && type[0] === 85)) { // URI record
          try {
            const uri = Ndef.Utils.uriHelper.decodePayload(payloadArray);
            if (uri) {
              console.log('Decoded URI:', uri);
              return {
                type: 'uri',
                payload: uri,
                rawBytes: Array.from(payloadArray),
              };
            }
          } catch (e) {
            console.error('Error decoding URI:', e);
          }
        }
      } else if (tnf === Ndef.TNF_MIME_MEDIA) {
        // MIME type record
        const mimeType = type ? String.fromCharCode.apply(null, type) : 'application/octet-stream';
        try {
          const decoder = new TextDecoder('utf-8');
          const text = decoder.decode(payloadArray);
          return {
            type: 'mime',
            payload: text,
            rawBytes: Array.from(payloadArray),
          };
        } catch (e) {
          console.error('Error decoding MIME:', e);
        }
      }
      
      // Fallback: try to decode as text anyway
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
      
      // If all else fails, show hex
      const hexString = Array.from(payloadArray)
        .slice(0, 100) // Limit to first 100 bytes
        .map(b => b.toString(16).padStart(2, '0').toUpperCase())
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