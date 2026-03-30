// src/features/write/hooks/useWriteFlow.ts
import { useState, useCallback } from 'react';
import { WriteState, PayloadType, PayloadData, WriteOptions } from '../types';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const initialPayloadData: PayloadData = {
  message: '',
  language: 'en'
};

export const useWriteFlow = () => {
  const [state, setState] = useState<WriteState>({
    currentStep: 1,
    payloadType: 'text',
    payloadData: initialPayloadData,
    options: {
      lockTag: false,
      passwordProtect: false,
      batchMode: true,
    },
    batchCount: 0,
  });

  const setCurrentStep = useCallback((step: 1 | 2 | 3 | 4) => {
    setState(prev => ({ ...prev, currentStep: step }));
  }, []);

  const setPayloadType = useCallback((type: PayloadType) => {
    // Reset payload data when type changes
    let newPayloadData: PayloadData;
    switch (type) {
      case 'text':
        newPayloadData = { message: '', language: 'en' };
        break;
      case 'url':
        newPayloadData = { url: '', scheme: 'https://' };
        break;
      case 'vcard':
        newPayloadData = { name: '', phone: '', email: '' };
        break;
      case 'mime':
        newPayloadData = { mimeType: 'application/json', data: '' };
        break;
      case 'wifi':
        newPayloadData = { ssid: '', password: '', security: 'WPA2' };
        break;
      case 'raw':
        newPayloadData = { hex: '' };
        break;
      default:
        newPayloadData = { message: '', language: 'en' };
    }
    
    setState(prev => ({ 
      ...prev, 
      payloadType: type,
      payloadData: newPayloadData 
    }));
  }, []);

  const updatePayloadData = useCallback((data: Partial<PayloadData>) => {
    setState(prev => ({
      ...prev,
      payloadData: { ...prev.payloadData, ...data }
    }));
  }, []);

  const updateOptions = useCallback((options: Partial<WriteOptions>) => {
    setState(prev => ({
      ...prev,
      options: { ...prev.options, ...options }
    }));
  }, []);

  const incrementBatchCount = useCallback(() => {
    setState(prev => ({
      ...prev,
      batchCount: prev.batchCount + 1
    }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const resetBatchCount = useCallback(() => {
    setState(prev => ({ ...prev, batchCount: 0 }));
  }, []);

  const reset = useCallback(() => {
    setState({
      currentStep: 1,
      payloadType: 'text',
      payloadData: initialPayloadData,
      options: {
        lockTag: false,
        passwordProtect: false,
        batchMode: true,
      },
      batchCount: 0,
    });
  }, []);

  // Calculate NDEF payload size (simplified)
  const calculatePayloadSize = useCallback(() => {
    const encoder = new TextEncoder();
    let rawData = '';
    
    switch (state.payloadType) {
      case 'text':
        rawData = (state.payloadData as any).message || '';
        break;
      case 'url':
        rawData = (state.payloadData as any).url || '';
        break;
      case 'vcard':
        const vcard = (state.payloadData as any);
        rawData = `BEGIN:VCARD\nVERSION:3.0\nFN:${vcard.name || ''}\n${vcard.phone ? `TEL:${vcard.phone}\n` : ''}${vcard.email ? `EMAIL:${vcard.email}\n` : ''}END:VCARD`;
        break;
      case 'wifi':
        const wifi = (state.payloadData as any);
        rawData = `WIFI:S:${wifi.ssid || ''};T:${wifi.security || 'WPA2'};P:${wifi.password || ''};;`;
        break;
      default:
        rawData = '';
    }
    
    const bytes = encoder.encode(rawData).length + 4; // +4 for NDEF header
    const maxSize = 540; // Typical NTAG215 capacity
    return { bytes, maxSize, percentage: Math.min(100, Math.round((bytes / maxSize) * 100)) };
  }, [state.payloadType, state.payloadData]);

  // Simulate writing to tag
  const writeToTag = useCallback(async () => {
    try {
      // This will be replaced with actual NFC write logic
      console.log('Writing to tag:', {
        type: state.payloadType,
        data: state.payloadData,
        options: state.options
      });
      
      // Simulate NFC write delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (state.options.batchMode) {
        incrementBatchCount();
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      
      return { success: true };
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return { success: false, error };
    }
  }, [state, incrementBatchCount]);

  return {
    state,
    setCurrentStep,
    setPayloadType,
    updatePayloadData,
    updateOptions,
    writeToTag,
    reset,
    calculatePayloadSize,
    batchCount: state.batchCount,
  };
};