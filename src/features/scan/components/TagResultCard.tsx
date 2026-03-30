// src/features/scan/components/TagResultCard.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Platform } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { TagInfo, NfcRecord } from '../types';
import { NdefDecoder } from '../utils/ndefDecoder';
import { useTheme } from '../../../theme/useTheme';

interface TagResultCardProps {
  tag: TagInfo;
  onSaveToHistory: () => void;
  onWriteSame: () => void;
}

export const TagResultCard: React.FC<TagResultCardProps> = ({
  tag,
  onSaveToHistory,
  onWriteSame,
}) => {
  const { colors } = useTheme();
  const [expandedRecord, setExpandedRecord] = useState<number | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    await Clipboard.setStringAsync(text);
    setCopiedField(field);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const renderRecord = (record: NfcRecord, index: number) => {
    const isExpanded = expandedRecord === index;
    
    return (
      <View key={index} style={[styles.recordCard, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <View style={styles.recordHeader}>
          <View style={styles.recordTypeBadge}>
            <Text style={[styles.recordType, { color: colors.info }]}>
              {record.type.toUpperCase()}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => copyToClipboard(record.payload, `record-${index}`)}
            style={styles.copyButton}
          >
            <Ionicons 
              name={copiedField === `record-${index}` ? "checkmark" : "copy-outline"} 
              size={16} 
              color={colors.textSecondary} 
            />
          </TouchableOpacity>
        </View>
        
        <View style={styles.recordContent}>
          <Text style={[styles.recordPayload, { color: colors.textPrimary }]} numberOfLines={isExpanded ? undefined : 2}>
            {record.payload}
          </Text>
        </View>
        
        <TouchableOpacity
          onPress={() => setExpandedRecord(isExpanded ? null : index)}
          style={styles.expandButton}
        >
          <Text style={[styles.expandButtonText, { color: colors.textTertiary }]}>
            {isExpanded ? 'Show less' : 'Show more'}
          </Text>
        </TouchableOpacity>
        
        {isExpanded && (
          <View style={styles.rawBytesContainer}>
            <Text style={[styles.rawBytesLabel, { color: colors.textTertiary }]}>Raw bytes:</Text>
            <Text style={[styles.rawBytes, { color: colors.textSecondary }]}>
              {NdefDecoder.formatBytes(record.rawBytes)}
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* UID Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>UID</Text>
          <View style={styles.uidContainer}>
            <Text style={[styles.uid, { color: colors.textPrimary }]}>
              {NdefDecoder.formatUid(tag.uid)}
            </Text>
            <TouchableOpacity
              onPress={() => copyToClipboard(tag.uid, 'uid')}
              style={styles.smallCopyButton}
            >
              <Text style={[styles.smallCopyText, { color: colors.textTertiary }]}>
                {copiedField === 'uid' ? '✓' : 'Copy'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Tag Type Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Tag Type</Text>
          <Text style={[styles.tagType, { color: colors.textPrimary }]}>
            {NdefDecoder.getTagType(tag.techTypes)}
          </Text>
        </View>
        
        {/* Tech Types Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Technologies</Text>
          <View style={styles.techTypesContainer}>
            {tag.techTypes.map((tech, index) => (
              <View key={index} style={[styles.techTypeBadge, { backgroundColor: colors.infoBg }]}>
                <Text style={[styles.techTypeText, { color: colors.info }]}>{tech}</Text>
              </View>
            ))}
          </View>
        </View>
        
        {/* Tag Properties */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Properties</Text>
          <View style={styles.propertiesGrid}>
            <View style={styles.propertyItem}>
              <Text style={[styles.propertyLabel, { color: colors.textTertiary }]}>Max Size</Text>
              <Text style={[styles.propertyValue, { color: colors.textPrimary }]}>{tag.maxSize} bytes</Text>
            </View>
            <View style={styles.propertyItem}>
              <Text style={[styles.propertyLabel, { color: colors.textTertiary }]}>Writable</Text>
              <Text style={[styles.propertyValue, { color: tag.isWritable ? colors.success : colors.danger }]}>
                {tag.isWritable ? 'Yes' : 'No'}
              </Text>
            </View>
          </View>
        </View>
        
        {/* NDEF Records Section */}
        {tag.ndefRecords.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              NDEF Records ({tag.ndefRecords.length})
            </Text>
            {tag.ndefRecords.map(renderRecord)}
          </View>
        )}
      </ScrollView>
      
      {/* Action Buttons */}
      <View style={[styles.actionButtons, { borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryButton, { borderColor: colors.border }]}
          onPress={onSaveToHistory}
        >
          <Ionicons name="save-outline" size={18} color={colors.textSecondary} />
          <Text style={[styles.actionButtonText, { color: colors.textSecondary }]}>Save to History</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.primaryButton, { backgroundColor: colors.info }]}
          onPress={onWriteSame}
        >
          <Ionicons name="create-outline" size={18} color="#fff" />
          <Text style={[styles.actionButtonText, { color: '#fff' }]}>Write Same Payload</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '70%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 0.5,
    overflow: 'hidden',
  },
  scrollView: {
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  uidContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  uid: {
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  smallCopyButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  smallCopyText: {
    fontSize: 11,
  },
  tagType: {
    fontSize: 13,
    fontWeight: '500',
  },
  techTypesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  techTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  techTypeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  propertiesGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  propertyItem: {
    flex: 1,
  },
  propertyLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  propertyValue: {
    fontSize: 13,
    fontWeight: '500',
  },
  recordCard: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 0.5,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recordTypeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  recordType: {
    fontSize: 10,
    fontWeight: '600',
  },
  copyButton: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  recordContent: {
    marginBottom: 6,
  },
  recordPayload: {
    fontSize: 12,
    lineHeight: 18,
  },
  expandButton: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  expandButtonText: {
    fontSize: 11,
  },
  rawBytesContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 0.5,
    borderTopColor: '#E5E5E5',
  },
  rawBytesLabel: {
    fontSize: 10,
    marginBottom: 4,
  },
  rawBytes: {
    fontSize: 9,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 0.5,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryButton: {
    backgroundColor: '#378ADD',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 0.5,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '500',
  },
});