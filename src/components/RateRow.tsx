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
        <View style={styles.codeRow}>
          <Text style={styles.code}>{item.code}</Text>
          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={13} color={colors.muted} />
            <Text style={styles.time}>{item.updatedAt}</Text>
          </View>
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
      </View>
      <Text style={styles.buy}>{formatNumber(item.buy, item.decimals)}</Text>
      <View style={styles.right}>
        <Text style={styles.sell}>{formatNumber(item.sell, item.decimals)}</Text>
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
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: colors.navy,
    backgroundColor: colors.bg,
  },
  left: {
    flex: 1.3,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  code: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    color: colors.text,
  },
  name: {
    marginTop: 2,
    fontSize: 13,
    color: colors.textSecondary,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  time: {
    fontSize: 12,
    color: colors.muted,
  },
  buy: {
    flex: 0.9,
    textAlign: 'right',
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    color: colors.text,
  },
  sell: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    color: colors.text,
  },
  right: {
    flex: 0.95,
    alignItems: 'flex-end',
  },
  change: {
    marginTop: 3,
    fontSize: 13,
    fontWeight: '700',
  },
});
