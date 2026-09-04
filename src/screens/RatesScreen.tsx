import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { DrawerNavigationProp } from '@react-navigation/drawer';

import { AppHeader } from '../components/AppHeader';
import { DataDisclaimer } from '../components/DataDisclaimer';
import type { DrawerParamList } from '../navigation/types';
import { ListHeader } from '../components/ListHeader';
import { RateRow } from '../components/RateRow';
import { TickerCard } from '../components/TickerCard';
import { useApp } from '../context/AppContext';
import { ALL_CATALOG } from '../data/catalog';
import { colors } from '../theme';
import type { Instrument, InstrumentType } from '../types';

type SortKey = 'popularity' | 'change' | 'sell';

const POPULARITY = new Map(ALL_CATALOG.map((item, index) => [item.id, index]));

type Props = {
  filter: InstrumentType | 'currency-cross';
};

export function RatesScreen({ filter }: Props) {
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
  const { instruments, loading, error, refresh, favorites, toggleFavorite } = useApp();
  const [sortKey, setSortKey] = useState<SortKey>('popularity');
  const [pickerOpen, setPickerOpen] = useState(false);

  const list = useMemo(() => {
    const filtered = instruments.filter((item) =>
      filter === 'currency-cross' ? item.type === 'currency' || item.type === 'cross' : item.type === filter,
    );
    return [...filtered].sort((a, b) => {
      if (sortKey === 'popularity') {
        return (POPULARITY.get(a.id) ?? 999) - (POPULARITY.get(b.id) ?? 999);
      }
      if (sortKey === 'change') return b.change - a.change;
      return b.sell - a.sell;
    });
  }, [instruments, filter, sortKey]);

  const tickerItems = useMemo(() => {
    const favs = favorites
      .map((id) => instruments.find((i) => i.id === id))
      .filter((i): i is Instrument => Boolean(i));
    if (favs.length) return favs;
    return list.slice(0, 4);
  }, [favorites, instruments, list]);

  const cycleSort = () => {
    setSortKey((prev) => (prev === 'popularity' ? 'change' : prev === 'change' ? 'sell' : 'popularity'));
  };

  return (
    <View style={styles.screen}>
      <AppHeader brand onRightPress={() => navigation.navigate('Alarms')} />
      <LinearGradient colors={[colors.headerStart, colors.headerEnd]} style={styles.tickerWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ticker}>
          {tickerItems.map((item) => (
            <TickerCard key={item.id} item={item} />
          ))}
          <TouchableOpacity style={styles.addCard} onPress={() => setPickerOpen(true)}>
            <Ionicons name="add" size={22} color={colors.onBrand} />
            <Text style={styles.addText}>Ekle</Text>
          </TouchableOpacity>
        </ScrollView>
      </LinearGradient>

      <ListHeader onSort={cycleSort} />

      {loading && !instruments.length ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
          <Text style={styles.muted}>Güncel kurlar yükleniyor…</Text>
        </View>
      ) : error && !instruments.length ? (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity onPress={() => void refresh()} style={styles.retry}>
            <Text style={styles.retryText}>Tekrar dene</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <RateRow item={item} />}
          ListFooterComponent={DataDisclaimer}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={() => void refresh()} tintColor={colors.accent} />
          }
        />
      )}

      <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={() => setPickerOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setPickerOpen(false)}>
          <Pressable style={styles.sheet}>
            <Text style={styles.sheetTitle}>Favori kurlar</Text>
            <ScrollView style={styles.sheetList}>
              {instruments
                .filter((i) => i.type !== 'cross')
                .map((item) => {
                  const on = favorites.includes(item.id);
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.sheetRow}
                      onPress={() => toggleFavorite(item.id)}
                    >
                      <View>
                        <Text style={styles.sheetCode}>{item.code}</Text>
                        <Text style={styles.sheetName}>{item.name}</Text>
                      </View>
                      <Ionicons
                        name={on ? 'star' : 'star-outline'}
                        size={20}
                        color={on ? colors.gold : colors.muted}
                      />
                    </TouchableOpacity>
                  );
                })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  tickerWrap: { paddingTop: 12, paddingBottom: 18 },
  ticker: { paddingHorizontal: 16, alignItems: 'center' },
  addCard: {
    width: 72,
    height: 72,
    borderWidth: 1,
    borderColor: 'rgba(17,17,17,0.25)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { color: colors.onBrand, marginTop: 2, fontSize: 12, fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  muted: { color: colors.textSecondary },
  error: { color: colors.down, paddingHorizontal: 24, textAlign: 'center' },
  retry: { backgroundColor: colors.navy, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  retryText: { color: colors.onBrand, fontWeight: '700' },
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '70%',
    paddingBottom: 24,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '800',
    padding: 16,
    color: colors.text,
  },
  sheetList: { paddingHorizontal: 8 },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  sheetCode: { fontWeight: '800', color: colors.text },
  sheetName: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
});
