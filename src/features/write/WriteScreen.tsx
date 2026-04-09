// src/features/write/WriteScreen.tsx
//
// Redesign: karata.tech aesthetic
// Multi-record: users build a list of records before writing. Each record
// can be a different type. All records are written to the tag in one operation.

import { useWriteFlow } from '@/src/features/write/hooks/useWriteFlow';
import { StepChooseType } from '@/src/features/write/steps/StepChooseType';
import { StepCompose } from '@/src/features/write/steps/StepCompose';
import { StepOptions } from '@/src/features/write/steps/StepOptions';
import type { PayloadData, PayloadType, RecordEntry, WriteOptions } from '@/src/features/write/types';
import { NdefEncoder } from '@/src/lib/nfc/NdefEncoder';
import { useTheme } from '@/src/theme/useTheme';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

let _idCounter = 0;
function makeId() { return `rec_${++_idCounter}_${Date.now()}`; }

function recordTypeLabel(type: PayloadType): string {
  const map: Record<PayloadType, string> = {
    text: 'Text', url: 'URL', vcard: 'vCard',
    mime: 'MIME', wifi: 'Wi-Fi', raw: 'Raw',
  };
  return map[type] ?? type;
}

const DEFAULT_OPTIONS: WriteOptions = { lockTag: false, passwordProtect: false, batchMode: false };

function defaultData(type: PayloadType): PayloadData {
  const map: Record<PayloadType, PayloadData> = {
    text: { message: '', language: 'en' },
    url: { url: '' },
    vcard: { name: '' },
    mime: { mimeType: '', data: '' },
    wifi: { ssid: '', password: '', security: 'WPA2' },
    raw: { hex: '' },
  };
  return map[type];
}

// ─── Waiting ──────────────────────────────────────────────────────────────────

