import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  InputAccessoryView,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const ACCESSORY_ID = 'alarmPrice';

import { AppHeader } from '../components/AppHeader';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import { formatNumber, parseLocaleNumber } from '../utils/format';

export function AlarmsScreen() {
  const { instruments, alarms, addAlarm, removeAlarm, clearTriggered, triggeredAlarms } = useApp();
  const [open, setOpen] = useState(false);
  const [instrumentId, setInstrumentId] = useState('USDTRY');
  const [direction, setDirection] = useState<'above' | 'below'>('above');
  const [price, setPrice] = useState('');

  const selected = instruments.find((i) => i.id === instrumentId);

  const save = () => {
    const n = parseLocaleNumber(price);
    if (!n) return;
    addAlarm({ instrumentId, direction, price: n, enabled: true });
    setPrice('');
    setOpen(false);
  };

  return (
    <View style={styles.screen}>
      <AppHeader title="Kur Alarmı" showBack rightIcon="add" onRightPress={() => setOpen(true)} />
      <ScrollView contentContainerStyle={styles.body}>
        {triggeredAlarms.length > 0 ? (
          <TouchableOpacity style={styles.banner} onPress={clearTriggered}>
            <Text style={styles.bannerText}>
              {triggeredAlarms.length} alarm çalıştı. Okundu işaretle.
            </Text>
          </TouchableOpacity>
        ) : null}

        {alarms.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="notifications-outline" size={36} color={colors.muted} />
            <Text style={styles.emptyText}>Henüz alarm yok.</Text>
            <Text style={styles.emptyHint}>
              Hedef fiyatı kaydedince izin isteyeceğiz. Kur hedefe gelince bildirim gider (uygulama
              açık veya arkadayken).
            </Text>
          </View>
        ) : (
          alarms.map((alarm) => {
            const inst = instruments.find((i) => i.id === alarm.instrumentId);
            return (
              <View key={alarm.id} style={[styles.card, alarm.triggered && styles.cardHit]}>
                <View>
                  <Text style={styles.code}>{inst?.code ?? alarm.instrumentId}</Text>
                  <Text style={styles.meta}>
                    Satış {alarm.direction === 'above' ? 'üstüne' : 'altına'} {formatNumber(alarm.price, 3)}
                  </Text>
                  {inst ? (
                    <Text style={styles.now}>Şu an: {formatNumber(inst.sell, inst.decimals)}</Text>
                  ) : null}
                </View>
                <TouchableOpacity onPress={() => removeAlarm(alarm.id)}>
                  <Ionicons name="trash-outline" size={18} color={colors.down} />
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <KeyboardAvoidingView
          style={styles.overlayFlex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
        <Pressable
          style={styles.overlay}
          onPress={() => {
            Keyboard.dismiss();
            setOpen(false);
          }}
        >
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.sheetTitle}>Yeni alarm</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
              {instruments
                .filter((i) => i.type !== 'cross')
                .map((i) => (
                  <TouchableOpacity
                    key={i.id}
                    style={[styles.chip, instrumentId === i.id && styles.chipOn]}
                    onPress={() => {
                      setInstrumentId(i.id);
                      setPrice(String(i.sell).replace('.', ','));
                    }}
                  >
                    <Text style={[styles.chipText, instrumentId === i.id && styles.chipTextOn]}>{i.code}</Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
            <View style={styles.dirs}>
              <TouchableOpacity
                style={[styles.dir, direction === 'above' && styles.dirOn]}
                onPress={() => setDirection('above')}
              >
                <Text style={[styles.dirText, direction === 'above' && styles.dirTextOn]}>Üstüne çıkınca</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dir, direction === 'below' && styles.dirOn]}
                onPress={() => setDirection('below')}
              >
                <Text style={[styles.dirText, direction === 'below' && styles.dirTextOn]}>Altına inince</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              placeholder={selected ? `Hedef (${formatNumber(selected.sell, selected.decimals)})` : 'Hedef fiyat'}
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
              autoFocus
              inputAccessoryViewID={Platform.OS === 'ios' ? ACCESSORY_ID : undefined}
              style={styles.field}
              placeholderTextColor={colors.muted}
            />
            <TouchableOpacity style={styles.save} onPress={save}>
              <Text style={styles.saveText}>KAYDET</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
        </KeyboardAvoidingView>
        {Platform.OS === 'ios' ? (
          <InputAccessoryView nativeID={ACCESSORY_ID}>
            <View style={styles.accessory}>
              <TouchableOpacity onPress={Keyboard.dismiss} hitSlop={12}>
                <Text style={styles.accessoryDone}>Tamam</Text>
              </TouchableOpacity>
            </View>
          </InputAccessoryView>
        ) : null}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 16, paddingBottom: 40 },
  banner: {
    backgroundColor: colors.down,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  bannerText: { color: colors.white, fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: 48, gap: 8 },
  emptyText: { color: colors.textSecondary },
  emptyHint: {
    color: colors.muted,
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 24,
    lineHeight: 18,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHit: { borderColor: colors.down, backgroundColor: '#FFF5F5' },
  code: { fontWeight: '800', color: colors.text },
  meta: { color: colors.textSecondary, marginTop: 4, fontSize: 12 },
  now: { color: colors.navy, marginTop: 4, fontWeight: '700', fontSize: 12 },
  overlayFlex: { flex: 1 },
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    paddingBottom: 24,
  },
  sheetTitle: { fontWeight: '800', fontSize: 16, marginBottom: 12, color: colors.text },
  chips: { marginBottom: 12, flexGrow: 0 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { fontWeight: '700', fontSize: 12, color: colors.text },
  chipTextOn: { color: colors.white },
  dirs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  dir: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  dirOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  dirText: { fontWeight: '700', color: colors.text, fontSize: 12 },
  dirTextOn: { color: colors.white },
  field: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    backgroundColor: colors.listHeader,
  },
  accessory: {
    backgroundColor: colors.bg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'flex-end',
  },
  accessoryDone: { color: colors.accent, fontWeight: '800', fontSize: 16 },
  save: {
    marginTop: 16,
    backgroundColor: colors.greenBtn,
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveText: { color: colors.white, fontWeight: '800' },
});
