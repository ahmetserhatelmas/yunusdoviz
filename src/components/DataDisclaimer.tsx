import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

export const DISCLAIMER =
  "Burada yer alan veriler datshop.com.tr 'den alınan serbest piyasaya verileridir. Sadece bilgilendirme amacı ile hazırlanmıştır.";

export function DataDisclaimer() {
  return (
    <View style={styles.wrap}>
      <Text style={styles.text}>{DISCLAIMER}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 28,
  },
  text: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
  },
});
