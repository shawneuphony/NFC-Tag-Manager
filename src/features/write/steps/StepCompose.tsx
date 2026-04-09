// src/features/write/steps/StepCompose.tsx

import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { ByteCountBar } from '../components/ByteCountBar';
import { PayloadData, PayloadType } from '../types';

interface StepComposeProps {
  payloadType: PayloadType;
  payloadData: PayloadData;
  onUpdateData: (data: Partial<PayloadData>) => void;
  onBack: () => void;
  onContinue: () => void;
  payloadSize: { bytes: number; maxSize: number; percentage: number };
  continueLabel?: string;
}

export const StepCompose: React.FC<StepComposeProps> = ({
  payloadType,
  payloadData,
  onUpdateData,
  onBack,
  onContinue,
  payloadSize,
  continueLabel = 'Continue',
}) => {
  const { colors } = useTheme();

  const inputStyle = [styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.surface }];
  const textAreaStyle = [styles.textArea, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.surface }];

  const renderFields = () => {
    const d = payloadData as any;
    switch (payloadType) {
      case 'text':
        return (
          <>
            <Field label="Message" colors={colors}>
              <TextInput style={textAreaStyle} multiline numberOfLines={4}
                placeholder="Enter your text…" placeholderTextColor={colors.textTertiary}
                value={d.message || ''} onChangeText={(t) => onUpdateData({ message: t })} />
            </Field>
            <Field label="Language code" colors={colors}>
              <TextInput style={inputStyle} placeholder="en" placeholderTextColor={colors.textTertiary}
                value={d.language || ''} onChangeText={(t) => onUpdateData({ language: t })} />
            </Field>
          </>
        );
      case 'url':
        return (
          <Field label="URL" colors={colors}>
            <TextInput style={inputStyle} placeholder="https://example.com"
              placeholderTextColor={colors.textTertiary}
              value={d.url || ''} onChangeText={(t) => onUpdateData({ url: t })}
              autoCapitalize="none" autoCorrect={false} keyboardType="url" />
          </Field>
        );
      case 'vcard':
        return (
          <>
            <Field label="Full name *" colors={colors}>
              <TextInput style={inputStyle} placeholder="Jane Smith"
                placeholderTextColor={colors.textTertiary}
                value={d.name || ''} onChangeText={(t) => onUpdateData({ name: t })} />
            </Field>
            <Field label="Phone" colors={colors}>
              <TextInput style={inputStyle} placeholder="+1 555 000 0000"
                placeholderTextColor={colors.textTertiary}
                value={d.phone || ''} onChangeText={(t) => onUpdateData({ phone: t })}
                keyboardType="phone-pad" />
            </Field>
            <Field label="Email" colors={colors}>
              <TextInput style={inputStyle} placeholder="jane@example.com"
                placeholderTextColor={colors.textTertiary}
                value={d.email || ''} onChangeText={(t) => onUpdateData({ email: t })}
                keyboardType="email-address" autoCapitalize="none" />
            </Field>
          </>
        );
      case 'wifi':
        return (
          <>
            <Field label="Network name (SSID)" colors={colors}>
              <TextInput style={inputStyle} placeholder="MyNetwork"
                placeholderTextColor={colors.textTertiary}
                value={d.ssid || ''} onChangeText={(t) => onUpdateData({ ssid: t })} />
            </Field>
            <Field label="Password" colors={colors}>
              <TextInput style={inputStyle} placeholder="Password"
                placeholderTextColor={colors.textTertiary}
                value={d.password || ''} onChangeText={(t) => onUpdateData({ password: t })}
                secureTextEntry />
            </Field>
            <Field label="Security (WPA2 / WPA3 / WEP / None)" colors={colors}>
              <TextInput style={inputStyle} placeholder="WPA2"
                placeholderTextColor={colors.textTertiary}
                value={d.security || ''} onChangeText={(t) => onUpdateData({ security: t as any })} />
            </Field>
          </>
        );
      case 'mime':
        return (
          <>
            <Field label="MIME type" colors={colors}>
              <TextInput style={inputStyle} placeholder="application/json"
                placeholderTextColor={colors.textTertiary}
                value={d.mimeType || ''} onChangeText={(t) => onUpdateData({ mimeType: t })}
                autoCapitalize="none" />
            </Field>
            <Field label="Data" colors={colors}>
              <TextInput style={[textAreaStyle, { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }]}
                multiline numberOfLines={4} placeholder='{"key": "value"}'
                placeholderTextColor={colors.textTertiary}
                value={d.data || ''} onChangeText={(t) => onUpdateData({ data: t })} />
            </Field>
          </>
        );
      case 'raw':
        return (
          <Field label="Hex bytes" colors={colors}>
            <TextInput style={[textAreaStyle, { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }]}
              multiline numberOfLines={4} placeholder="D1 01 0E 54 02 65 6E…"
              placeholderTextColor={colors.textTertiary}
              value={(payloadData as any).hex || ''} onChangeText={(t) => onUpdateData({ hex: t })} />
          </Field>
        );
      default:
        return null;
    }
  };

  const typeLabel: Record<PayloadType, string> = {
    text: 'Text', url: 'URL', vcard: 'vCard contact',
    mime: 'Custom MIME', wifi: 'Wi-Fi credentials', raw: 'Raw bytes',
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[styles.backText, { color: colors.textSecondary }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.heading, { color: colors.textPrimary }]}>{typeLabel[payloadType]}</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.fields}>
          {renderFields()}
          <ByteCountBar bytes={payloadSize.bytes} maxSize={payloadSize.maxSize} percentage={payloadSize.percentage} />
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[styles.ctaButton, { backgroundColor: colors.accent }]}
          onPress={onContinue}
          activeOpacity={0.85}
        >
          <Text style={[styles.ctaText, { color: colors.accentText }]}>{continueLabel}</Text>
          <Text style={[styles.ctaArrow, { color: colors.accentText }]}>→</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

function Field({ label, children, colors }: { label: string; children: React.ReactNode; colors: any }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 4 },
  backText: { fontSize: 14, fontWeight: '500', marginBottom: 12 },
  heading: { fontSize: 32, fontWeight: '700', letterSpacing: -0.8, marginBottom: 4 },
  scroll: { flex: 1 },
  fields: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  fieldGroup: { marginBottom: 18 },
  fieldLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.2, marginBottom: 8, textTransform: 'uppercase' },
  input: { borderWidth: 0.5, borderRadius: 12, padding: 14, fontSize: 15 },
  textArea: { borderWidth: 0.5, borderRadius: 12, padding: 14, fontSize: 14, textAlignVertical: 'top', minHeight: 90 },
  bottomBar: { padding: 16, borderTopWidth: 0.5 },
  ctaButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 18, paddingHorizontal: 24, borderRadius: 50,
  },
  ctaText: { fontSize: 16, fontWeight: '600' },
  ctaArrow: { fontSize: 18 },
});