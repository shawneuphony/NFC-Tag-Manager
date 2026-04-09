// src/features/write/steps/StepChooseType.tsx

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { PayloadType } from '../types';

interface StepChooseTypeProps {
  selectedType: PayloadType;
  onSelectType: (type: PayloadType) => void;
  onContinue: () => void;
  onBack?: () => void;
}

const payloadTypes: {
  type: PayloadType;
  name: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { type: 'text',  name: 'Text',        desc: 'Plain message',    icon: 'document-text-outline' },
  { type: 'url',   name: 'URL',         desc: 'Web link',         icon: 'link-outline' },
  { type: 'vcard', name: 'vCard',       desc: 'Contact info',     icon: 'person-outline' },
  { type: 'wifi',  name: 'Wi-Fi',       desc: 'Network creds',    icon: 'wifi-outline' },
  { type: 'mime',  name: 'Custom MIME', desc: 'Any data type',    icon: 'cube-outline' },
  { type: 'raw',   name: 'Raw bytes',   desc: 'Hex / advanced',   icon: 'code-outline' },
];

export const StepChooseType: React.FC<StepChooseTypeProps> = ({
  selectedType,
  onSelectType,
  onContinue,
  onBack,
}) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.backBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={[styles.backText, { color: colors.textSecondary }]}>← Back</Text>
          </TouchableOpacity>
        )}
        <Text style={[styles.heading, { color: colors.textPrimary }]}>Record type</Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>Choose what this record will contain</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.list}>
          {payloadTypes.map((item) => {
            const selected = selectedType === item.type;
            return (
              <TouchableOpacity
                key={item.type}
                style={[
                  styles.card,
                  {
                    backgroundColor: selected ? colors.primary : colors.surface,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => onSelectType(item.type)}
                activeOpacity={0.75}
              >
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={selected ? colors.primaryText : colors.textSecondary}
                />
                <View style={styles.cardText}>
                  <Text style={[styles.cardTitle, { color: selected ? colors.primaryText : colors.textPrimary }]}>
                    {item.name}
                  </Text>
                  <Text style={[styles.cardDesc, { color: selected ? '#FFFFFFAA' : colors.textTertiary }]}>
                    {item.desc}
                  </Text>
                </View>
                {selected && (
                  <Text style={{ color: colors.accent, fontSize: 18, fontWeight: '700' }}>✓</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[styles.ctaButton, { backgroundColor: colors.accent }]}
          onPress={onContinue}
          activeOpacity={0.85}
        >
          <Text style={[styles.ctaText, { color: colors.accentText }]}>Compose record</Text>
          <Text style={[styles.ctaArrow, { color: colors.accentText }]}>→</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
  backBtn: { marginBottom: 12 },
  backText: { fontSize: 14, fontWeight: '500' },
  heading: { fontSize: 32, fontWeight: '700', letterSpacing: -0.8, marginBottom: 6 },
  sub: { fontSize: 14, lineHeight: 20 },
  scroll: { flex: 1, paddingHorizontal: 20 },
  list: { paddingTop: 16, paddingBottom: 8, gap: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 0.5,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  cardDesc: { fontSize: 12 },
  bottomBar: { padding: 16, borderTopWidth: 0.5 },
  ctaButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 18, paddingHorizontal: 24, borderRadius: 50,
  },
  ctaText: { fontSize: 16, fontWeight: '600' },
  ctaArrow: { fontSize: 18 },
});