import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { fetchForexChanges } from '../api/rates';
import { AppHeader } from '../components/AppHeader';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import type { Timeframe } from '../types';
import { formatNumber, formatPercent, parseLocaleNumber } from '../utils/format';

const PERIODS: { label: string; value: Timeframe }[] = [
  { label: '1 Gün', value: '1d' },
  { label: '1 Hafta', value: '1w' },
  { label: '1 Ay', value: '1m' },
  { label: '6 Ay', value: '6m' },
  { label: '1 Yıl', value: '1y' },
];

const ACTIONS = ['ALSAYDIM', 'SATSAYDIM'] as const;

export function ProfitLossScreen() {
  const { instruments } = useApp();
  const currencies = instruments.filter((i) => i.type === 'currency');
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>(PERIODS[0]);
  const [amount, setAmount] = useState('1000');
  const [code, setCode] = useState('USDTRY');
  const [action, setAction] = useState<(typeof ACTIONS)[number]>('ALSAYDIM');
  const [picker, setPicker] = useState<'period' | 'code' | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    past: number;
    now: number;
    pnl: number;
    pnlPct: number;
  } | null>(null);

  const selected = useMemo(
    () => instruments.find((i) => i.id === code),
    [instruments, code],
  );

  const calculate = async () => {
    const qty = parseLocaleNumber(amount);
    if (!selected || !qty) return;
    setLoading(true);
    try {
      let change = selected.change;
      if (period.value !== '1d') {
        const map = await fetchForexChanges(period.value);
        change = map[selected.id] ?? selected.change;
      }
      const now = selected.sell;
      const past = now / (1 + change / 100);
      const nowValue = qty * now;
      const pastValue = qty * past;
      const raw = action === 'ALSAYDIM' ? nowValue - pastValue : pastValue - nowValue;
      setResult({
        past,
        now,
        pnl: raw,
        pnlPct: pastValue ? (raw / pastValue) * 100 : 0,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <AppHeader title="Kar / Zarar Hesaplama" />
      <View style={styles.form}>
        <View style={styles.row}>
          <TouchableOpacity style={styles.underline} onPress={() => setPicker('period')}>
            <Text style={styles.value}>{period.label}</Text>
          </TouchableOpacity>
          <Text style={styles.suffix}>ÖNCE</Text>
        </View>
        <View style={styles.row}>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            style={[styles.underline, styles.input]}
          />
          <TouchableOpacity style={styles.underline} onPress={() => setPicker('code')}>
            <Text style={styles.value}>{selected?.code.replace('TRY', '') ?? 'USD'} ▾</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.actions}>
          {ACTIONS.map((item) => {
            const on = action === item;
            return (
              <TouchableOpacity
                key={item}
                style={[styles.actionBtn, on && styles.actionOn]}
                onPress={() => {
                  setAction(item);
                  setResult(null);
                }}
              >
                <Text style={[styles.actionText, on && styles.actionTextOn]}>{item}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.button} onPress={() => void calculate()} disabled={loading}>
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buttonText}>HESAPLA</Text>
          )}
        </TouchableOpacity>

        {result ? (
          <View style={styles.result}>
            <Text style={styles.resultLine}>
              {period.label} önce kur: {formatNumber(result.past, selected?.decimals ?? 3)}
            </Text>
            <Text style={styles.resultLine}>
              Bugünkü kur: {formatNumber(result.now, selected?.decimals ?? 3)}
            </Text>
            <Text style={[styles.pnl, { color: result.pnl >= 0 ? colors.up : colors.down }]}>
              {result.pnl >= 0 ? 'Kâr' : 'Zarar'}: {formatNumber(result.pnl, 2)} ₺
            </Text>
            <Text style={{ color: result.pnl >= 0 ? colors.up : colors.down, fontWeight: '700' }}>
              {formatPercent(result.pnlPct)}
            </Text>
          </View>
        ) : null}
      </View>

      <Modal visible={picker !== null} transparent animationType="fade" onRequestClose={() => setPicker(null)}>
        <Pressable style={styles.overlay} onPress={() => setPicker(null)}>
          <Pressable style={styles.sheet}>
            <ScrollView>
              {picker === 'period'
                ? PERIODS.map((p) => (
                    <TouchableOpacity
                      key={p.value}
                      style={styles.option}
                      onPress={() => {
                        setPeriod(p);
                        setPicker(null);
                        setResult(null);
                      }}
                    >
                      <Text style={styles.optionText}>{p.label}</Text>
                    </TouchableOpacity>
                  ))
                : currencies.map((c) => (
                      <TouchableOpacity
                        key={c.id}
                        style={styles.option}
                        onPress={() => {
                          setCode(c.id);
                          setPicker(null);
                          setResult(null);
                        }}
                      >
                        <Text style={styles.optionText}>{c.code}</Text>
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
  form: { paddingHorizontal: 24, paddingTop: 28 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 16, marginBottom: 8 },
  underline: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 10,
  },
  input: { fontSize: 18, color: colors.text, fontWeight: '600' },
  value: { fontSize: 18, color: colors.text, fontWeight: '600' },
  suffix: { color: colors.muted, fontWeight: '700', paddingBottom: 12 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  actionBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  actionText: { fontSize: 13, fontWeight: '800', color: colors.textSecondary, letterSpacing: 0.3 },
  actionTextOn: { color: colors.onBrand },
  button: {
    marginTop: 36,
    backgroundColor: colors.greenBtn,
    borderRadius: 28,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: { color: colors.white, fontWeight: '800', letterSpacing: 1 },
  result: {
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.listHeader,
    gap: 6,
  },
  resultLine: { color: colors.textSecondary },
  pnl: { marginTop: 8, fontSize: 22, fontWeight: '800' },
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '60%',
    paddingBottom: 24,
  },
  option: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  optionText: { fontSize: 16, fontWeight: '600', color: colors.text },
});
