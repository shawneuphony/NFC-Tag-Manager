// src/features/write/hooks/useWriteFlow.ts
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { NFCService } from '../../../lib/nfc/NFCService';
import { NdefEncoder, WritePayload } from '../../../lib/nfc/NdefEncoder';
import { PayloadData, PayloadType, WriteOptions, WriteState } from '../types';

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

  const nfcService = useRef(NFCService.getInstance());
  const [isWriting, setIsWriting] = useState(false);

  useEffect(() => {
    const initNFC = async () => {
      await nfcService.current.initialize();
    };
    initNFC();
  }, []);

  const setCurrentStep = useCallback((step: 1 | 2 | 3 | 4) => {
    setState(prev => ({ ...prev, currentStep: step }));
  }, []);

  const setPayloadType = useCallback((type: PayloadType) => {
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
  }, []);

  const calculatePayloadSize = useCallback(() => {
    try {
      const payload: WritePayload = {
        type: state.payloadType,
        data: state.payloadData,
      };
      const bytes = NdefEncoder.calculateSize(payload);
      const maxSize = 540;
      return { bytes, maxSize, percentage: Math.min(100, Math.round((bytes / maxSize) * 100)) };
    } catch (error) {
      console.error('Error calculating size:', error);
      return { bytes: 0, maxSize: 540, percentage: 0 };
    }
  }, [state.payloadType, state.payloadData]);

  const writeToTag = useCallback(async () => {
    if (isWriting) return;
    
    setIsWriting(true);
    
    try {
      // Prepare the payload
      const payload: WritePayload = {
        type: state.payloadType,
        data: state.payloadData,
      };
      
      // Validate payload
      if (state.payloadType === 'text' && !(state.payloadData as any).message) {
        throw new Error('Please enter a message');
      }
      if (state.payloadType === 'url' && !(state.payloadData as any).url) {
        throw new Error('Please enter a URL');
      }
      if (state.payloadType === 'vcard' && !(state.payloadData as any).name) {
        throw new Error('Please enter a name');
      }
      if (state.payloadType === 'wifi' && !(state.payloadData as any).ssid) {
        throw new Error('Please enter a network name');
      }
      
      console.log('Encoding payload:', payload);
      const records = NdefEncoder.encodePayload(payload);
      console.log('Encoded records:', records);
      
      // Write to tag
      await nfcService.current.writeToTag(records, {
        lock: state.options.lockTag,
        password: state.options.passwordProtect ? state.options.password : undefined,
      });
      
      // Success feedback
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      if (state.options.batchMode) {
        incrementBatchCount();
        Alert.alert('Success', `Tag written! Batch count: ${state.batchCount + 1}`);
      } else {
        Alert.alert('Success', 'Tag written successfully!');
      }
      
      return { success: true };
    } catch (error) {
      console.error('Write failed:', error);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      
      let errorMessage = 'Failed to write to tag';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      Alert.alert('Write Failed', errorMessage);
      throw error;
    } finally {
      setIsWriting(false);
    }
  }, [state, isWriting, incrementBatchCount]);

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
    isWriting,
  };
};