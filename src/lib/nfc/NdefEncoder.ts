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

  /**
   * Encode a Well-Known Text record (TNF = 0x01, type = 'T').
   *
   * Payload layout (NFC Forum Text RTD):
   *   Byte 0  – status byte: bit 7 = encoding (0=UTF-8), bits 5–0 = lang length
   *   Bytes 1..langLen – IANA language code (ASCII)
   *   Remaining bytes  – text (UTF-8)
   *
   * NOTE: Ndef.Utils.textHelper.createTextRecord() does not exist in
   * react-native-nfc-manager v3. Build the payload manually.
   */
  static encodeText(text: string, languageCode: string = 'en'): Ndef.NdefRecord {
    console.log('Encoding text:', text, 'lang:', languageCode);

    const encoder = new TextEncoder();
    const langBytes = encoder.encode(languageCode);
    const textBytes = encoder.encode(text);

    // Status byte: UTF-8 (bit 7 = 0), lower 6 bits = language code length
    const statusByte = langBytes.length & 0x3f;

    const payloadBytes = new Uint8Array(1 + langBytes.length + textBytes.length);
    payloadBytes[0] = statusByte;
    payloadBytes.set(langBytes, 1);
    payloadBytes.set(textBytes, 1 + langBytes.length);

    const typeBytes = new Uint8Array([0x54]); // 'T'
    return Ndef.record(Ndef.TNF_WELL_KNOWN, typeBytes, [], payloadBytes);
  }

  /**
   * Encode a Well-Known URI record (TNF = 0x01, type = 'U').
   *
   * Payload layout (NFC Forum URI RTD):
   *   Byte 0  – URI identifier code (prefix abbreviation; 0x00 = none)
   *   Remaining bytes – URI suffix (UTF-8)
   *
   * We match the longest known prefix and replace it with its code.
   *
   * NOTE: Ndef.Utils.uriHelper.createUriRecord() does not exist in
   * react-native-nfc-manager v3. Build the payload manually.
   */
  static encodeUrl(url: string): Ndef.NdefRecord {
    console.log('Encoding URL:', url);

    // Ordered by descending length so longer prefixes are matched first
    const URI_PREFIXES: Array<[number, string]> = [
      [0x07, 'ftp://anonymous:anonymous@'],
      [0x02, 'https://www.'],
      [0x01, 'http://www.'],
      [0x04, 'https://'],
      [0x03, 'http://'],
      [0x05, 'tel:'],
      [0x06, 'mailto:'],
      [0x09, 'ftps://'],
      [0x0A, 'sftp://'],
      [0x08, 'ftp://ftp.'],
      [0x0D, 'ftp://'],
      [0x0B, 'smb://'],
      [0x0C, 'nfs://'],
      [0x0E, 'dav://'],
      [0x0F, 'news:'],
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
      [0x1A, 'btgoep://'],
      [0x1B, 'tcpobex://'],
      [0x1C, 'irdaobex://'],
      [0x1D, 'file://'],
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

  /**
   * Encode a vCard contact as a MIME record.
   *
   * MIME type: text/vcard
   *
   * BUG FIX: was previously encoded as a plain text record using the
   * non-existent Ndef.Utils.textHelper.createTextRecord(). vCard data must be
   * sent as TNF_MIME_MEDIA with MIME type "text/vcard" so readers can
   * identify and import the contact correctly.
   */
  static encodeVCard(vcard: { name: string; phone?: string; email?: string }): Ndef.NdefRecord {
    console.log('Encoding vCard:', vcard);

    let vcardString = `BEGIN:VCARD\r\nVERSION:3.0\r\nFN:${vcard.name}\r\n`;
    if (vcard.phone) vcardString += `TEL:${vcard.phone}\r\n`;
    if (vcard.email) vcardString += `EMAIL:${vcard.email}\r\n`;
    vcardString += 'END:VCARD';

    return this.encodeMime('text/vcard', vcardString);
  }

  /**
   * Encode Wi-Fi credentials as a MIME record.
   *
   * MIME type: application/vnd.wfa.wsc  (Wi-Fi Simple Configuration)
   *
   * BUG FIX: was previously encoded as a plain text record. The correct
   * approach is TNF_MIME_MEDIA with "application/vnd.wfa.wsc". The payload
   * uses the WFA WSC TLV binary format.  For broad compatibility we use the
   * human-readable "WIFI:" URI-like string inside the WSC MIME envelope,
   * which most Android NFC stack implementations accept when the MIME type is
   * set correctly.
   */
  static encodeWifi(wifi: { ssid: string; password: string; security: string }): Ndef.NdefRecord {
    console.log('Encoding WiFi:', wifi);

    let securityType: string;
    switch (wifi.security) {
      case 'WPA3':
        securityType = 'WPA3-SAE';
        break;
      case 'WPA2':
        securityType = 'WPA2-Personal';
        break;
      case 'WEP':
        securityType = 'WEP';
        break;
      default:
        securityType = 'None';
    }

    // WSC credential TLV (simplified; widely supported by Android)
    const encoder = new TextEncoder();
    const ssidBytes = encoder.encode(wifi.ssid);
    const passwordBytes = encoder.encode(wifi.password);
    const secBytes = encoder.encode(securityType);

    // Build minimal WSC binary: each attribute is [0xXXXX (2B type) | 0xXXXX (2B len) | value]
    // 0x1026 – SSID, 0x1027 – Network Key, 0x100F – Auth Type (as text for compat)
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

    // Credential TLV wrapping the three above
    const inner = new Uint8Array(ssidTlv.length + keyTlv.length + authTlv.length);
    let offset = 0;
    inner.set(ssidTlv, offset); offset += ssidTlv.length;
    inner.set(keyTlv, offset);  offset += keyTlv.length;
    inner.set(authTlv, offset);

    const credentialTlv = buildTlv(0x100e, inner);

    const mimeType = 'application/vnd.wfa.wsc';
    const mimeTypeBytes = encoder.encode(mimeType);
    return Ndef.record(Ndef.TNF_MIME_MEDIA, mimeTypeBytes, [], credentialTlv);
  }

  static encodeMime(mimeType: string, data: string): Ndef.NdefRecord {
    console.log('Encoding MIME:', mimeType, data);

    const encoder = new TextEncoder();
    const payload = encoder.encode(data);
    const typeBytes = encoder.encode(mimeType);

    return Ndef.record(Ndef.TNF_MIME_MEDIA, typeBytes, [], payload);
  }

  static encodeRaw(hexString: string): Ndef.NdefRecord {
    console.log('Encoding raw hex:', hexString);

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
        totalSize += 4; // NDEF header overhead
      }
      return totalSize;
    } catch (error) {
      console.error('Error calculating size:', error);
      return 0;
    }
  }
}