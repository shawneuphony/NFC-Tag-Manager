// src/features/scan/ScanScreen.tsx - Add this to the success state
case 'success':
  console.log('Tag data received:', state.currentTag);
  console.log('NDEF Records:', state.currentTag?.ndefRecords);
  return (
    <>
      <View style={[styles.successIndicator, { backgroundColor: colors.success + '20' }]}>
        <ScanRing status="success" />
        <Text style={[styles.successText, { color: colors.success }]}>Tag detected!</Text>
        <Text style={[styles.recordCount, { color: colors.textSecondary }]}>
          {state.currentTag?.ndefRecords.length || 0} NDEF record(s) found
        </Text>
      </View>
      {state.currentTag && (
        <TagResultCard
          tag={state.currentTag}
          onSaveToHistory={handleSaveToHistory}
          onWriteSame={handleWriteSame}
        />
      )}
    </>
  );