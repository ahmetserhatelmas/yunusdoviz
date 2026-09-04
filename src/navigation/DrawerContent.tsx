import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DISCLAIMER } from '../components/DataDisclaimer';
import { colors } from '../theme';
import type { DrawerParamList, TabParamList } from './types';

type TabKey = keyof TabParamList;

type MenuItem = {
  label: string;
  icon: { set: 'ion' | 'mci'; name: string };
} & ({ tab: TabKey } | { drawer: keyof DrawerParamList });

const ITEMS: MenuItem[] = [
  { label: 'Döviz', icon: { set: 'mci', name: 'currency-usd' }, tab: 'Doviz' },
  { label: 'Altın', icon: { set: 'mci', name: 'gold' }, tab: 'Altin' },
  { label: 'Döviz / Altın Çevirici', icon: { set: 'ion', name: 'swap-horizontal' }, tab: 'Converter' },
  { label: 'Geçmiş Kurlar', icon: { set: 'ion', name: 'calendar-outline' }, tab: 'History' },
  { label: 'Kar / Zarar Hesaplama', icon: { set: 'ion', name: 'calculator-outline' }, tab: 'ProfitLoss' },
  { label: 'Kur Alarmı', icon: { set: 'ion', name: 'notifications-outline' }, drawer: 'Alarms' },
  { label: 'Yasal Uyarı', icon: { set: 'ion', name: 'document-text-outline' }, drawer: 'Legal' },
];

function currentTab(state: DrawerContentComponentProps['state']): TabKey {
  const main = state.routes.find((route) => route.name === 'Main');
  const nested = main?.state;
  if (!nested || typeof nested.index !== 'number' || !nested.routeNames) return 'Doviz';
  return (nested.routeNames[nested.index] as TabKey) ?? 'Doviz';
}

function MenuIcon({
  icon,
  color,
}: {
  icon: MenuItem['icon'];
  color: string;
}) {
  if (icon.set === 'mci') {
    return <MaterialCommunityIcons name={icon.name as keyof typeof MaterialCommunityIcons.glyphMap} size={22} color={color} />;
  }
  return <Ionicons name={icon.name as keyof typeof Ionicons.glyphMap} size={22} color={color} />;
}

export function DrawerContent(props: DrawerContentComponentProps) {
  const insets = useSafeAreaInsets();
  const currentDrawer = props.state.routeNames[props.state.index];
  const tab = currentTab(props.state);

  const go = (item: MenuItem) => {
    if ('drawer' in item) {
      props.navigation.navigate(item.drawer);
      return;
    }
    props.navigation.navigate('Main', { screen: item.tab });
  };

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={[styles.wrap, { paddingTop: insets.top + 16 }]}
    >
      <View style={styles.brand}>
        <Image source={require('../../assets/icon.png')} style={styles.logo} />
        <Text style={styles.name}>Yunus Döviz</Text>
        <Text style={styles.tag}>Güncel kur · Çeviri · Portföy</Text>
      </View>
      {ITEMS.map((item, index) => {
        const active =
          'drawer' in item
            ? currentDrawer === item.drawer
            : currentDrawer === 'Main' && tab === item.tab;
        const color = active ? colors.navy : colors.textSecondary;
        return (
          <TouchableOpacity
            key={item.label}
            style={[
              styles.item,
              index < 3 && styles.itemLine,
              'drawer' in item && styles.itemTop,
              active && styles.itemOn,
            ]}
            onPress={() => go(item)}
          >
            <MenuIcon icon={item.icon} color={color} />
            <Text style={[styles.label, active && styles.labelOn]}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Yunus Döviz</Text>
        <Text style={styles.footerSub}>Kurlar datshop.com.tr canlı yayınından saniyelik güncellenir.</Text>
        <Text style={styles.footerLegal}>{DISCLAIMER}</Text>
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  brand: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    marginBottom: 8,
  },
  logo: { width: 64, height: 64, borderRadius: 16, marginBottom: 10 },
  name: { fontSize: 20, fontWeight: '800', color: colors.navy },
  tag: { marginTop: 4, color: colors.textSecondary, fontSize: 12 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  itemLine: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  itemTop: {
    marginTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  itemOn: { backgroundColor: colors.listHeader },
  label: { fontSize: 15, color: colors.text, fontWeight: '600' },
  labelOn: { color: colors.navy, fontWeight: '800' },
  footer: { marginTop: 24, paddingHorizontal: 20 },
  footerText: { color: colors.textSecondary, fontWeight: '700', fontSize: 12 },
  footerSub: { color: colors.muted, marginTop: 4, fontSize: 11 },
  footerLegal: { color: colors.muted, marginTop: 8, fontSize: 10, lineHeight: 15 },
});
