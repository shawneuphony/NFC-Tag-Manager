// app/(tabs)/index.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNFC } from '../../src/lib/nfc/NFCProvider';
import { useTheme } from '../../src/theme/useTheme';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { isSupported, isEnabled, isNativeAvailable, checkNFCStatus } = useNFC();
  const [nfcStatus, setNfcStatus] = useState<'ready' | 'disabled' | 'unsupported' | 'unavailable'>('unavailable');

  useEffect(() => {
    checkNFCStatus();
  }, []);

  useEffect(() => {
    if (!isNativeAvailable) {
      setNfcStatus('unavailable');
    } else if (!isSupported) {
      setNfcStatus('unsupported');
    } else if (!isEnabled) {
      setNfcStatus('disabled');
    } else {
      setNfcStatus('ready');
    }
  }, [isNativeAvailable, isSupported, isEnabled]);

  const getNFCStatusBadge = () => {
    switch (nfcStatus) {
      case 'ready':
        return (
          <View style={[styles.statusBadge, { backgroundColor: colors.success + '20' }]}>
            <Ionicons name="checkmark-circle" size={12} color={colors.success} />
            <Text style={[styles.statusText, { color: colors.success }]}>NFC Ready</Text>
          </View>
        );
      case 'disabled':
        return (
          <View style={[styles.statusBadge, { backgroundColor: colors.warning + '20' }]}>
            <Ionicons name="alert-circle" size={12} color={colors.warning} />
            <Text style={[styles.statusText, { color: colors.warning }]}>NFC Disabled</Text>
          </View>
        );
      case 'unsupported':
        return (
          <View style={[styles.statusBadge, { backgroundColor: colors.danger + '20' }]}>
            <Ionicons name="close-circle" size={12} color={colors.danger} />
            <Text style={[styles.statusText, { color: colors.danger }]}>NFC Not Supported</Text>
          </View>
        );
      case 'unavailable':
        return (
          <View style={[styles.statusBadge, { backgroundColor: colors.warning + '20' }]}>
            <Ionicons name="warning-outline" size={12} color={colors.warning} />
            <Text style={[styles.statusText, { color: colors.warning }]}>Dev Build Required</Text>
          </View>
        );
    }
  };

  const isActionable = nfcStatus === 'ready';

  const handleScan = () => {
    if (!isActionable) return;
    router.push('/(tabs)/scan');
  };

  const handleWrite = () => {
    if (!isActionable) return;
    router.push('/(tabs)/write');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>NFC Tag Manager</Text>
        {getNFCStatusBadge()}
      </View>

      {nfcStatus === 'unavailable' && (
        <View style={[styles.devBanner, { backgroundColor: colors.warning + '18', borderColor: colors.warning + '40' }]}>
          <Ionicons name="construct-outline" size={16} color={colors.warning} />
          <Text style={[styles.devBannerText, { color: colors.warning }]}>
            NFC requires a development build — not supported in Expo Go.
          </Text>
        </View>
      )}

      <View style={styles.content}>
        <TouchableOpacity
          style={[
            styles.fab,
            {
              backgroundColor: isActionable ? colors.info : colors.border,
              opacity: isActionable ? 1 : 0.5,
            },
          ]}
          onPress={handleScan}
          activeOpacity={0.9}
          disabled={!isActionable}
        >
          <Ionicons name="radio-outline" size={48} color="#fff" />
          <Text style={styles.fabText}>Scan Tag</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.writeButton,
            {
              borderColor: colors.border,
              opacity: isActionable ? 1 : 0.5,
            },
          ]}
          onPress={handleWrite}
          disabled={!isActionable}
        >
          <Ionicons name="create-outline" size={20} color={colors.textPrimary} />
          <Text style={[styles.writeButtonText, { color: colors.textPrimary }]}>Write Tag</Text>
        </TouchableOpacity>

        <View style={styles.recentSection}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Recent Scans</Text>
          <View style={styles.placeholderContainer}>
            <Ionicons name="scan-outline" size={32} color={colors.textTertiary} />
            <Text style={[styles.placeholderText, { color: colors.textTertiary }]}>
              No scans yet. Tap the scan button to start.
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
  },
  devBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  devBannerText: {
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  fab: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    gap: 8,
  },
  fabText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  writeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 32,
  },
  writeButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  recentSection: {
    width: '100%',
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  placeholderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  placeholderText: {
    fontSize: 13,
    textAlign: 'center',
  },
});