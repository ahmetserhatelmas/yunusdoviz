import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { AppHeader } from '../components/AppHeader';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import { formatNumber, formatPercent, parseLocaleNumber } from '../utils/format';

export function PortfolioScreen() {
  const navigation = useNavigation();
  const { instruments, portfolio, addHolding, removeHolding } = useApp();
  const [open, setOpen] = useState(false);
  const [instrumentId, setInstrumentId] = useState('USDTRY');
  const [amount, setAmount] = useState('');
  const [cost, setCost] = useState('');

  const rows = useMemo(() => {
    return portfolio.map((item) => {
      const inst = instruments.find((i) => i.id === item.instrumentId);
      const current = inst?.sell ?? item.costPrice;
      const value = item.amount * current;
      const costValue = item.amount * item.costPrice;
      const pnl = value - costValue;
      const pnlPct = costValue ? (pnl / costValue) * 100 : 0;
      return { item, inst, value, costValue, pnl, pnlPct };
    });
  }, [portfolio, instruments]);

  const totals = rows.reduce(
    (acc, row) => {
      acc.value += row.value;
      acc.cost += row.costValue;
      acc.pnl += row.pnl;
      return acc;
    },
    { value: 0, cost: 0, pnl: 0 },
  );

  const save = () => {
    const amt = parseLocaleNumber(amount);
    const price = parseLocaleNumber(cost);
    if (!amt || !price) {
      Alert.alert('Eksik bilgi', 'Miktar ve alış fiyatı girin.');
      return;
    }
    addHolding({ instrumentId, amount: amt, costPrice: price });
    setAmount('');
    setCost('');
    setOpen(false);
  };

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Portföy"
        rightIcon="add"
        onRightPress={() => setOpen(true)}
      />
      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>Toplam değer (TRY)</Text>
        <Text style={styles.summaryValue}>{formatNumber(totals.value, 2)}</Text>
        <Text style={[styles.summaryPnl, { color: totals.pnl >= 0 ? colors.up : colors.down }]}>
          {formatNumber(totals.pnl, 2)}  ({formatPercent(totals.cost ? (totals.pnl / totals.cost) * 100 : 0)})
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {rows.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="briefcase-outline" size={36} color={colors.muted} />
            <Text style={styles.emptyText}>Henüz varlık eklemediniz.</Text>
            <TouchableOpacity style={styles.cta} onPress={() => setOpen(true)}>
              <Text style={styles.ctaText}>Varlık ekle</Text>
            </TouchableOpacity>
          </View>
        ) : (
          rows.map(({ item, inst, value, pnl, pnlPct }) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View>
                  <Text style={styles.code}>{inst?.code ?? item.instrumentId}</Text>
                  <Text style={styles.meta}>
                    {formatNumber(item.amount, 2)} × alış {formatNumber(item.costPrice, 3)}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => removeHolding(item.id)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={colors.down} />
                </TouchableOpacity>
              </View>
              <View style={styles.cardBottom}>
                <Text style={styles.value}>{formatNumber(value, 2)} ₺</Text>
                <Text style={{ color: pnl >= 0 ? colors.up : colors.down, fontWeight: '700' }}>
                  {formatPercent(pnlPct)}
                </Text>
              </View>
            </View>
          ))
        )}
        <TouchableOpacity
          style={styles.link}
          onPress={() => navigation.dispatch(DrawerActions.jumpTo('ProfitLoss'))}
        >
          <Text style={styles.linkText}>Geçmişe dönük kar / zarar hesapla</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet}>
            <Text style={styles.sheetTitle}>Portföye ekle</Text>
            <ScrollView horizontal style={styles.chips} showsHorizontalScrollIndicator={false}>
              {instruments
                .filter((i) => i.type !== 'cross')
                .map((i) => (
                  <TouchableOpacity
                    key={i.id}
                    style={[styles.chip, instrumentId === i.id && styles.chipOn]}
                    onPress={() => {
                      setInstrumentId(i.id);
                      setCost(String(i.sell).replace('.', ','));
                    }}
                  >
                    <Text style={[styles.chipText, instrumentId === i.id && styles.chipTextOn]}>
                      {i.code}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>
            <TextInput
              placeholder="Miktar"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
              style={styles.field}
              placeholderTextColor={colors.muted}
            />
            <TextInput
              placeholder="Alış fiyatı (TRY)"
              keyboardType="decimal-pad"
              value={cost}
              onChangeText={setCost}
              style={styles.field}
              placeholderTextColor={colors.muted}
            />
            <TouchableOpacity style={styles.save} onPress={save}>
              <Text style={styles.saveText}>KAYDET</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  summary: {
    backgroundColor: colors.navy,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  summaryLabel: { color: '#5C4B00', fontSize: 12, fontWeight: '600' },
  summaryValue: { color: colors.onBrand, fontSize: 28, fontWeight: '800', marginTop: 4 },
  summaryPnl: { marginTop: 4, fontWeight: '700' },
  list: { padding: 16, paddingBottom: 40 },
  empty: { alignItems: 'center', paddingTop: 48, gap: 10 },
  emptyText: { color: colors.textSecondary },
  cta: { backgroundColor: colors.navy, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  ctaText: { color: colors.onBrand, fontWeight: '700' },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between' },
  code: { fontWeight: '800', color: colors.text, fontSize: 16 },
  meta: { color: colors.textSecondary, marginTop: 4, fontSize: 12 },
  cardBottom: { marginTop: 10, flexDirection: 'row', justifyContent: 'space-between' },
  value: { fontWeight: '800', color: colors.text },
  link: { alignItems: 'center', marginTop: 12 },
  linkText: { color: colors.accent, fontWeight: '700' },
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    paddingBottom: 32,
  },
  sheetTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginBottom: 12 },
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
  chipText: { color: colors.text, fontWeight: '700', fontSize: 12 },
  chipTextOn: { color: colors.onBrand },
  field: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 16,
    color: colors.text,
  },
  save: {
    backgroundColor: colors.greenBtn,
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveText: { color: colors.white, fontWeight: '800', letterSpacing: 0.6 },
});
