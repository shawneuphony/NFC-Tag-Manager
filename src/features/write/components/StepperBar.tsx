// src/features/write/components/StepperBar.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../../theme/useTheme';

interface StepperBarProps {
  currentStep: number;
  onStepPress?: (step: number) => void;
}

const steps = [
  { number: 1, label: 'Type' },
  { number: 2, label: 'Compose' },
  { number: 3, label: 'Options' },
  { number: 4, label: 'Write' },
];

export const StepperBar: React.FC<StepperBarProps> = ({ currentStep, onStepPress }) => {
  const { colors, spacing, typography } = useTheme();

  const getStepStyle = (stepNumber: number) => {
    if (stepNumber < currentStep) {
      return {
        container: [styles.stepDot, styles.stepDone, { borderColor: colors.success }],
        text: [styles.stepNumber, { color: colors.success }],
      };
    }
    if (stepNumber === currentStep) {
      return {
        container: [styles.stepDot, styles.stepActive, { borderColor: colors.info, backgroundColor: colors.infoBg }],
        text: [styles.stepNumber, { color: colors.info }],
      };
    }
    return {
      container: [styles.stepDot, styles.stepInactive, { borderColor: colors.border, backgroundColor: colors.surface }],
      text: [styles.stepNumber, { color: colors.textTertiary }],
    };
  };

  return (
    <View style={styles.container}>
      <View style={styles.stepperRow}>
        {steps.map((step, index) => (
          <React.Fragment key={step.number}>
            <TouchableOpacity
              style={getStepStyle(step.number).container}
              onPress={() => onStepPress?.(step.number)}
              disabled={step.number > currentStep}
            >
              {step.number < currentStep ? (
                <Text style={[styles.stepNumber, { color: colors.success }]}>✓</Text>
              ) : (
                <Text style={getStepStyle(step.number).text}>{step.number}</Text>
              )}
            </TouchableOpacity>
            {index < steps.length - 1 && (
              <View style={[
                styles.stepLine,
                step.number < currentStep && { backgroundColor: colors.success }
              ]} />
            )}
          </React.Fragment>
        ))}
      </View>
      <View style={styles.labelsRow}>
        {steps.map((step) => (
          <Text key={step.number} style={[styles.stepLabel, { color: colors.textTertiary }]}>
            {step.label}
          </Text>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepActive: {
    borderWidth: 1.5,
  },
  stepDone: {
    borderWidth: 1,
  },
  stepInactive: {
    borderWidth: 0.5,
  },
  stepNumber: {
    fontSize: 12,
    fontWeight: '500',
  },
  stepLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E5E5',
    marginHorizontal: 8,
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 4,
  },
  stepLabel: {
    fontSize: 10,
    width: 40,
    textAlign: 'center',
  },
});