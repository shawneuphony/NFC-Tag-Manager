/**
 * ScanScreen
 *
 * Fix: After scanning, NDEF records are shown first (most useful info),
 * followed by tag metadata (ID, tech types, writable, size).
 */
import React from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { ParsedRecord } from '../../services/NFCService';
import { useScanFlow } from '../hooks/useScanFlow';

const ACCENT = '#6C63FF';

// ─── Record type badge colour map ─────────────────────────────────────────────

function recordColor(type: string): string {
  if (type === 'text') return '#007AFF';
  if (type === 'uri') return '#34C759';
  if (type.startsWith('mime:text/vcard')) return '#FF9500';
  if (type.startsWith('mime:application/vnd.wfa')) return '#AF52DE';
  return '#8E8E93';
}

function recordLabel(type: string): string {
  if (type === 'text') return 'TEXT';
  if (type === 'uri') return 'URI';
  if (type.startsWith('mime:text/vcard')) return 'VCARD';
  if (type.startsWith('mime:application/vnd.wfa')) return 'WI-FI';
  return type.toUpperCase().slice(0, 12);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function RecordCard({ record, index }: { record: ParsedRecord; index: number }) {
  const color = recordColor(record.type);
  const label = recordLabel(record.type);
  return (
    <View style={styles.recordCard}>
      <View style={[styles.recordBadge, { backgroundColor: color }]}>
        <Text style={styles.recordBadgeText}>{label}</Text>
      </View>
      <Text style={styles.recordPayload} selectable>
        {record.payload}
      </Text>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} selectable numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

// ─── State screens ────────────────────────────────────────────────────────────

function IdleState({ onStartScan }: { onStartScan: () => void }) {
  return (
    <View style={styles.centered}>
      <Text style={styles.heroIcon}>⬡</Text>
      <Text style={styles.title}>NFC Tag Scanner</Text>
      <Text style={styles.subtitle}>Tap a tag to read its contents</Text>
      <TouchableOpacity style={styles.primaryButton} onPress={onStartScan}>
        <Text style={styles.primaryButtonText}>Start Scan</Text>
      </TouchableOpacity>
    </View>
  );
}

function ScanningState({ onCancel }: { onCancel: () => void }) {
  return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={ACCENT} style={{ marginBottom: 24 }} />
      <Text style={styles.title}>Ready to Scan</Text>
      <Text style={styles.subtitle}>Hold your device near an NFC tag</Text>
      <TouchableOpacity style={styles.secondaryButton} onPress={onCancel}>
        <Text style={styles.secondaryButtonText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

function SuccessState({
  tagInfo,
  onReset,
}: {
  tagInfo: NonNullable<ReturnType<typeof useScanFlow>['tagInfo']>;
  onReset: () => void;
}) {
  return (
    <ScrollView
      contentContainerStyle={styles.successScroll}
      showsVerticalScrollIndicator={false}
    >
      {/* ── RECORDS FIRST ── */}
      {tagInfo.ndefRecords.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>
            NDEF RECORDS ({tagInfo.ndefRecords.length})
          </Text>
          {tagInfo.ndefRecords.map((record, i) => (
            <RecordCard key={i} record={record} index={i} />
          ))}
        </View>
      ) : (
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>NDEF RECORDS</Text>
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No NDEF records on this tag</Text>
          </View>
        </View>
      )}

      {/* ── TAG INFO SECOND ── */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>TAG INFO</Text>
        <View style={styles.infoCard}>
          <InfoRow label="Tag ID" value={tagInfo.id || 'Unknown'} />
          <View style={styles.divider} />
          <InfoRow
            label="Technologies"
            value={tagInfo.techTypes.join(', ') || 'None'}
          />
          <View style={styles.divider} />
          <InfoRow label="Writable" value={tagInfo.isWritable ? 'Yes' : 'No (Read-only)'} />
          <View style={styles.divider} />
          <InfoRow label="Capacity" value={`${tagInfo.maxSize} bytes`} />
        </View>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={onReset}>
        <Text style={styles.primaryButtonText}>Scan Another Tag</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function ErrorState({ error, onReset }: { error: string; onReset: () => void }) {
  return (
    <View style={styles.centered}>
      <Text style={styles.errorIcon}>⚠</Text>
      <Text style={styles.title}>Scan Failed</Text>
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity style={styles.primaryButton} onPress={onReset}>
        <Text style={styles.primaryButtonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function ScanScreen() {
  const { status, tagInfo, error, startScan, stopScan, reset } = useScanFlow();

  return (
    <SafeAreaView style={styles.container}>
      {status === 'idle' && <IdleState onStartScan={startScan} />}
      {status === 'scanning' && <ScanningState onCancel={stopScan} />}
      {status === 'success' && tagInfo && (
        <SuccessState tagInfo={tagInfo} onReset={reset} />
      )}
      {status === 'error' && (
        <ErrorState error={error ?? 'An unknown error occurred.'} onReset={reset} />
      )}
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  heroIcon: {
    fontSize: 80,
    color: ACCENT,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 32,
  },
  successScroll: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8E8E93',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  recordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  recordBadge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingVertical: 3,
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  recordBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  recordPayload: {
    fontSize: 15,
    color: '#1C1C1E',
    lineHeight: 22,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#8E8E93',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  infoLabel: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
    flexShrink: 0,
    marginRight: 12,
  },
  infoValue: {
    fontSize: 14,
    color: '#1C1C1E',
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E5EA',
    marginHorizontal: 16,
  },
  primaryButton: {
    backgroundColor: ACCENT,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  secondaryButton: {
    borderWidth: 1.5,
    borderColor: ACCENT,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 48,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: ACCENT,
    fontSize: 17,
    fontWeight: '600',
  },
  errorIcon: {
    fontSize: 56,
    color: '#FF3B30',
    marginBottom: 16,
  },
  errorText: {
    fontSize: 15,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 24,
  },
});