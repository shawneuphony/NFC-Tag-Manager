import NfcManager, { Ndef, NdefRecord, NfcTech, TagEvent } from 'react-native-nfc-manager';

// URI prefix table per NFC Forum URI Record Type Definition spec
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
  0x0a: 'sftp://',
  0x0b: 'smb://',
  0x0c: 'nfs://',
  0x0d: 'ftp://',
  0x0e: 'dav://',
  0x0f: 'news:',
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
  0x1a: 'btgoep://',
  0x1b: 'tcpobex://',
  0x1c: 'irdaobex://',
  0x1d: 'file://',
  0x1e: 'urn:epc:id:',
  0x1f: 'urn:epc:tag:',
  0x20: 'urn:epc:pat:',
  0x21: 'urn:epc:raw:',
  0x22: 'urn:epc:',
  0x23: 'urn:nfc:',
};

function decodeTextPayload(payload: number[]): string {
  if (!payload || payload.length === 0) return '';
  const statusByte = payload[0];
  const langCodeLen = statusByte & 0x3f;
  const isUtf16 = (statusByte & 0x80) !== 0;
  const textBytes = payload.slice(1 + langCodeLen);
  try {
    return Buffer.from(textBytes).toString(isUtf16 ? 'utf16le' : 'utf8');
  } catch {
    return String.fromCharCode(...textBytes);
  }
}

function decodeUriPayload(payload: number[]): string {
  if (!payload || payload.length === 0) return '';
  const prefixCode = payload[0];
  const prefix = URI_PREFIX_MAP[prefixCode] ?? '';
  const uriBytes = payload.slice(1);
  const uriSuffix = Buffer.from(uriBytes).toString('utf8');
  return prefix + uriSuffix;
}

export interface ParsedRecord {
  type: string;
  payload: string;
  raw: NdefRecord;
}

export function parseNdefRecord(record: NdefRecord): ParsedRecord {
  const tnf = record.tnf;
  const type = record.type ? String.fromCharCode(...(record.type as number[])) : '';
  const payload = (record.payload as number[] | undefined) ?? [];

  if (tnf === Ndef.TNF_WELL_KNOWN && type === 'T') {
    return { type: 'text', payload: decodeTextPayload(payload), raw: record };
  }
  if (tnf === Ndef.TNF_WELL_KNOWN && type === 'U') {
    return { type: 'uri', payload: decodeUriPayload(payload), raw: record };
  }
  if (tnf === Ndef.TNF_MIME_MEDIA) {
    return {
      type: `mime:${type}`,
      payload: Buffer.from(payload).toString('utf8'),
      raw: record,
    };
  }
  return {
    type: `unknown(tnf=${tnf})`,
    payload: Buffer.from(payload).toString('hex'),
    raw: record,
  };
}

export interface TagInfo {
  id: string;
  techTypes: string[];
  isWritable: boolean;
  maxSize: number;
  ndefRecords: ParsedRecord[];
}

function buildTagInfo(tag: TagEvent): TagInfo {
  const ndefMessage = tag.ndefMessage ?? [];
  const ndefTag = (tag as any).ndefTag ?? {};
  const isWritable: boolean = Boolean(
    ndefTag.isWritable ?? (tag as any).isWritable ?? false,
  );
  const maxSize: number = ndefTag.maxSize ?? (tag as any).maxSize ?? 0;
  const ndefRecords = ndefMessage.map(parseNdefRecord);
  const idBytes: number[] = (tag.id as unknown as number[]) ?? [];
  const id = idBytes
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(':')
    .toUpperCase();
  return { id, techTypes: tag.techTypes ?? [], isWritable, maxSize, ndefRecords };
}

class NFCService {
  private initialized = false;

  async init(): Promise<boolean> {
    try {
      const supported = await NfcManager.isSupported();
      if (!supported) return false;
      await NfcManager.start();
      this.initialized = true;
      return true;
    } catch (error) {
      console.error('[NFCService] init error:', error);
      return false;
    }
  }

  async isEnabled(): Promise<boolean> {
    try {
      return await NfcManager.isEnabled();
    } catch {
      return false;
    }
  }

  async scanTag(): Promise<TagInfo> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);
      const tag = await NfcManager.getTag();
      if (!tag) throw new Error('No tag found');
      return buildTagInfo(tag);
    } finally {
      await this.cancelScan();
    }
  }

  /**
   * Write NDEF records to a tag.
   * requestTechnology suspends until the user physically taps a tag —
   * so this naturally writes the moment the tag is detected, with no button needed.
   */
  async writeNdef(records: NdefRecord[]): Promise<void> {
    try {
      await NfcManager.requestTechnology(NfcTech.Ndef);
      const bytes = Ndef.encodeMessage(records);
      await NfcManager.ndefHandler.writeNdefMessage(bytes);
    } finally {
      await this.cancelScan();
    }
  }

  async cancelScan(): Promise<void> {
    try {
      await NfcManager.cancelTechnologyRequest();
    } catch {
      // always safe to ignore
    }
  }

  cleanup(): void {
    NfcManager.stop().catch(() => {});
  }
}

export default new NFCService();