// src/lib/nfc/NdefEncoder.ts
//
// CHANGE: Added encodeMultiple() to encode an array of WritePayloads into a
// single NDEF message. This is how multiple records are written to one tag —
// the NFC spec allows a message to contain any number of records.

import type { RecordEntry } from '@/src/features/write/types';
import { Ndef } from 'react-native-nfc-manager';

export interface WritePayload {
  type: 'text' | 'url' | 'vcard' | 'wifi' | 'mime' | 'raw';
  data: any;
}

export class NdefEncoder {
  // Encode a single payload → array of NdefRecords (kept for backwards compat)
  static encodePayload(payload: WritePayload): Ndef.NdefRecord[] {
    switch (payload.type) {
      case 'text':
        return [this.encodeText(payload.data.message, payload.data.language || 'en')];
      case 'url':
        return [this.encodeUrl(payload.data.url)];
      case 'vcard':
        return [this.encodeVCard(payload.data)];
      case 'wifi':
        return [this.encodeWifi(payload.data)];
      case 'mime':
        return [this.encodeMime(payload.data.mimeType, payload.data.data)];
      case 'raw':
        return [this.encodeRaw(payload.data.hex)];
      default:
        throw new Error(`Unsupported payload type: ${payload.type}`);
    }
  }

  // NEW: Encode multiple RecordEntries into one flat array of NdefRecords.
  // Pass the result directly to NFCService.writeNdef().
  static encodeMultiple(entries: RecordEntry[]): Ndef.NdefRecord[] {
    if (entries.length === 0) throw new Error('At least one record is required');
    return entries.flatMap((entry) =>
      this.encodePayload({ type: entry.type, data: entry.data }),
    );
  }

  static encodeText(text: string, languageCode: string = 'en'): Ndef.NdefRecord {
    const encoder = new TextEncoder();
    const langBytes = encoder.encode(languageCode);
    const textBytes = encoder.encode(text);
    const statusByte = langBytes.length & 0x3f;
    const payloadBytes = new Uint8Array(1 + langBytes.length + textBytes.length);
    payloadBytes[0] = statusByte;
    payloadBytes.set(langBytes, 1);
    payloadBytes.set(textBytes, 1 + langBytes.length);
    const typeBytes = new Uint8Array([0x54]); // 'T'
    return Ndef.record(Ndef.TNF_WELL_KNOWN, typeBytes, [], payloadBytes);
  }

  static encodeUrl(url: string): Ndef.NdefRecord {
    const URI_PREFIXES: Array<[number, string]> = [
      [0x07, 'ftp://anonymous:anonymous@'],
      [0x02, 'https://www.'],
      [0x01, 'http://www.'],
      [0x04, 'https://'],
      [0x03, 'http://'],
      [0x05, 'tel:'],
      [0x06, 'mailto:'],
      [0x09, 'ftps://'],
      [0x0a, 'sftp://'],
      [0x08, 'ftp://ftp.'],
      [0x0d, 'ftp://'],
      [0x0b, 'smb://'],
      [0x0c, 'nfs://'],
      [0x0e, 'dav://'],
      [0x0f, 'news:'],
      [0x10, 'telnet://'],
      [0x11, 'imap:'],
      [0x12, 'rtsp://'],
      [0x13, 'urn:'],
      [0x14, 'pop:'],
      [0x15, 'sip:'],
      [0x16, 'sips:'],
      [0x17, 'tftp:'],
      [0x18, 'btspp://'],
      [0x19, 'btl2cap://'],
      [0x1a, 'btgoep://'],
      [0x1b, 'tcpobex://'],
      [0x1c, 'irdaobex://'],
      [0x1d, 'file://'],
      [0x23, 'urn:nfc:'],
      [0x22, 'urn:epc:'],
    ];
    let prefixCode = 0x00;
    let uriSuffix = url;
    for (const [code, prefix] of URI_PREFIXES) {
      if (url.startsWith(prefix)) {
        prefixCode = code;
        uriSuffix = url.slice(prefix.length);
        break;
      }
    }
    const encoder = new TextEncoder();
    const suffixBytes = encoder.encode(uriSuffix);
    const payloadBytes = new Uint8Array(1 + suffixBytes.length);
    payloadBytes[0] = prefixCode;
    payloadBytes.set(suffixBytes, 1);
    const typeBytes = new Uint8Array([0x55]); // 'U'
    return Ndef.record(Ndef.TNF_WELL_KNOWN, typeBytes, [], payloadBytes);
  }