function WaitingScreen({ onCancel, colors }: { onCancel: () => void; colors: any }) {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.15, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View style={[styles.overlay, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.pulseCircle, { backgroundColor: colors.accent, transform: [{ scale: pulse }] }]}>
        <Text style={[styles.pulseIcon, { color: colors.accentText }]}>⬡</Text>
      </Animated.View>
      <Text style={[styles.overlayHeading, { color: colors.textPrimary }]}>Hold still.</Text>
      <Text style={[styles.overlaySub, { color: colors.textSecondary }]}>Waiting for a tag…</Text>
      <TouchableOpacity
        style={[styles.outlineButton, { borderColor: colors.borderStrong }]}
        onPress={onCancel}
      >
        <Text style={[styles.outlineButtonText, { color: colors.textPrimary }]}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Success ──────────────────────────────────────────────────────────────────

function SuccessScreen({
  onWriteSame, onReset, colors,
}: { onWriteSame: () => void; onReset: () => void; colors: any }) {
  return (
    <View style={[styles.overlay, { backgroundColor: colors.background }]}>
      <View style={[styles.successMark, { backgroundColor: colors.accent }]}>
        <Text style={[styles.successMarkText, { color: colors.accentText }]}>✓</Text>
      </View>
      <Text style={[styles.overlayHeading, { color: colors.textPrimary }]}>Written.</Text>
      <Text style={[styles.overlaySub, { color: colors.textSecondary }]}>Your NFC tag has been programmed.</Text>
      <TouchableOpacity
        style={[styles.ctaButton, { backgroundColor: colors.primary }]}
        onPress={onWriteSame}
        activeOpacity={0.85}
      >
        <Text style={[styles.ctaText, { color: colors.primaryText }]}>Write same payload</Text>
        <Text style={[styles.ctaArrow, { color: colors.primaryText }]}>→</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.outlineButton, { borderColor: colors.borderStrong, marginTop: 12 }]}
        onPress={onReset}
      >
        <Text style={[styles.outlineButtonText, { color: colors.textPrimary }]}>Write new content</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Error ────────────────────────────────────────────────────────────────────

function ErrorScreen({
  error, onRetry, onReset, colors,
}: { error: string; onRetry: () => void; onReset: () => void; colors: any }) {
  return (
    <View style={[styles.overlay, { backgroundColor: colors.background }]}>
      <Text style={[styles.overlayHeading, { color: colors.textPrimary }]}>Failed.</Text>
      <Text style={[styles.errorMsg, { color: colors.danger }]}>{error}</Text>
      <TouchableOpacity
        style={[styles.ctaButton, { backgroundColor: colors.accent }]}
        onPress={onRetry}
        activeOpacity={0.85}
      >
        <Text style={[styles.ctaText, { color: colors.accentText }]}>Try again</Text>
        <Text style={[styles.ctaArrow, { color: colors.accentText }]}>→</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.outlineButton, { borderColor: colors.borderStrong, marginTop: 12 }]}
        onPress={onReset}
      >
        <Text style={[styles.outlineButtonText, { color: colors.textPrimary }]}>Start over</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Record list ──────────────────────────────────────────────────────────────

function RecordList({
  records,
  onRemove,
  onAddAnother,
  onContinue,
  totalBytes,
  colors,
}: {
  records: RecordEntry[];
  onRemove: (id: string) => void;
  onAddAnother: () => void;
  onContinue: () => void;
  totalBytes: number;
  colors: any;
}) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.listScroll, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.listHeading, { color: colors.textPrimary }]}>Records</Text>
        <Text style={[styles.listSub, { color: colors.textSecondary }]}>
          {records.length} record{records.length !== 1 ? 's' : ''} · {totalBytes} bytes
        </Text>

        {records.map((rec, i) => (
          <View
            key={rec.id}
            style={[styles.recordRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={styles.recordRowLeft}>
              <Text style={[styles.recordRowIndex, { color: colors.textTertiary }]}>{i + 1}</Text>
              <View>
                <Text style={[styles.recordRowType, { color: colors.textPrimary }]}>
                  {recordTypeLabel(rec.type)}
                </Text>
                <Text style={[styles.recordRowPreview, { color: colors.textSecondary }]} numberOfLines={1}>
                  {summaryOf(rec)}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => onRemove(rec.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={[styles.removeBtn, { color: colors.textTertiary }]}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.addRow, { borderColor: colors.border }]}
          onPress={onAddAnother}
          activeOpacity={0.7}
        >
          <Text style={[styles.addRowText, { color: colors.textSecondary }]}>+ Add another record</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={[styles.bottomBar, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[styles.ctaButton, { backgroundColor: colors.accent, flex: 1 }]}
          onPress={onContinue}
          activeOpacity={0.85}
          disabled={records.length === 0}
        >
          <Text style={[styles.ctaText, { color: colors.accentText }]}>Write to tag</Text>
          <Text style={[styles.ctaArrow, { color: colors.accentText }]}>→</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function summaryOf(rec: RecordEntry): string {
  const d = rec.data as any;
  if (rec.type === 'text') return d.message || '–';
  if (rec.type === 'url') return d.url || '–';
  if (rec.type === 'vcard') return d.name || '–';
  if (rec.type === 'wifi') return d.ssid || '–';
  if (rec.type === 'mime') return d.mimeType || '–';
  if (rec.type === 'raw') return d.hex?.slice(0, 24) || '–';
  return '–';
}

// ─── Main ─────────────────────────────────────────────────────────────────────

type Screen = 'list' | 'chooseType' | 'compose' | 'options' | 'waiting';

export default function WriteScreen() {
  const { colors } = useTheme();
  const { status, error, startWrite, writeSamePayload, cancelWrite, reset } = useWriteFlow();

  const [screen, setScreen] = useState<Screen>('list');
  const [records, setRecords] = useState<RecordEntry[]>([]);
  const [options, setOptions] = useState<WriteOptions>(DEFAULT_OPTIONS);

  // Editing state for a record being composed
  const [editingType, setEditingType] = useState<PayloadType>('text');
  const [editingData, setEditingData] = useState<PayloadData>(defaultData('text'));

  const totalBytes = NdefEncoder.calculateMultiSize(records);

  const handleSelectType = useCallback((t: PayloadType) => {
    setEditingType(t);
    setEditingData(defaultData(t));
    setScreen('compose');
  }, []);

  const handleComposeBack = useCallback(() => setScreen('chooseType'), []);

  const handleComposeContinue = useCallback(() => {
    setRecords((prev) => [...prev, { id: makeId(), type: editingType, data: editingData }]);
    setScreen('list');
  }, [editingType, editingData]);

  const handleRemove = useCallback((id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleOptionsComplete = useCallback(() => {
    setScreen('waiting');
    startWrite(records);
  }, [records, startWrite]);

  const handleWriteSame = useCallback(() => {
    setScreen('waiting');
    writeSamePayload();
  }, [writeSamePayload]);

  const handleCancel = useCallback(() => {
    cancelWrite();
    setScreen('options');
  }, [cancelWrite]);

  const handleReset = useCallback(() => {
    reset();
    setRecords([]);
    setOptions(DEFAULT_OPTIONS);
    setScreen('list');
  }, [reset]);

  const payloadSize = {
    bytes: NdefEncoder.calculateSize({ type: editingType, data: editingData }),
    maxSize: 888,
    percentage: Math.min(100, Math.round((NdefEncoder.calculateSize({ type: editingType, data: editingData }) / 888) * 100)),
  };

  if (status === 'success') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <SuccessScreen onWriteSame={handleWriteSame} onReset={handleReset} colors={colors} />
      </SafeAreaView>
    );
  }
  if (status === 'error') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ErrorScreen error={error ?? 'Unknown error'} onRetry={handleWriteSame} onReset={handleReset} colors={colors} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {screen === 'list' && (
        <RecordList
          records={records}
          onRemove={handleRemove}
          onAddAnother={() => setScreen('chooseType')}
          onContinue={() => setScreen('options')}
          totalBytes={totalBytes}
          colors={colors}
        />
      )}
      {screen === 'chooseType' && (
        <StepChooseType
          selectedType={editingType}
          onSelectType={handleSelectType}
          onContinue={() => setScreen('compose')}
          onBack={() => setScreen('list')}
        />
      )}
      {screen === 'compose' && (
        <StepCompose
          payloadType={editingType}
          payloadData={editingData}
          onUpdateData={(partial) => setEditingData((prev) => ({ ...prev, ...partial } as PayloadData))}
          onBack={handleComposeBack}
          onContinue={handleComposeContinue}
          payloadSize={payloadSize}
          continueLabel="Add record"
        />
      )}
      {screen === 'options' && (
        <StepOptions
          options={options}
          onUpdateOptions={(partial) => setOptions((prev) => ({ ...prev, ...partial }))}
          onBack={() => setScreen('list')}
          onContinue={handleOptionsComplete}
        />
      )}
      {screen === 'waiting' && (
        <WaitingScreen onCancel={handleCancel} colors={colors} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  pulseCircle: {
    width: 130, height: 130, borderRadius: 65,
    alignItems: 'center', justifyContent: 'center', marginBottom: 32,
  },
  pulseIcon: { fontSize: 56 },
  successMark: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  successMarkText: { fontSize: 36, fontWeight: '700' },
  overlayHeading: { fontSize: 48, fontWeight: '700', letterSpacing: -1.5, marginBottom: 10 },
  overlaySub: { fontSize: 16, lineHeight: 24, marginBottom: 40, textAlign: 'center' },
  errorMsg: { fontSize: 15, textAlign: 'center', marginBottom: 32 },
  ctaButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 18, paddingHorizontal: 24, borderRadius: 50,
  },
  ctaText: { fontSize: 16, fontWeight: '600' },
  ctaArrow: { fontSize: 18 },
  outlineButton: {
    borderWidth: 1, borderRadius: 50, paddingVertical: 16,
    paddingHorizontal: 40, alignItems: 'center', alignSelf: 'stretch',
  },
  outlineButtonText: { fontSize: 16, fontWeight: '500' },
  listScroll: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 24 },
  listHeading: { fontSize: 40, fontWeight: '700', letterSpacing: -1, marginBottom: 4 },
  listSub: { fontSize: 14, marginBottom: 24 },
  recordRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 0.5, borderRadius: 14, padding: 16, marginBottom: 10,
  },
  recordRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  recordRowIndex: { fontSize: 13, fontWeight: '600', minWidth: 18 },
  recordRowType: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  recordRowPreview: { fontSize: 12, maxWidth: 220 },
  removeBtn: { fontSize: 16 },
  addRow: {
    borderWidth: 1, borderStyle: 'dashed', borderRadius: 14,
    padding: 16, alignItems: 'center', marginTop: 4,
  },
  addRowText: { fontSize: 14, fontWeight: '500' },
  bottomBar: {
    padding: 16, borderTopWidth: 0.5,
  },
  danger: '#EF4444',
});