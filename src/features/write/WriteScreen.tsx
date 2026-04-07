import { StepperBar } from '@/src/features/write/components/StepperBar';
import { useWriteFlow } from '@/src/features/write/hooks/useWriteFlow';
import { StepChooseType } from '@/src/features/write/steps/StepChooseType';
import { StepCompose } from '@/src/features/write/steps/StepCompose';
import { StepOptions } from '@/src/features/write/steps/StepOptions';
import type { PayloadData, PayloadType, WriteOptions } from '@/src/features/write/types';
import { NdefEncoder } from '@/src/lib/nfc/NdefEncoder';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const ACCENT = '#6C63FF';

const DEFAULT_OPTIONS: WriteOptions = {
  lockTag: false,
  passwordProtect: false,
  batchMode: false,
};

// ─── Waiting screen (step 4) ──────────────────────────────────────────────────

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
    <View style={styles.overlay}>
      <Text style={styles.overlayTitle}>Ready to Write</Text>
      <Text style={styles.overlaySubtitle}>Hold your device near an NFC tag</Text>
      <Animated.View style={[styles.nfcCircle, { transform: [{ scale: pulseAnim }] }]}>
        <Text style={styles.nfcIcon}>⬡</Text>
      </Animated.View>
      <Text style={styles.waitingText}>Waiting for tag…</Text>
      <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Success screen ───────────────────────────────────────────────────────────

function SuccessScreen({ onWriteSame, onReset }: { onWriteSame: () => void; onReset: () => void }) {
  return (
    <View style={styles.overlay}>
      <Text style={styles.successIcon}>✓</Text>
      <Text style={styles.overlayTitle}>Written Successfully</Text>
      <Text style={styles.overlaySubtitle}>Your NFC tag has been programmed.</Text>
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

function ErrorScreen({ error, onRetry, onReset }: { error: string; onRetry: () => void; onReset: () => void }) {
  return (
    <View style={styles.overlay}>
      <Text style={styles.errorIcon}>⚠</Text>
      <Text style={styles.overlayTitle}>Write Failed</Text>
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

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function WriteScreen() {
  // StepperBar has 4 steps: Type | Compose | Options | Write
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [payloadType, setPayloadType] = useState<PayloadType>('text');
  const [payloadData, setPayloadData] = useState<PayloadData>({ message: '', language: 'en' });
  const [options, setOptions] = useState<WriteOptions>(DEFAULT_OPTIONS);

  const { status, error, startWrite, writeSamePayload, cancelWrite, reset } = useWriteFlow();

  const payloadSize = (() => {
    try {
      return NdefEncoder.calculateSize({ type: payloadType, data: payloadData });
    } catch {
      return 0;
    }
  })();

  const handleUpdateData = useCallback((partial: Partial<PayloadData>) => {
    setPayloadData((prev) => ({ ...prev, ...partial } as PayloadData));
  }, []);

  const handleUpdateOptions = useCallback((partial: Partial<WriteOptions>) => {
    setOptions((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleSelectType = useCallback((t: PayloadType) => {
    setPayloadType(t);
    const defaults: Record<PayloadType, PayloadData> = {
      text:  { message: '', language: 'en' },
      url:   { url: '' },
      vcard: { name: '' },
      mime:  { mimeType: '', data: '' },
      wifi:  { ssid: '', password: '', security: 'WPA2' },
      raw:   { hex: '' },
    };
    setPayloadData(defaults[t]);
  }, []);

  // StepOptions "Continue" → advance to step 4 and fire the NFC write
  const handleOptionsComplete = useCallback(() => {
    setStep(4);
    startWrite({ type: payloadType, data: payloadData });
  }, [payloadType, payloadData, startWrite]);

  const handleWriteSame = useCallback(() => {
    setStep(4);
    writeSamePayload();
  }, [writeSamePayload]);

  const handleCancel = useCallback(() => {
    cancelWrite();
    setStep(3);
  }, [cancelWrite]);

  const handleReset = useCallback(() => {
    reset();
    setStep(1);
    setPayloadType('text');
    setPayloadData({ message: '', language: 'en' });
    setOptions(DEFAULT_OPTIONS);
  }, [reset]);

  if (status === 'success') {
    return (
      <SafeAreaView style={styles.container}>
        <SuccessScreen onWriteSame={handleWriteSame} onReset={handleReset} />
      </SafeAreaView>
    );
  }

  if (status === 'error') {
    return (
      <SafeAreaView style={styles.container}>
        <ErrorScreen
          error={error ?? 'An unknown error occurred.'}
          onRetry={handleWriteSame}
          onReset={handleReset}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* StepperBar only takes currentStep and optional onStepPress — no totalSteps */}
      <StepperBar
        currentStep={step}
        onStepPress={(s) => {
          if (s < step && status !== 'waiting') {
            setStep(s as 1 | 2 | 3 | 4);
          }
        }}
      />

      {step === 1 && (
        <StepChooseType
          selectedType={payloadType}
          onSelectType={handleSelectType}
          onContinue={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <StepCompose
          payloadType={payloadType}
          payloadData={payloadData}
          onUpdateData={handleUpdateData}
          onBack={() => setStep(1)}
          onContinue={() => setStep(3)}
          payloadSize={{
            bytes: payloadSize,
            maxSize: 888,
            percentage: Math.min(100, Math.round((payloadSize / 888) * 100)),
          }}
        />
      )}

      {step === 3 && (
        <StepOptions
          options={options}
          onUpdateOptions={handleUpdateOptions}
          onBack={() => setStep(2)}
          onContinue={handleOptionsComplete}
        />
      )}

      {step === 4 && (
        <WaitingScreen onCancel={handleCancel} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  overlayTitle: { fontSize: 24, fontWeight: '700', color: '#1C1C1E', textAlign: 'center', marginBottom: 8 },
  overlaySubtitle: { fontSize: 15, color: '#8E8E93', textAlign: 'center', marginBottom: 40 },
  nfcCircle: {
    width: 148, height: 148, borderRadius: 74, backgroundColor: ACCENT,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: ACCENT, shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4, shadowRadius: 20, elevation: 10, marginBottom: 28,
  },
  nfcIcon: { fontSize: 64, color: '#FFFFFF' },
  waitingText: { fontSize: 15, color: '#3A3A3C', marginBottom: 40 },
  successIcon: { fontSize: 72, color: '#34C759', marginBottom: 16 },
  errorIcon: { fontSize: 64, color: '#FF3B30', marginBottom: 16 },
  errorText: { fontSize: 15, color: '#FF3B30', textAlign: 'center', marginBottom: 24 },
  primaryButton: {
    backgroundColor: ACCENT, borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', width: '100%', marginTop: 8,
    shadowColor: ACCENT, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 4,
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  secondaryButton: {
    borderWidth: 1.5, borderColor: ACCENT, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', width: '100%', marginTop: 12,
  },
  secondaryButtonText: { color: ACCENT, fontSize: 17, fontWeight: '600' },
  cancelButton: {
    borderWidth: 1.5, borderColor: '#C7C7CC', borderRadius: 14,
    paddingVertical: 16, paddingHorizontal: 48, alignItems: 'center', marginTop: 8,
  },
  cancelButtonText: { color: '#8E8E93', fontSize: 17, fontWeight: '600' },
});