import React from 'react';
import { Modal, Pressable, View, StyleSheet, ScrollView } from 'react-native';
import { colors as c } from '../theme';

// Simple slide-up bottom sheet built on Modal (no extra deps).
export default function Sheet({
  visible,
  onClose,
  children,
  footer,
  maxHeightPct = 0.78,
}: {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxHeightPct?: number;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { maxHeight: `${maxHeightPct * 100}%` }]}>
        <View style={styles.grabber} />
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
        {footer}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: c.backdrop },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: c.paperSheet,
    borderTopWidth: 3,
    borderColor: c.ink,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 28,
  },
  grabber: { width: 46, height: 5, borderRadius: 3, backgroundColor: c.grabber, alignSelf: 'center', marginBottom: 14 },
});
