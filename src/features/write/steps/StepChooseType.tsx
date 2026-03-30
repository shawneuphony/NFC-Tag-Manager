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
}

const payloadTypes: { type: PayloadType; name: string; desc: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { type: 'text', name: 'Text', desc: 'Plain message', icon: 'document-text-outline' },
  { type: 'url', name: 'URL', desc: 'Web link', icon: 'link-outline' },
  { type: 'vcard', name: 'vCard', desc: 'Contact info', icon: 'person-outline' },
  { type: 'mime', name: 'Custom MIME', desc: 'Any data type', icon: 'cube-outline' },
  { type: 'wifi', name: 'WiFi', desc: 'Network creds', icon: 'wifi-outline' },
  { type: 'raw', name: 'Raw bytes', desc: 'Hex / advanced', icon: 'code-outline' },
];

export const StepChooseType: React.FC<StepChooseTypeProps> = ({
  selectedType,
  onSelectType,
  onContinue,
}) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>Choose payload type</Text>
        <View style={styles.grid}>
          {payloadTypes.map((item) => (
            <TouchableOpacity
              key={item.type}
              style={[
                styles.card,
                {
                  borderColor: selectedType === item.type ? colors.info : colors.border,
                  backgroundColor: selectedType === item.type ? colors.infoBg : colors.surface,
                },
              ]}
              onPress={() => onSelectType(item.type)}
            >
              <View style={styles.iconContainer}>
                <Ionicons 
                  name={item.icon} 
                  size={28} 
                  color={selectedType === item.type ? colors.info : colors.textSecondary} 
                />
              </View>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{item.name}</Text>
              <Text style={[styles.cardDesc, { color: colors.textTertiary }]}>{item.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.bottomBar, { borderTopColor: colors.border }]}>
        <TouchableOpacity style={[styles.primaryButton, { backgroundColor: colors.info }]} onPress={onContinue}>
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
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  card: {
    width: '48%',
    borderWidth: 0.5,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 2,
  },
  cardDesc: {
    fontSize: 10,
  },
  bottomBar: {
    padding: 12,
    borderTopWidth: 0.5,
  },
  primaryButton: {
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});