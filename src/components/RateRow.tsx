import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import type { Instrument } from '../types';
import { formatNumber, formatPercent } from '../utils/format';

export function RateRow({ item }: { item: Instrument }) {
  const up = item.change >= 0;
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.code}>{item.code}</Text>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.timeRow}>
          <Ionicons name="time-outline" size={12} color={colors.muted} />
          <Text style={styles.time}>{item.updatedAt}</Text>
        </View>
      </View>
      <Text style={styles.price}>{formatNumber(item.buy, item.decimals)}</Text>
      <View style={styles.right}>
        <Text style={styles.price}>{formatNumber(item.sell, item.decimals)}</Text>
        <Text style={[styles.change, { color: up ? colors.up : colors.down }]}>
          {formatPercent(item.change)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: colors.navy,
    backgroundColor: colors.bg,
  },
  left: {
    flex: 1.3,
  },
  code: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  name: {
    marginTop: 1,
    fontSize: 12,
    color: colors.textSecondary,
  },
  timeRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  time: {
    fontSize: 11,
    color: colors.muted,
  },
  price: {
    flex: 0.9,
    textAlign: 'right',
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  right: {
    flex: 0.95,
    alignItems: 'flex-end',
  },
  change: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: '600',
  },
});
