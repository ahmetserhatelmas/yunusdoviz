import { DrawerActions, useNavigation } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { fetchForexChanges } from '../api/rates';
import { AppHeader } from '../components/AppHeader';
import { SegmentedControl } from '../components/SegmentedControl';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import type { Timeframe } from '../types';
import { formatNumber, formatPercent } from '../utils/format';

const FRAMES: { label: string; value: Timeframe }[] = [
  { label: 'GÜN', value: '1d' },
  { label: 'HAFTA', value: '1w' },
  { label: 'AY', value: '1m' },
  { label: '6 AY', value: '6m' },
  { label: 'YIL', value: '1y' },
  { label: '5 YIL', value: '5y' },
  { label: 'MAX', value: 'max' },
];

export function WinnersLosersScreen() {
  const navigation = useNavigation();
  const { instruments } = useApp();
  const [tab, setTab] = useState('KAZANANLAR');
  const [frame, setFrame] = useState<Timeframe>('1w');
  const [overrides, setOverrides] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (frame === '1d') {
      setOverrides({});
      return;
    }
    setLoading(true);
    void fetchForexChanges(frame)
      .then((map) => {
        if (!cancelled) setOverrides(map);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [frame]);

  const rows = useMemo(() => {
    const mapped = instruments.map((item) => ({
      ...item,
      change: overrides[item.id] ?? (frame === '1d' ? item.change : item.change),
    }));
    const filtered =
      tab === 'KAZANANLAR'
        ? mapped.filter((i) => i.change > 0).sort((a, b) => b.change - a.change)
        : mapped.filter((i) => i.change < 0).sort((a, b) => a.change - b.change);
    return filtered;
  }, [instruments, overrides, tab, frame]);

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Kazananlar Kaybedenler"
        onRightPress={() => navigation.dispatch(DrawerActions.jumpTo('Alarms'))}
      />
      <SegmentedControl options={['KAZANANLAR', 'KAYBEDENLER']} value={tab} onChange={setTab} />
      <View style={styles.frames}>
        {FRAMES.map((f) => {
          const on = f.value === frame;
          return (
            <TouchableOpacity key={f.value} onPress={() => setFrame(f.value)}>
              <Text style={[styles.frame, on && styles.frameOn]}>{f.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 24 }} color={colors.accent} />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.name}>{item.code}</Text>
              <Text style={styles.mid}>{formatNumber(item.sell, item.decimals)}</Text>
              <Text style={[styles.pct, { color: item.change >= 0 ? colors.up : colors.down }]}>
                {formatPercent(item.change)}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  frames: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  frame: { fontSize: 11, color: colors.muted, fontWeight: '700' },
  frameOn: { color: colors.accent },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  name: { flex: 1.2, color: colors.textSecondary, fontWeight: '700', fontSize: 13 },
  mid: { flex: 0.9, textAlign: 'center', color: colors.text, fontWeight: '600' },
  pct: { flex: 0.7, textAlign: 'right', fontWeight: '700' },
});
