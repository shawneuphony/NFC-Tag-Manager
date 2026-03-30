// src/features/write/steps/StepOptions.tsx
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { WriteOptions } from '../types';

interface StepOptionsProps {
  options: WriteOptions;
  onUpdateOptions: (options: Partial<WriteOptions>) => void;
  onBack: () => void;
  onContinue: () => void;
}

export const StepOptions: React.FC<StepOptionsProps> = ({
  options,
  onUpdateOptions,
  onBack,
  onContinue,
}) => {
  const { colors, spacing, typography } = useTheme();
  const [showPassword, setShowPassword] = useState(options.passwordProtect);

  const handleToggleLock = () => {
    onUpdateOptions({ lockTag: !options.lockTag });
  };

  const handleTogglePassword = () => {
    const newValue = !options.passwordProtect;
    onUpdateOptions({ passwordProtect: newValue });
    setShowPassword(newValue);
    if (!newValue) {
      onUpdateOptions({ password: undefined });
    }
  };

  const handleToggleBatch = () => {
    onUpdateOptions({ batchMode: !options.batchMode });
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>Write options</Text>
        
        <View style={[styles.optionRow, { borderBottomColor: colors.border }]}>
          <View style={styles.optionInfo}>
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>Lock tag after write</Text>
            <Text style={[styles.optionSub, { color: colors.textTertiary }]}>Makes tag permanently read-only</Text>
          </View>
          <Switch
            value={options.lockTag}
            onValueChange={handleToggleLock}
            trackColor={{ false: colors.border, true: colors.info }}
          />
        </View>

        <View style={[styles.optionRow, { borderBottomColor: colors.border }]}>
          <View style={styles.optionInfo}>
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>Password protect</Text>
            <Text style={[styles.optionSub, { color: colors.textTertiary }]}>NTAG 21x / Ultralight C</Text>
          </View>
          <Switch
            value={options.passwordProtect}
            onValueChange={handleTogglePassword}
            trackColor={{ false: colors.border, true: colors.info }}
          />
        </View>

        {showPassword && (
          <View style={styles.passwordField}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Password (4 bytes)</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
              placeholder="Enter password..."
              placeholderTextColor={colors.textTertiary}
              secureTextEntry
              maxLength={4}
              value={options.password}
              onChangeText={(text) => onUpdateOptions({ password: text })}
            />
          </View>
        )}

        <View style={[styles.optionRow, { borderBottomColor: colors.border }]}>
          <View style={styles.optionInfo}>
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>Batch mode</Text>
            <Text style={[styles.optionSub, { color: colors.textTertiary }]}>Write same payload to multiple tags</Text>
          </View>
          <Switch
            value={options.batchMode}
            onValueChange={handleToggleBatch}
            trackColor={{ false: colors.border, true: colors.info }}
          />
        </View>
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
  sectionLabel: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  optionInfo: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 2,
  },
  optionSub: {
    fontSize: 11,
  },
  passwordField: {
    marginTop: 12,
    marginBottom: 8,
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