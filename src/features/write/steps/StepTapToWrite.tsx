// src/features/write/steps/StepTapToWrite.tsx
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { PayloadData, PayloadType, WriteOptions } from '../types';

interface StepTapToWriteProps {
  payloadType: PayloadType;
  payloadData: PayloadData;
  options: WriteOptions;
  batchCount: number;
  payloadSize: { bytes: number; maxSize: number; percentage: number };
  onWrite: () => Promise<void>;
  onBack: () => void;
}

export const StepTapToWrite: React.FC<StepTapToWriteProps> = ({
  payloadType,
  payloadData,
  options,
  batchCount,
  payloadSize,
  onWrite,
  onBack,
}) => {
  const { colors } = useTheme(); // Removed unused spacing and typography
  const [isWriting, setIsWriting] = useState(false);
  const [writeSuccess, setWriteSuccess] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isWriting && !writeSuccess) {
      startPulsing();
    }
    return () => {
      pulseAnim.stopAnimation();
    };
  }, [isWriting, writeSuccess]);

  const startPulsing = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const handleWrite = async () => {
    if (isWriting) return;
    
    setIsWriting(true);
    setWriteSuccess(false);
    
    try {
      await onWrite();
      setWriteSuccess(true);
    } catch (error) {
      // Handle error if needed
      setWriteSuccess(false);
    } finally {
      setTimeout(() => {
        setIsWriting(false);
        if (!writeSuccess) {
          startPulsing();
        }
      }, 1500);
    }
  };

  const getPreviewContent = () => {
    switch (payloadType) {
      case 'text':
        return (payloadData as any).message || '(empty)';
      case 'url':
        return (payloadData as any).url || '(empty)';
      case 'vcard':
        return (payloadData as any).name || '(empty)';
      case 'wifi':
        return (payloadData as any).ssid || '(empty)';
      case 'mime':
        return (payloadData as any).mimeType || '(empty)';
      case 'raw':
        return (payloadData as any).hex?.substring(0, 20) || '(empty)';
      default:
        return '(empty)';
    }
  };

  const getRingColor = () => {
    if (writeSuccess) return colors.success;
    if (isWriting) return colors.warning;
    return colors.info;
  };

  const getButtonText = () => {
    if (writeSuccess) return 'Written!';
    if (isWriting) return 'Writing...';
    return 'Tap to write';
  };

  return (
    <View style={styles.container}>
      <View style={styles.tapZone}>
        <Animated.View
          style={[
            styles.ringOuter,
            {
              borderColor: getRingColor(),
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <View style={[styles.ringInner, { backgroundColor: colors.infoBg }]}>
            {writeSuccess ? (
              <Ionicons name="checkmark-circle" size={40} color={colors.success} />
            ) : (
              <Ionicons name="nfc" size={40} color={colors.info} />
            )}
          </View>
        </Animated.View>
        
        <Text style={[styles.tapLabel, { color: colors.textSecondary }]}>
          {writeSuccess 
            ? 'Write successful!' 
            : isWriting 
            ? 'Writing...' 
            : 'Hold your phone near an NFC tag to write'}
        </Text>
        
        {options.batchMode && (
          <View style={[styles.batchBadge, { backgroundColor: colors.infoBg }]}>
            <Ionicons name="copy-outline" size={12} color={colors.info} />
            <Text style={[styles.batchText, { color: colors.info }]}>
              Batch mode — {batchCount} written
            </Text>
          </View>
        )}
        
        <View style={[styles.previewCard, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <View style={styles.previewRow}>
            <View style={styles.previewLabelContainer}>
              <Ionicons name="document-text-outline" size={12} color={colors.textTertiary} />
              <Text style={[styles.previewKey, { color: colors.textTertiary }]}>Type</Text>
            </View>
            <Text style={[styles.previewValue, { color: colors.textSecondary }]}>
              {payloadType.charAt(0).toUpperCase() + payloadType.slice(1)}
            </Text>
          </View>
          <View style={styles.previewRow}>
            <View style={styles.previewLabelContainer}>
              <Ionicons name="text-outline" size={12} color={colors.textTertiary} />
              <Text style={[styles.previewKey, { color: colors.textTertiary }]}>Content</Text>
            </View>
            <Text style={[styles.previewValue, { color: colors.textSecondary }]} numberOfLines={1}>
              {getPreviewContent()}
            </Text>
          </View>
          <View style={styles.previewRow}>
            <View style={styles.previewLabelContainer}>
              <Ionicons name="analytics-outline" size={12} color={colors.textTertiary} />
              <Text style={[styles.previewKey, { color: colors.textTertiary }]}>Size</Text>
            </View>
            <Text style={[styles.previewValue, { color: colors.textSecondary }]}>
              {payloadSize.bytes} / {payloadSize.maxSize} bytes
            </Text>
          </View>
          <View style={styles.previewRow}>
            <View style={styles.previewLabelContainer}>
              <Ionicons name="lock-closed-outline" size={12} color={colors.textTertiary} />
              <Text style={[styles.previewKey, { color: colors.textTertiary }]}>Lock</Text>
            </View>
            <Text style={[styles.previewValue, { color: options.lockTag ? colors.warning : colors.textSecondary }]}>
              {options.lockTag ? 'Yes' : 'No'}
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.bottomBar, { borderTopColor: colors.border }]}>
        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton, { borderColor: colors.border }]} 
          onPress={onBack}
          disabled={isWriting}
        >
          <Ionicons name="arrow-back" size={16} color={colors.textSecondary} />
          <Text style={[styles.buttonText, { color: colors.textSecondary }]}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.button, 
            styles.primaryButton, 
            { backgroundColor: writeSuccess ? colors.success : (isWriting ? colors.warning : colors.info) }
          ]}
          onPress={handleWrite}
          disabled={isWriting}
        >
          {!writeSuccess && !isWriting && (
            <Ionicons name="nfc" size={16} color="#fff" />
          )}
          {isWriting && (
            <Ionicons name="sync" size={16} color="#fff" />
          )}
          {writeSuccess && (
            <Ionicons name="checkmark" size={16} color="#fff" />
          )}
          <Text style={[styles.buttonText, { color: '#fff' }]}>
            {getButtonText()}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tapZone: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  ringOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tapLabel: {
    fontSize: 13,
    marginTop: 16,
    textAlign: 'center',
  },
  batchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  batchText: {
    fontSize: 11,
    fontWeight: '500',
  },
  previewCard: {
    marginTop: 20,
    padding: 14,
    borderRadius: 12,
    borderWidth: 0.5,
    width: '100%',
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  previewLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewKey: {
    fontSize: 12,
  },
  previewValue: {
    fontSize: 12,
    maxWidth: '60%',
    textAlign: 'right',
  },
  bottomBar: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 0.5,
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryButton: {
    backgroundColor: '#378ADD',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 0.5,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});