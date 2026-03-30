// src/features/write/WriteScreen.tsx
// In WriteScreen.tsx, add:
import { TouchableOpacity } from 'react-native'; 
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView} from 'react-native';
import { useRouter } from 'expo-router';
import { useWriteFlow } from './hooks/useWriteFlow';
import { StepperBar } from './components/StepperBar';
import { StepChooseType } from './steps/StepChooseType';
import { StepCompose } from './steps/StepCompose';
import { StepOptions } from './steps/StepOptions';
import { StepTapToWrite } from './steps/StepTapToWrite';
import { useTheme } from '../../theme/useTheme';

export const WriteScreen: React.FC = () => {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    state,
    setCurrentStep,
    setPayloadType,
    updatePayloadData,
    updateOptions,
    writeToTag,
    calculatePayloadSize,
    batchCount,
  } = useWriteFlow();

  const payloadSize = calculatePayloadSize();

  const handleBack = () => {
    if (state.currentStep === 1) {
      router.back();
    } else {
      setCurrentStep((state.currentStep - 1) as 1 | 2 | 3 | 4);
    }
  };

  const renderStep = () => {
    switch (state.currentStep) {
      case 1:
        return (
          <StepChooseType
            selectedType={state.payloadType}
            onSelectType={setPayloadType}
            onContinue={() => setCurrentStep(2)}
          />
        );
      case 2:
        return (
          <StepCompose
            payloadType={state.payloadType}
            payloadData={state.payloadData}
            onUpdateData={updatePayloadData}
            onBack={() => setCurrentStep(1)}
            onContinue={() => setCurrentStep(3)}
            payloadSize={payloadSize}
          />
        );
      case 3:
        return (
          <StepOptions
            options={state.options}
            onUpdateOptions={updateOptions}
            onBack={() => setCurrentStep(2)}
            onContinue={() => setCurrentStep(4)}
          />
        );
      case 4:
        return (
          <StepTapToWrite
            payloadType={state.payloadType}
            payloadData={state.payloadData}
            options={state.options}
            batchCount={batchCount}
            payloadSize={payloadSize}
            onWrite={writeToTag}
            onBack={() => setCurrentStep(3)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={[styles.backText, { color: colors.textSecondary }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Write tag</Text>
        <Text style={[styles.stepCounter, { color: colors.textTertiary }]}>
          Step {state.currentStep} of 4
        </Text>
      </View>
      
      <StepperBar currentStep={state.currentStep} onStepPress={setCurrentStep} />
      
      <View style={styles.content}>
        {renderStep()}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 20,
    fontWeight: '500',
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
  },
  stepCounter: {
    fontSize: 11,
  },
  content: {
    flex: 1,
  },
});