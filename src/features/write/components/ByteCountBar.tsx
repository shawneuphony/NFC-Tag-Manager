// src/features/write/components/ByteCountBar.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/useTheme';

interface ByteCountBarProps {
  bytes: number;
  maxSize: number;
  percentage: number;
}

export const ByteCountBar: React.FC<ByteCountBarProps> = ({ bytes, maxSize, percentage }) => {
  const { colors, spacing, typography } = useTheme();

  const getBarColor = () => {
    if (percentage > 90) return colors.danger;
    if (percentage > 75) return colors.warning;
    return colors.success;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>Payload size</Text>
        <Text style={[styles.size, { color: colors.textSecondary }]}>
          {bytes} / {maxSize} bytes
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.border, borderColor: colors.border }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: getBarColor(),
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
  },
  size: {
    fontSize: 11,
  },
  track: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: 0.5,
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});