  static encodeVCard(vcard: { name: string; phone?: string; email?: string }): Ndef.NdefRecord {
    let vcardString = `BEGIN:VCARD\r\nVERSION:3.0\r\nFN:${vcard.name}\r\n`;
    if (vcard.phone) vcardString += `TEL:${vcard.phone}\r\n`;
    if (vcard.email) vcardString += `EMAIL:${vcard.email}\r\n`;
    vcardString += 'END:VCARD';
    return this.encodeMime('text/vcard', vcardString);
  }

  static encodeWifi(wifi: { ssid: string; password: string; security: string }): Ndef.NdefRecord {
    let securityType: string;
    switch (wifi.security) {
      case 'WPA3': securityType = 'WPA3-SAE'; break;
      case 'WPA2': securityType = 'WPA2-Personal'; break;
      case 'WEP': securityType = 'WEP'; break;
      default: securityType = 'None';
    }
    const encoder = new TextEncoder();
    const ssidBytes = encoder.encode(wifi.ssid);
    const passwordBytes = encoder.encode(wifi.password);
    const secBytes = encoder.encode(securityType);
    const buildTlv = (tag: number, value: Uint8Array): Uint8Array => {
      const buf = new Uint8Array(4 + value.length);
      buf[0] = (tag >> 8) & 0xff;
      buf[1] = tag & 0xff;
      buf[2] = (value.length >> 8) & 0xff;
      buf[3] = value.length & 0xff;
      buf.set(value, 4);
      return buf;
    };
    const ssidTlv = buildTlv(0x1026, ssidBytes);
    const keyTlv = buildTlv(0x1027, passwordBytes);
    const authTlv = buildTlv(0x100f, secBytes);
    const inner = new Uint8Array(ssidTlv.length + keyTlv.length + authTlv.length);
    let offset = 0;
    inner.set(ssidTlv, offset); offset += ssidTlv.length;
    inner.set(keyTlv, offset); offset += keyTlv.length;
    inner.set(authTlv, offset);
    const credentialTlv = buildTlv(0x100e, inner);
    const mimeType = 'application/vnd.wfa.wsc';
    const mimeTypeBytes = encoder.encode(mimeType);
    return Ndef.record(Ndef.TNF_MIME_MEDIA, mimeTypeBytes, [], credentialTlv);
  }

  static encodeMime(mimeType: string, data: string): Ndef.NdefRecord {
    const encoder = new TextEncoder();
    const payload = encoder.encode(data);
    const typeBytes = encoder.encode(mimeType);
    return Ndef.record(Ndef.TNF_MIME_MEDIA, typeBytes, [], payload);
  }

  static encodeRaw(hexString: string): Ndef.NdefRecord {
    const cleanHex = hexString.replace(/\s/g, '');
    const bytes: number[] = [];
    for (let i = 0; i < cleanHex.length; i += 2) {
      bytes.push(parseInt(cleanHex.substr(i, 2), 16));
    }
    const payload = new Uint8Array(bytes);
    const typeBytes = new Uint8Array([0x72, 0x61, 0x77]); // "raw"
    return Ndef.record(Ndef.TNF_EXTERNAL_TYPE, typeBytes, [], payload);
  }

  static calculateSize(payload: WritePayload): number {
    try {
      const records = this.encodePayload(payload);
      let totalSize = 0;
      for (const record of records) {
        totalSize += record.payload.length;
        totalSize += 4;
      }
      return totalSize;
    } catch {
      return 0;
    }
  }

  static calculateMultiSize(entries: RecordEntry[]): number {
    return entries.reduce(
      (total, entry) => total + this.calculateSize({ type: entry.type, data: entry.data }),
      0,
    );
  }
}