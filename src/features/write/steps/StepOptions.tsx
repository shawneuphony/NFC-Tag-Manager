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
  const { colors } = useTheme();
  const [showPassword, setShowPassword] = useState(options.passwordProtect);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={[styles.backText, { color: colors.textSecondary }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.heading, { color: colors.textPrimary }]}>Options</Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>Configure write behaviour</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <OptionRow
            label="Lock after write"
            sub="Makes tag permanently read-only"
            value={options.lockTag}
            onToggle={() => onUpdateOptions({ lockTag: !options.lockTag })}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <OptionRow
            label="Password protect"
            sub="NTAG 21x / Ultralight C"
            value={options.passwordProtect}
            onToggle={() => {
              const next = !options.passwordProtect;
              onUpdateOptions({ passwordProtect: next });
              setShowPassword(next);
              if (!next) onUpdateOptions({ password: undefined });
            }}
            colors={colors}
          />
          {showPassword && (
            <View style={[styles.passwordField, { borderTopColor: colors.border }]}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Password (4 bytes)</Text>
              <TextInput
                style={[styles.input, { borderColor: colors.border, color: colors.textPrimary, backgroundColor: colors.background }]}
                placeholder="Enter password…"
                placeholderTextColor={colors.textTertiary}
                secureTextEntry
                maxLength={4}
                value={options.password}
                onChangeText={(t) => onUpdateOptions({ password: t })}
              />
            </View>
          )}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <OptionRow
            label="Batch mode"
            sub="Write same payload to multiple tags"
            value={options.batchMode}
            onToggle={() => onUpdateOptions({ batchMode: !options.batchMode })}
            colors={colors}
          />
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[styles.ctaButton, { backgroundColor: colors.accent }]}
          onPress={onContinue}
          activeOpacity={0.85}
        >
          <Text style={[styles.ctaText, { color: colors.accentText }]}>Write to tag</Text>
          <Text style={[styles.ctaArrow, { color: colors.accentText }]}>→</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

function OptionRow({
  label, sub, value, onToggle, colors,
}: { label: string; sub: string; value: boolean; onToggle: () => void; colors: any }) {
  return (
    <View style={styles.optionRow}>
      <View style={styles.optionInfo}>
        <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>{label}</Text>
        <Text style={[styles.optionSub, { color: colors.textTertiary }]}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: colors.border, true: colors.accent }}
        thumbColor={value ? colors.accentText : colors.surface}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  backText: { fontSize: 14, fontWeight: '500', marginBottom: 12 },
  heading: { fontSize: 32, fontWeight: '700', letterSpacing: -0.8, marginBottom: 4 },
  sub: { fontSize: 14, lineHeight: 20 },
  scroll: { flex: 1, paddingHorizontal: 20 },
  group: { borderWidth: 0.5, borderRadius: 16, marginTop: 20, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 16 },
  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', padding: 16,
  },
  optionInfo: { flex: 1, paddingRight: 12 },
  optionLabel: { fontSize: 15, fontWeight: '500', marginBottom: 2 },
  optionSub: { fontSize: 12 },
  passwordField: { borderTopWidth: StyleSheet.hairlineWidth, padding: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.2, marginBottom: 8, textTransform: 'uppercase' },
  input: { borderWidth: 0.5, borderRadius: 12, padding: 14, fontSize: 15 },
  bottomBar: { padding: 16, borderTopWidth: 0.5 },
  ctaButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 18, paddingHorizontal: 24, borderRadius: 50,
  },
  ctaText: { fontSize: 16, fontWeight: '600' },
  ctaArrow: { fontSize: 18 },
});