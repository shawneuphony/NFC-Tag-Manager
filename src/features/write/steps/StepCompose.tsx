// src/features/write/steps/StepCompose.tsx
import React, { useEffect } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { PayloadData, PayloadType } from '../types';
import { ByteCountBar } from '../components/ByteCountBar';
import { useTheme } from '../../../theme/useTheme';

interface StepComposeProps {
  payloadType: PayloadType;
  payloadData: PayloadData;
  onUpdateData: (data: Partial<PayloadData>) => void;
  onBack: () => void;
  onContinue: () => void;
  payloadSize: { bytes: number; maxSize: number; percentage: number };
}

export const StepCompose: React.FC<StepComposeProps> = ({
  payloadType,
  payloadData,
  onUpdateData,
  onBack,
  onContinue,
  payloadSize,
}) => {
  const { colors, spacing, typography } = useTheme();

  const renderFields = () => {
    switch (payloadType) {
      case 'text':
        return (
          <>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Message</Text>
              <TextInput
                style={[styles.textArea, { borderColor: colors.border, color: colors.textPrimary }]}
                multiline
                numberOfLines={4}
                placeholder="Enter your text..."
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).message || ''}
                onChangeText={(text) => onUpdateData({ message: text })}
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Language</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
                placeholder="en"
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).language || ''}
                onChangeText={(text) => onUpdateData({ language: text })}
              />
            </View>
          </>
        );

      case 'url':
        return (
          <>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>URL</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
                placeholder="https://example.com"
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).url || ''}
                onChangeText={(text) => onUpdateData({ url: text })}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Scheme</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
                placeholder="https://"
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).scheme || ''}
                onChangeText={(text) => onUpdateData({ scheme: text })}
              />
            </View>
          </>
        );

      case 'vcard':
        return (
          <>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Full name *</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
                placeholder="Jane Smith"
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).name || ''}
                onChangeText={(text) => onUpdateData({ name: text })}
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Phone</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
                placeholder="+1 555 000 0000"
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).phone || ''}
                onChangeText={(text) => onUpdateData({ phone: text })}
                keyboardType="phone-pad"
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Email</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
                placeholder="jane@example.com"
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).email || ''}
                onChangeText={(text) => onUpdateData({ email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </>
        );

      case 'mime':
        return (
          <>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>MIME type</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
                placeholder="application/json"
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).mimeType || ''}
                onChangeText={(text) => onUpdateData({ mimeType: text })}
                autoCapitalize="none"
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Data</Text>
              <TextInput
                style={[styles.textArea, { borderColor: colors.border, color: colors.textPrimary, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }]}
                multiline
                numberOfLines={4}
                placeholder='{"key": "value"}'
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).data || ''}
                onChangeText={(text) => onUpdateData({ data: text })}
              />
            </View>
          </>
        );

      case 'wifi':
        return (
          <>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Network name (SSID)</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
                placeholder="MyNetwork"
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).ssid || ''}
                onChangeText={(text) => onUpdateData({ ssid: text })}
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Password</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
                placeholder="Password"
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).password || ''}
                onChangeText={(text) => onUpdateData({ password: text })}
                secureTextEntry
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Security</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
                placeholder="WPA2"
                placeholderTextColor={colors.textTertiary}
                value={(payloadData as any).security || ''}
                onChangeText={(text) => onUpdateData({ security: text as any })}
              />
            </View>
          </>
        );

      case 'raw':
        return (
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Hex bytes</Text>
            <TextInput
              style={[styles.textArea, { borderColor: colors.border, color: colors.textPrimary, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }]}
              multiline
              numberOfLines={4}
              placeholder="D1 01 0E 54 02 65 6E..."
              placeholderTextColor={colors.textTertiary}
              value={(payloadData as any).hex || ''}
              onChangeText={(text) => onUpdateData({ hex: text })}
            />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {payloadType === 'text' && 'Text payload'}
          {payloadType === 'url' && 'URL payload'}
          {payloadType === 'vcard' && 'vCard contact'}
          {payloadType === 'mime' && 'Custom MIME type'}
          {payloadType === 'wifi' && 'WiFi credentials'}
          {payloadType === 'raw' && 'Raw bytes'}
        </Text>
        
        {renderFields()}
        
        <ByteCountBar
          bytes={payloadSize.bytes}
          maxSize={payloadSize.maxSize}
          percentage={payloadSize.percentage}
        />
      </ScrollView>
      
      <View style={[styles.bottomBar, { borderTopColor: colors.border }]}>
        <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={onBack}>
          <Text style={[styles.buttonText, { color: colors.textSecondary }]}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.primaryButton, { backgroundColor: colors.info }]} onPress={onContinue}>
          <Text style={[styles.buttonText, { color: '#fff' }]}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 16,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
  },
  input: {
    borderWidth: 0.5,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
  },
  textArea: {
    borderWidth: 0.5,
    borderRadius: 8,
    padding: 10,
    fontSize: 12,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  bottomBar: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 0.5,
    gap: 8,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#378ADD',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 0.5,
    borderColor: '#E5E5E5',
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '500',
  },
});