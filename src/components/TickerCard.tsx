import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import type { Instrument } from '../types';
import { formatNumber, formatPercent } from '../utils/format';
import { Sparkline } from './Sparkline';

export function TickerCard({ item }: { item: Instrument }) {
  const up = item.change >= 0;
  const color = up ? '#0A7A32' : '#C62828';
  return (
    <View style={styles.card}>
      <Text style={styles.code}>{item.code}</Text>
      <Text style={styles.price}>{formatNumber(item.sell, item.decimals)}</Text>
      <View style={styles.bottom}>
        <Text style={[styles.change, { color }]}>{formatPercent(item.change)}</Text>
        <Sparkline values={item.sparkline} color={color} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 132,
    marginRight: 16,
    paddingTop: 2,
  },
  code: {
    color: '#5C4B00',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  price: {
    marginTop: 4,
    color: colors.onBrand,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
  },
  bottom: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  change: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
});
