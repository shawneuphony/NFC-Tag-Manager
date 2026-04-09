// src/features/scan/ScanScreen.tsx
//
// Redesign: karata.tech aesthetic — cream background, dark navy text,
// lime-green accent, large bold typography, clean card surfaces.
//
// Role-gating: technical tag metadata (ID, tech types, capacity, writable)
// is hidden behind the 'staff' role. Members see only decoded record content.

import { useScanFlow } from '@/src/features/scan/hooks/useScanFlow';
import { useRole } from '@/src/lib/auth/RoleContext';
import type { ParsedRecord } from '@/src/lib/nfc/NFCService';
import { useTheme } from '@/src/theme/useTheme';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

function recordIcon(type: string): string {
  if (type === 'text') return '✦';
  if (type === 'uri') return '↗';
  if (type.startsWith('mime:text/vcard')) return '◈';
  if (type.startsWith('mime:application/vnd.wfa')) return '⌗';
  return '◉';
}

function recordLabel(type: string): string {
  if (type === 'text') return 'Text';
  if (type === 'uri') return 'Link';
  if (type.startsWith('mime:text/vcard')) return 'Contact';
  if (type.startsWith('mime:application/vnd.wfa')) return 'Wi-Fi';
  return 'Data';
}

function RecordCard({ record, colors }: { record: ParsedRecord; colors: any }) {
  return (
    <View style={[cardStyles.wrap, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={cardStyles.labelRow}>
        <Text style={[cardStyles.icon, { color: colors.textSecondary }]}>{recordIcon(record.type)}</Text>
        <Text style={[cardStyles.label, { color: colors.textSecondary }]}>{recordLabel(record.type)}</Text>
      </View>
      <Text style={[cardStyles.payload, { color: colors.textPrimary }]} selectable>
        {record.payload}
      </Text>
    </View>
  );
}

function MetaRow({ label, value, colors }: { label: string; value: string; colors: any }) {
  return (
    <View style={[metaStyles.row, { borderBottomColor: colors.border }]}>
      <Text style={[metaStyles.label, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[metaStyles.value, { color: colors.textPrimary, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }]} selectable>
        {value}
      </Text>
    </View>
  );
}

function IdleState({ onStartScan, colors }: { onStartScan: () => void; colors: any }) {
  return (
    <View style={[styles.centered, { backgroundColor: colors.background }]}>
      <View style={[styles.idleBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.idleBadgeText, { color: colors.textSecondary }]}>NFC Tag Manager</Text>
      </View>
      <Text style={[styles.heroHeading, { color: colors.textPrimary }]}>
        Scan a{'\n'}Tag.
      </Text>
      <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
        Hold your phone near any NFC tag to read its contents.
      </Text>
      <TouchableOpacity
        style={[styles.ctaButton, { backgroundColor: colors.accent }]}
        onPress={onStartScan}
        activeOpacity={0.85}
      >
        <Text style={[styles.ctaButtonText, { color: colors.accentText }]}>Start Scanning</Text>
        <Text style={[styles.ctaArrow, { color: colors.accentText }]}>→</Text>
      </TouchableOpacity>
    </View>
  );
}

function ScanningState({ onCancel, colors }: { onCancel: () => void; colors: any }) {
  return (
    <View style={[styles.centered, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.textPrimary} style={{ marginBottom: 32 }} />
      <Text style={[styles.heroHeading, { color: colors.textPrimary }]}>
        Ready.
      </Text>
      <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
        Hold your device near an NFC tag.
      </Text>
      <TouchableOpacity
        style={[styles.outlineButton, { borderColor: colors.borderStrong }]}
        onPress={onCancel}
      >
        <Text style={[styles.outlineButtonText, { color: colors.textPrimary }]}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

function SuccessState({
  tagInfo,
  onReset,
  colors,
  isStaff,
}: {
  tagInfo: NonNullable<ReturnType<typeof useScanFlow>['tagInfo']>;
  onReset: () => void;
  colors: any;
  isStaff: boolean;
}) {
  const [showMeta, setShowMeta] = useState(false);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.successScroll, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.successHeader}>
        <Text style={[styles.successHeading, { color: colors.textPrimary }]}>Tag read.</Text>
        <View style={[styles.countPill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.countPillText, { color: colors.textSecondary }]}>
            {tagInfo.ndefRecords.length} {tagInfo.ndefRecords.length === 1 ? 'record' : 'records'}
          </Text>
        </View>
      </View>

      {/* Records — always visible */}
      {tagInfo.ndefRecords.length > 0 ? (
        <View style={styles.section}>
          {tagInfo.ndefRecords.map((record, i) => (
            <RecordCard key={i} record={record} colors={colors} />
          ))}
        </View>
      ) : (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No NDEF records on this tag</Text>
        </View>
      )}

      {/* Technical metadata — staff only */}
      {isStaff && (
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.metaToggle}
            onPress={() => setShowMeta((v) => !v)}
            activeOpacity={0.7}
          >
            <Text style={[styles.metaToggleLabel, { color: colors.textSecondary }]}>
              Technical details
            </Text>
            <View style={[styles.staffBadge, { backgroundColor: colors.accent }]}>
              <Text style={[styles.staffBadgeText, { color: colors.accentText }]}>Staff</Text>
            </View>
            <Text style={[styles.metaChevron, { color: colors.textTertiary }]}>
              {showMeta ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>

          {showMeta && (
            <View style={[styles.metaCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <MetaRow label="Tag ID" value={tagInfo.id || 'Unknown'} colors={colors} />
              <MetaRow label="Technologies" value={tagInfo.techTypes.join(', ') || 'None'} colors={colors} />
              <MetaRow label="Writable" value={tagInfo.isWritable ? 'Yes' : 'No'} colors={colors} />
              <MetaRow label="Capacity" value={`${tagInfo.maxSize} bytes`} colors={colors} />
            </View>
          )}
        </View>
      )}

      <TouchableOpacity
        style={[styles.ctaButton, { backgroundColor: colors.primary, marginTop: 8 }]}
        onPress={onReset}
        activeOpacity={0.85}
      >
        <Text style={[styles.ctaButtonText, { color: colors.primaryText }]}>Scan Another</Text>
        <Text style={[styles.ctaArrow, { color: colors.primaryText }]}>→</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function ErrorState({ error, onReset, colors }: { error: string; onReset: () => void; colors: any }) {
  return (
    <View style={[styles.centered, { backgroundColor: colors.background }]}>
      <Text style={[styles.heroHeading, { color: colors.textPrimary }]}>Failed.</Text>
      <Text style={[styles.heroSub, { color: colors.danger }]}>{error}</Text>
      <TouchableOpacity
        style={[styles.ctaButton, { backgroundColor: colors.accent }]}
        onPress={onReset}
        activeOpacity={0.85}
      >
        <Text style={[styles.ctaButtonText, { color: colors.accentText }]}>Try Again</Text>
        <Text style={[styles.ctaArrow, { color: colors.accentText }]}>→</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function ScanScreen() {
  const { status, tagInfo, error, startScan, stopScan, reset } = useScanFlow();
  const { colors } = useTheme();
  const { isStaff } = useRole();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {status === 'idle' && <IdleState onStartScan={startScan} colors={colors} />}
      {status === 'scanning' && <ScanningState onCancel={stopScan} colors={colors} />}
      {status === 'success' && tagInfo && (
        <SuccessState tagInfo={tagInfo} onReset={reset} colors={colors} isStaff={isStaff} />
      )}
      {status === 'error' && (
        <ErrorState error={error ?? 'An unknown error occurred.'} onReset={reset} colors={colors} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, paddingHorizontal: 28, justifyContent: 'center' },
  idleBadge: {
    alignSelf: 'flex-start',
    borderWidth: 0.5,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginBottom: 24,
  },
  idleBadgeText: { fontSize: 12, fontWeight: '500', letterSpacing: 0.2 },
  heroHeading: {
    fontSize: 52,
    fontWeight: '700',
    letterSpacing: -1.5,
    lineHeight: 58,
    marginBottom: 16,
  },
  heroSub: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 40,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 50,
    alignSelf: 'stretch',
  },
  ctaButtonText: { fontSize: 16, fontWeight: '600' },
  ctaArrow: { fontSize: 18, fontWeight: '400' },
  outlineButton: {
    borderWidth: 1,
    borderRadius: 50,
    paddingVertical: 16,
    paddingHorizontal: 40,
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  outlineButtonText: { fontSize: 16, fontWeight: '600' },
  successScroll: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 48 },
  successHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  successHeading: { fontSize: 40, fontWeight: '700', letterSpacing: -1 },
  countPill: {
    borderWidth: 0.5,
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  countPillText: { fontSize: 12, fontWeight: '500' },
  section: { marginBottom: 16 },
  emptyCard: {
    borderWidth: 0.5,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: { fontSize: 15 },
  metaToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  metaToggleLabel: { fontSize: 13, fontWeight: '500', flex: 1 },
  staffBadge: {
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  staffBadgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
  metaChevron: { fontSize: 10 },
  metaCard: {
    borderWidth: 0.5,
    borderRadius: 16,
    overflow: 'hidden',
  },
  danger: '#EF4444',
});

const cardStyles = StyleSheet.create({
  wrap: {
    borderWidth: 0.5,
    borderRadius: 16,
    padding: 18,
    marginBottom: 10,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  icon: { fontSize: 14 },
  label: { fontSize: 11, fontWeight: '600', letterSpacing: 0.5, textTransform: 'uppercase' },
  payload: { fontSize: 17, lineHeight: 26, fontWeight: '400' },
});

const metaStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: { fontSize: 13, fontWeight: '500' },
  value: { fontSize: 12, flex: 1, textAlign: 'right', marginLeft: 12 },
});