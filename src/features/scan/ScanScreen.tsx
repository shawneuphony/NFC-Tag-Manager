// src/features/scan/ScanScreen.tsx
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { ScanRing } from './components/ScanRing';
import { TagResultCard } from './components/TagResultCard';
import { useScanFlow } from './hooks/useScanFlow';

export const ScanScreen: React.FC = () => {
  const { colors } = useTheme();
  const { state, startScan, stopScan, reset, saveToHistory } = useScanFlow();

  const handleSaveToHistory = useCallback(async () => {
    if (state.currentTag) {
      await saveToHistory(state.currentTag);
    }
  }, [state.currentTag, saveToHistory]);

  const handleWriteSame = useCallback(() => {
    console.log('Write same payload tapped for tag:', state.currentTag?.uid);
  }, [state.currentTag]);

  const renderContent = () => {
    switch (state.status) {
      case 'idle':
        return (
          <View style={styles.centeredContent}>
            <ScanRing status="idle" />
            <Text style={[styles.primaryLabel, { color: colors.textPrimary }]}>
              Ready to scan
            </Text>
            <Text style={[styles.secondaryLabel, { color: colors.textSecondary }]}>
              Tap the button below and hold your phone near an NFC tag
            </Text>
            <TouchableOpacity
              style={[styles.scanButton, { backgroundColor: colors.info }]}
              onPress={startScan}
              activeOpacity={0.8}
            >
              <Ionicons name="radio-outline" size={20} color="#fff" />
              <Text style={styles.scanButtonText}>Start scan</Text>
            </TouchableOpacity>
          </View>
        );

      case 'scanning':
        return (
          <View style={styles.centeredContent}>
            <ScanRing status="scanning" />
            <Text style={[styles.primaryLabel, { color: colors.textPrimary }]}>
              Scanning…
            </Text>
            <Text style={[styles.secondaryLabel, { color: colors.textSecondary }]}>
              Hold your phone near an NFC tag
            </Text>
            <TouchableOpacity
              style={[styles.cancelButton, { borderColor: colors.border }]}
              onPress={stopScan}
              activeOpacity={0.8}
            >
              <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        );

      case 'success':
        return (
          <View style={styles.successContainer}>
            <View
              style={[
                styles.successIndicator,
                { backgroundColor: colors.success + '20' },
              ]}
            >
              <ScanRing status="success" />
              <Text style={[styles.successText, { color: colors.success }]}>
                Tag detected!
              </Text>
              <Text style={[styles.recordCount, { color: colors.textSecondary }]}>
                {state.currentTag?.ndefRecords.length || 0} NDEF record(s) found
              </Text>
            </View>

            {state.currentTag && (
              <TagResultCard
                tag={state.currentTag}
                onSaveToHistory={handleSaveToHistory}
                onWriteSame={handleWriteSame}
              />
            )}

            <TouchableOpacity
              style={[styles.scanAgainButton, { borderColor: colors.border }]}
              onPress={reset}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={16} color={colors.textSecondary} />
              <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>
                Scan again
              </Text>
            </TouchableOpacity>
          </View>
        );

      case 'error':
        return (
          <View style={styles.centeredContent}>
            <ScanRing status="error" />
            <Text style={[styles.primaryLabel, { color: colors.textPrimary }]}>
              Scan failed
            </Text>
            <Text style={[styles.errorLabel, { color: colors.danger }]}>
              {state.error || 'An unknown error occurred'}
            </Text>
            <TouchableOpacity
              style={[styles.scanButton, { backgroundColor: colors.info }]}
              onPress={startScan}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={20} color="#fff" />
              <Text style={styles.scanButtonText}>Try again</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cancelButton, { borderColor: colors.border }]}
              onPress={reset}
              activeOpacity={0.8}
            >
              <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>
                Dismiss
              </Text>
            </TouchableOpacity>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Scan tag</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
  scrollContent: {
    flexGrow: 1,
  },
  centeredContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
  },
  successIndicator: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  primaryLabel: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  secondaryLabel: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  successText: {
    fontSize: 18,
    fontWeight: '600',
  },
  recordCount: {
    fontSize: 13,
  },
  errorLabel: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 0.5,
  },
  scanAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 0.5,
    marginTop: 12,
    marginBottom: 24,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});