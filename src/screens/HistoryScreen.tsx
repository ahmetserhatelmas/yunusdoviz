import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { fetchHistoricalMarket, type HistoryQuote } from '../api/history';
import { AppHeader } from '../components/AppHeader';
import { DatePickerModal } from '../components/DatePickerModal';
import { SegmentedControl } from '../components/SegmentedControl';
import { colors } from '../theme';
import { formatDateTR, formatNumber, toIsoDate } from '../utils/format';

export function HistoryScreen() {
  const [mode, setMode] = useState('DÖVİZ');
  const [date, setDate] = useState(() => new Date());
  const [picker, setPicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quotes, setQuotes] = useState<HistoryQuote[]>([]);
  const [usedDate, setUsedDate] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    void fetchHistoricalMarket(toIsoDate(date))
      .then((result) => {
        if (cancelled) return;
        setQuotes(result.quotes);
        setUsedDate(result.usedDate);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setQuotes([]);
        setError(e instanceof Error ? e.message : 'Kurlar alınamadı');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const rows = useMemo(() => {
    const type = mode === 'DÖVİZ' ? ['currency', 'cross'] : ['gold'];
    return quotes.filter((q) => type.includes(q.type));
  }, [quotes, mode]);

  const used = usedDate ? usedDate.split('-').reverse().join('.') : null;
  const selectedLabel = formatDateTR(date);

  return (
    <View style={styles.screen}>
      <AppHeader title="Geçmiş Kurlar" />
      <SegmentedControl options={['DÖVİZ', 'ALTIN']} value={mode} onChange={setMode} />

      <TouchableOpacity style={styles.dateRow} onPress={() => setPicker(true)}>
        <Ionicons name="calendar-outline" size={18} color={colors.text} />
        <Text style={styles.dateText}>{selectedLabel}</Text>
      </TouchableOpacity>

      {used && used !== selectedLabel ? (
        <Text style={styles.note}>En yakın işlem günü: {used}</Text>
      ) : null}

      <View style={styles.header}>
        <Text style={[styles.hCell, styles.hUnit]}>Birim</Text>
        <Text style={styles.hCell}>Alış</Text>
        <Text style={styles.hCell}>Satış</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={[styles.unit, styles.hUnit]}>{item.code}</Text>
              <Text style={styles.price}>{formatNumber(item.buy, item.decimals)}</Text>
              <Text style={styles.price}>{formatNumber(item.sell, item.decimals)}</Text>
            </View>
          )}
        />
      )}

      <DatePickerModal
        visible={picker}
        value={date}
        onCancel={() => setPicker(false)}
        onConfirm={(next) => {
          setDate(next);
          setPicker(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateText: { fontSize: 16, fontWeight: '800', color: colors.text },
  note: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    color: colors.textSecondary,
    fontSize: 12,
  },
  header: {
    flexDirection: 'row',
    backgroundColor: colors.listHeader,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  hCell: {
    flex: 0.9,
    textAlign: 'right',
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  hUnit: { flex: 1.3, textAlign: 'left' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 2,
    borderBottomColor: colors.navy,
  },
  unit: { fontWeight: '800', color: colors.text, fontSize: 14 },
  price: { flex: 0.9, textAlign: 'right', fontWeight: '700', color: colors.text, fontSize: 14 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  error: { color: colors.down, textAlign: 'center' },
});
