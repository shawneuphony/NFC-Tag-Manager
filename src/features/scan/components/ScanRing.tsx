// src/features/scan/components/ScanRing.tsx
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../theme/useTheme';

interface ScanRingProps {
  status: 'idle' | 'scanning' | 'success' | 'error';
}

export const ScanRing: React.FC<ScanRingProps> = ({ status }) => {
  const { colors } = useTheme();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (status === 'scanning') {
      // Start pulsing animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Start rotation animation
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        })
      ).start();
    } else {
      // Stop animations
      pulseAnim.stopAnimation();
      rotateAnim.stopAnimation();
      pulseAnim.setValue(1);
      rotateAnim.setValue(0);
    }
  }, [status, pulseAnim, rotateAnim]);

  const getRingColor = () => {
    switch (status) {
      case 'success':
        return colors.success;
      case 'error':
        return colors.danger;
      case 'scanning':
        return colors.info;
      default:
        return colors.border;
    }
  };

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const getIcon = () => {
    switch (status) {
      case 'success':
        return <Ionicons name="checkmark-circle" size={48} color={colors.success} />;
      case 'error':
        return <Ionicons name="alert-circle" size={48} color={colors.danger} />;
      case 'scanning':
        return <Ionicons name="radio" size={48} color={colors.info} />;
      default:
        return <Ionicons name="radio-outline" size={48} color={colors.textSecondary} />;
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.ring,
          {
            borderColor: getRingColor(),
            transform: [{ scale: pulseAnim }],
          },
        ]}
      />
      {status === 'scanning' && (
        <Animated.View
          style={[
            styles.ring,
            styles.rotatingRing,
            {
              borderColor: getRingColor(),
              transform: [{ rotate: rotation }],
            },
          ]}
        />
      )}
      <View style={[styles.innerCircle, { backgroundColor: colors.background }]}>
        {getIcon()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 160,
    height: 160,
  },
  ring: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
  },
  rotatingRing: {
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
  innerCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
});