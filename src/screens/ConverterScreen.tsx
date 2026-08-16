import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { convertAmount } from '../api/rates';
import { AppHeader } from '../components/AppHeader';
import { SegmentedControl } from '../components/SegmentedControl';
import { useApp } from '../context/AppContext';
import type { TabParamList } from '../navigation/types';
import { colors } from '../theme';
import type { Instrument } from '../types';
import { formatNumber, parseLocaleNumber } from '../utils/format';

type Mode = 'DÖVİZ' | 'ALTIN';

function unitLabel(id: string, instruments: Instrument[]): { code: string; name: string } {
  if (id === 'TRY') return { code: 'TRY', name: 'Türk Lirası' };
  const item = instruments.find((i) => i.id === id);
  return { code: item?.code ?? id, name: item?.name ?? id };
}

export function ConverterScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const { instruments } = useApp();
  const [mode, setMode] = useState<Mode>('DÖVİZ');
  const [fromId, setFromId] = useState('USDTRY');
  const [toId, setToId] = useState('TRY');
  const [amount, setAmount] = useState('1');
  const [picker, setPicker] = useState<'from' | 'to' | null>(null);

  const options = useMemo(() => {
    const list =
      mode === 'DÖVİZ'
        ? instruments.filter((i) => i.type === 'currency')
        : instruments.filter((i) => i.type === 'gold' && i.converterCode);
    return list;
  }, [instruments, mode]);

  const result = useMemo(() => {
    const n = parseLocaleNumber(amount);
    return convertAmount(instruments, fromId, toId, n);
  }, [amount, fromId, toId, instruments]);

  const rate = useMemo(() => convertAmount(instruments, fromId, toId, 1), [fromId, toId, instruments]);
  const fromMeta = unitLabel(fromId, instruments);
  const toMeta = unitLabel(toId, instruments);

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const onModeChange = (value: string) => {
    const next = value as Mode;
    setMode(next);
    if (next === 'DÖVİZ') {
      setFromId('USDTRY');
      setToId('TRY');
    } else {
      setFromId('GRA');
      setToId('TRY');
    }
    setAmount('1');
  };

  const share = async () => {
    const text = `Yunus Döviz\n${amount} ${fromMeta.code} = ${formatNumber(result, 2)} ${toMeta.code}\nKur: ${formatNumber(rate, 4)}`;
    await Share.share({ message: text }).catch(() => undefined);
  };

  const pickerItems = useMemo(() => {
    const extras = [{ id: 'TRY', code: 'TRY', name: 'Türk Lirası' }];
    return [...extras, ...options.map((i) => ({ id: i.id, code: i.code, name: i.name }))];
  }, [options]);

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Çevirici"
        rightIcon="share-outline"
        onRightPress={() => void share()}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <SegmentedControl options={['DÖVİZ', 'ALTIN']} value={mode} onChange={onModeChange} />

        <View style={styles.pair}>
          <TouchableOpacity style={styles.side} onPress={() => setPicker('from')}>
            <Text style={styles.pairCode}>{fromMeta.code.replace('TRY', '') || fromMeta.code}</Text>
            <Text style={styles.pairName} numberOfLines={1}>
              {fromMeta.name}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.swap} onPress={swap}>
            <Ionicons name="swap-horizontal" size={20} color={colors.highlightText} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.side} onPress={() => setPicker('to')}>
            <Text style={styles.pairCode}>{toMeta.code === 'TRY' ? 'TRY' : toMeta.code.replace('TRY', '')}</Text>
            <Text style={styles.pairName} numberOfLines={1}>
              {toMeta.name}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.rate}>{formatNumber(rate, 4)}</Text>

        <View style={styles.boxes}>
          <View style={styles.box}>
            <Ionicons name="pencil" size={16} color={colors.muted} style={styles.pencil} />
            <TextInput
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              style={styles.input}
            />
            <Text style={styles.boxLabel}>{fromMeta.code === 'TRY' ? 'TRY' : fromMeta.code.replace('TRY', '') || fromMeta.code}</Text>
          </View>
          <View style={styles.box}>
            <Text style={styles.result}>{formatNumber(result, 2)}</Text>
            <Text style={styles.boxLabel}>{toMeta.code === 'TRY' ? 'TRY' : toMeta.code.replace('TRY', '') || toMeta.code}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.more}
          onPress={() => navigation.navigate('ProfitLoss')}
        >
          <Ionicons name="calculator-outline" size={18} color={colors.accent} />
          <Text style={styles.moreText}>Kar / Zarar Hesaplama</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>

      <Modal visible={picker !== null} transparent animationType="fade" onRequestClose={() => setPicker(null)}>
        <Pressable style={styles.overlay} onPress={() => setPicker(null)}>
          <Pressable style={styles.sheet}>
            <Text style={styles.sheetTitle}>{picker === 'from' ? 'Kaynak birim' : 'Hedef birim'}</Text>
            <ScrollView>
              {pickerItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.sheetRow}
                  onPress={() => {
                    if (picker === 'from') setFromId(item.id);
                    if (picker === 'to') setToId(item.id);
                    setPicker(null);
                  }}
                >
                  <Text style={styles.sheetCode}>{item.code}</Text>
                  <Text style={styles.sheetName}>{item.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  pair: {
    marginTop: 20,
    marginHorizontal: 16,
    backgroundColor: colors.highlight,
    borderRadius: 8,
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  side: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  pairCode: { fontSize: 22, fontWeight: '800', color: colors.highlightText },
  pairName: { marginTop: 2, fontSize: 12, color: colors.highlightText },
  swap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rate: {
    textAlign: 'center',
    marginTop: 18,
    color: colors.muted,
    fontSize: 16,
  },
  boxes: {
    marginTop: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 12,
  },
  box: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    minHeight: 96,
    justifyContent: 'center',
  },
  pencil: { position: 'absolute', top: 10, left: 10 },
  input: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    minWidth: 80,
  },
  result: { fontSize: 24, fontWeight: '800', color: colors.text, textAlign: 'center' },
  boxLabel: { marginTop: 6, color: colors.textSecondary, fontWeight: '700' },
  more: {
    marginTop: 28,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  moreText: { color: colors.accent, fontWeight: '700' },
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '70%',
    paddingBottom: 28,
  },
  sheetTitle: { fontSize: 16, fontWeight: '800', padding: 16, color: colors.text },
  sheetRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  sheetCode: { fontWeight: '800', color: colors.text },
  sheetName: { color: colors.textSecondary, marginTop: 2, fontSize: 12 },
});
