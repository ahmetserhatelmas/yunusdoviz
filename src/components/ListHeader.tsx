import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '../theme';

type Props = {
  onSort?: () => void;
};

export function ListHeader({ onSort }: Props) {
  return (
    <View style={styles.row}>
      <TouchableOpacity style={styles.unit} onPress={onSort} activeOpacity={0.7}>
        <Text style={styles.label}>Birim</Text>
        <Ionicons name="swap-vertical" size={14} color={colors.textSecondary} />
      </TouchableOpacity>
      <Text style={styles.col}>Alış</Text>
      <Text style={styles.col}>Satış</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.listHeader,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  unit: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  label: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  col: {
    flex: 0.9,
    textAlign: 'right',
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});
