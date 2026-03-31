/**
 * WriteScreen
 *
 * Fixes:
 * - Removed StepTapToWrite entirely — write triggers the moment the tag is tapped.
 *   The "waiting" screen just shows the pulsing NFC animation and a cancel button.
 * - "Write Same Payload" button correctly calls writeSamePayload() from the hook,
 *   which stores the last payload in a ref and re-runs the write.
 * - startWrite() is called directly from the "Write to Tag" button and immediately
 *   puts the NFC stack into listen mode.
 * - Removed duplicate TouchableOpacity import.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NdefPayload, NdefPayloadType } from '../../services/NdefEncoder';
import { useWriteFlow } from '../hooks/useWriteFlow';

// ─── Payload type selector ────────────────────────────────────────────────────

const PAYLOAD_TYPES: { label: string; value: NdefPayloadType }[] = [
  { label: 'Text', value: 'text' },
  { label: 'URL', value: 'url' },
  { label: 'Wi-Fi', value: 'wifi' },
  { label: 'vCard', value: 'vcard' },
];

// ─── Waiting screen (replaces StepTapToWrite) ─────────────────────────────────

function WaitingScreen({ onCancel }: { onCancel: () => void }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.18, duration: 750, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 750, useNativeDriver: true }),
      ]),
    );
    loopRef.current = loop;
    loop.start();
    return () => {
      loopRef.current?.stop();
      loopRef.current = null;
    };
  }, [pulseAnim]);

  return (
    <View style={styles.waitingContainer}>
      <Text style={styles.title}>Ready to Write</Text>
      <Text style={styles.subtitle}>Tap your NFC tag to the back of your device</Text>

      <Animated.View style={[styles.nfcCircle, { transform: [{ scale: pulseAnim }] }]}>
        <Text style={styles.nfcIcon}>⬡</Text>
      </Animated.View>

      <Text style={styles.statusText}>Waiting for tag…</Text>

      <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Success screen ───────────────────────────────────────────────────────────

function SuccessScreen({
  onWriteSame,
  onReset,
}: {
  onWriteSame: () => void;
  onReset: () => void;
}) {
  return (
    <View style={styles.waitingContainer}>
      <Text style={styles.successIcon}>✓</Text>
      <Text style={styles.title}>Written Successfully</Text>
      <Text style={styles.subtitle}>Your NFC tag has been programmed.</Text>

      <TouchableOpacity style={styles.primaryButton} onPress={onWriteSame}>
        <Text style={styles.primaryButtonText}>Write Same Payload</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={onReset}>
        <Text style={styles.secondaryButtonText}>Write New Content</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Error screen ─────────────────────────────────────────────────────────────

function ErrorScreen({
  error,
  onRetry,
  onReset,
}: {
  error: string;
  onRetry: () => void;
  onReset: () => void;
}) {
  return (
    <View style={styles.waitingContainer}>
      <Text style={styles.errorIcon}>⚠</Text>
      <Text style={styles.title}>Write Failed</Text>
      <Text style={styles.errorText}>{error}</Text>

      <TouchableOpacity style={styles.primaryButton} onPress={onRetry}>
        <Text style={styles.primaryButtonText}>Try Again</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={onReset}>
        <Text style={styles.secondaryButtonText}>Start Over</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function WriteScreen() {
  const [selectedType, setSelectedType] = useState<NdefPayloadType>('text');
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [ssid, setSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [vcardName, setVcardName] = useState('');
  const [vcardPhone, setVcardPhone] = useState('');
  const [vcardEmail, setVcardEmail] = useState('');

  const { status, error, startWrite, writeSamePayload, cancelWrite, reset } = useWriteFlow();

  function buildPayload(): NdefPayload {
    switch (selectedType) {
      case 'text':
        return { type: 'text', text };
      case 'url':
        return { type: 'url', url };
      case 'wifi':
        return { type: 'wifi', ssid, password: wifiPassword };
      case 'vcard':
        return {
          type: 'vcard',
          data: {
            firstName: vcardName.split(' ')[0],
            lastName: vcardName.split(' ').slice(1).join(' '),
            phone: vcardPhone,
            email: vcardEmail,
          },
        };
    }
  }

  // "Write Same" re-enters the waiting state immediately
  const handleWriteSame = useCallback(() => {
    writeSamePayload();
  }, [writeSamePayload]);

  // Retry after error re-runs the same payload
  const handleRetry = useCallback(() => {
    writeSamePayload();
  }, [writeSamePayload]);

  // Waiting — NFC stack is live, pulsing animation shown
  if (status === 'waiting') {
    return (
      <SafeAreaView style={styles.container}>
        <WaitingScreen onCancel={cancelWrite} />
      </SafeAreaView>
    );
  }

  // Success
  if (status === 'success') {
    return (
      <SafeAreaView style={styles.container}>
        <SuccessScreen onWriteSame={handleWriteSame} onReset={reset} />
      </SafeAreaView>
    );
  }

  // Error
  if (status === 'error') {
    return (
      <SafeAreaView style={styles.container}>
        <ErrorScreen
          error={error ?? 'An unknown error occurred.'}
          onRetry={handleRetry}
          onReset={reset}
        />
      </SafeAreaView>
    );
  }

  // Idle — form
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Write to NFC Tag</Text>

          {/* Type selector */}
          <View style={styles.typeRow}>
            {PAYLOAD_TYPES.map(({ label, value }) => (
              <TouchableOpacity
                key={value}
                style={[styles.typeChip, selectedType === value && styles.typeChipActive]}
                onPress={() => setSelectedType(value)}
              >
                <Text
                  style={[
                    styles.typeChipText,
                    selectedType === value && styles.typeChipTextActive,
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Fields */}
          {selectedType === 'text' && (
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Enter text…"
              placeholderTextColor="#AEAEB2"
              value={text}
              onChangeText={setText}
              multiline
              numberOfLines={4}
            />
          )}

          {selectedType === 'url' && (
            <TextInput
              style={styles.input}
              placeholder="https://example.com"
              placeholderTextColor="#AEAEB2"
              value={url}
              onChangeText={setUrl}
              keyboardType="url"
              autoCapitalize="none"
              autoCorrect={false}
            />
          )}

          {selectedType === 'wifi' && (
            <>
              <TextInput
                style={styles.input}
                placeholder="Wi-Fi Network Name (SSID)"
                placeholderTextColor="#AEAEB2"
                value={ssid}
                onChangeText={setSsid}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#AEAEB2"
                value={wifiPassword}
                onChangeText={setWifiPassword}
                secureTextEntry
              />
            </>
          )}

          {selectedType === 'vcard' && (
            <>
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor="#AEAEB2"
                value={vcardName}
                onChangeText={setVcardName}
              />
              <TextInput
                style={styles.input}
                placeholder="Phone"
                placeholderTextColor="#AEAEB2"
                value={vcardPhone}
                onChangeText={setVcardPhone}
                keyboardType="phone-pad"
              />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#AEAEB2"
                value={vcardEmail}
                onChangeText={setVcardEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </>
          )}

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => startWrite(buildPayload())}
          >
            <Text style={styles.primaryButtonText}>Write to Tag</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const ACCENT = '#6C63FF';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scroll: {
    padding: 20,
    paddingBottom: 48,
  },
  waitingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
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
    marginBottom: 40,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  typeChip: {
    borderWidth: 1.5,
    borderColor: '#C7C7CC',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  typeChipActive: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  typeChipText: {
    fontSize: 14,
    color: '#3A3A3C',
    fontWeight: '500',
  },
  typeChipTextActive: {
    color: '#FFFFFF',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1C1C1E',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  inputMultiline: {
    height: 110,
    textAlignVertical: 'top',
  },
  nfcCircle: {
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: ACCENT,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 28,
  },
  nfcIcon: {
    fontSize: 64,
    color: '#FFFFFF',
  },
  statusText: {
    fontSize: 15,
    color: '#3A3A3C',
    marginBottom: 40,
  },
  successIcon: {
    fontSize: 72,
    color: '#34C759',
    marginBottom: 16,
  },
  errorIcon: {
    fontSize: 64,
    color: '#FF3B30',
    marginBottom: 16,
  },
  errorText: {
    fontSize: 15,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 24,
  },
  primaryButton: {
    backgroundColor: ACCENT,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    width: '100%',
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
    alignItems: 'center',
    width: '100%',
    marginTop: 12,
  },
  secondaryButtonText: {
    color: ACCENT,
    fontSize: 17,
    fontWeight: '600',
  },
  cancelButton: {
    borderWidth: 1.5,
    borderColor: '#C7C7CC',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 48,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    color: '#8E8E93',
    fontSize: 17,
    fontWeight: '600',
  },
});