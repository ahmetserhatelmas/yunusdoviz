import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '../theme';

type Props = {
  visible: boolean;
  value: Date;
  onCancel: () => void;
  onConfirm: (date: Date) => void;
};

export function DatePickerModal({ visible, value, onCancel, onConfirm }: Props) {
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (visible) setDraft(value);
  }, [visible, value]);

  const confirm = () => {
    const next = new Date(draft.getFullYear(), draft.getMonth(), draft.getDate());
    const cap = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    onConfirm(next > cap ? cap : next);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={styles.sheet}>
          <Text style={styles.title}>Tarih Seçin</Text>
          <DateTimePicker
            value={draft}
            mode="date"
            display="spinner"
            locale="tr-TR"
            themeVariant="dark"
            maximumDate={today}
            minimumDate={new Date(2015, 0, 1)}
            onChange={(_, selected) => {
              if (selected) setDraft(selected);
            }}
            style={styles.picker}
          />
          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancel} onPress={onCancel}>
              <Text style={styles.cancelText}>Vazgeç</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.ok} onPress={confirm}>
              <Text style={styles.okText}>Onayla</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  sheet: {
    backgroundColor: '#2C2C2E',
    borderRadius: 16,
    paddingTop: 16,
    paddingBottom: 14,
    paddingHorizontal: 12,
  },
  title: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 4,
  },
  picker: {
    height: Platform.OS === 'ios' ? 196 : 180,
    alignSelf: 'stretch',
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancel: {
    flex: 1,
    backgroundColor: '#3A3A3C',
    borderRadius: 22,
    paddingVertical: 12,
    alignItems: 'center',
  },
  ok: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 22,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: { color: colors.white, fontWeight: '700' },
  okText: { color: colors.onBrand, fontWeight: '800' },
});
