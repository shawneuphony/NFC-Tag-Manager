// src/lib/nfc/NdefEncoder.ts
import { Ndef } from 'react-native-nfc-manager';

export interface WritePayload {
  type: 'text' | 'url' | 'vcard' | 'wifi' | 'mime' | 'raw';
  data: any;
}

export class NdefEncoder {
  static encodePayload(payload: WritePayload): Ndef.NdefRecord[] {
    console.log('Encoding payload:', payload);
    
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

  static encodeText(text: string, languageCode: string = 'en'): Ndef.NdefRecord {
    console.log('Encoding text:', text);
    // Create text record using the helper
    return Ndef.Utils.textHelper.createTextRecord(text, languageCode);
  }

  static encodeUrl(url: string): Ndef.NdefRecord {
    console.log('Encoding URL:', url);
    // Create URI record using the helper
    return Ndef.Utils.uriHelper.createUriRecord(url);
  }

  static encodeVCard(vcard: { name: string; phone?: string; email?: string }): Ndef.NdefRecord {
    console.log('Encoding vCard:', vcard);
    
    let vcardString = `BEGIN:VCARD\nVERSION:3.0\nFN:${vcard.name}\n`;
    if (vcard.phone) vcardString += `TEL:${vcard.phone}\n`;
    if (vcard.email) vcardString += `EMAIL:${vcard.email}\n`;
    vcardString += 'END:VCARD';
    
    // Encode as text record with vCard content
    return Ndef.Utils.textHelper.createTextRecord(vcardString, 'en');
  }

  static encodeWifi(wifi: { ssid: string; password: string; security: string }): Ndef.NdefRecord {
    console.log('Encoding WiFi:', wifi);
    
    let securityCode = '';
    switch (wifi.security) {
      case 'WPA2':
        securityCode = 'WPA2';
        break;
      case 'WPA3':
        securityCode = 'WPA3';
        break;
      case 'WEP':
        securityCode = 'WEP';
        break;
      default:
        securityCode = 'nopass';
    }
    
    const wifiString = `WIFI:S:${wifi.ssid};T:${securityCode};P:${wifi.password};;`;
    return this.encodeText(wifiString, 'en');
  }

  static encodeMime(mimeType: string, data: string): Ndef.NdefRecord {
    console.log('Encoding MIME:', mimeType, data);
    
    const encoder = new TextEncoder();
    const payload = encoder.encode(data);
    const typeBytes = encoder.encode(mimeType);
    
    // Create MIME record
    return Ndef.record(Ndef.TNF_MIME_MEDIA, typeBytes, [], payload);
  }

  static encodeRaw(hexString: string): Ndef.NdefRecord {
    console.log('Encoding raw hex:', hexString);
    
    // Remove spaces and convert hex string to bytes
    const cleanHex = hexString.replace(/\s/g, '');
    const bytes: number[] = [];
    for (let i = 0; i < cleanHex.length; i += 2) {
      bytes.push(parseInt(cleanHex.substr(i, 2), 16));
    }
    
    const payload = new Uint8Array(bytes);
    const typeBytes = new Uint8Array([0x72, 0x61, 0x77]); // "raw"
    
    // Create external type record
    return Ndef.record(Ndef.TNF_EXTERNAL_TYPE, typeBytes, [], payload);
  }

  static calculateSize(payload: WritePayload): number {
    try {
      const records = this.encodePayload(payload);
      let totalSize = 0;
      for (const record of records) {
        totalSize += record.payload.length;
        totalSize += 4; // NDEF header overhead
      }
      return totalSize;
    } catch (error) {
      console.error('Error calculating size:', error);
      return 0;
    }
  }
}