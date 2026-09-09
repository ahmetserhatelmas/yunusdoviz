import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DISCLAIMER } from '../components/DataDisclaimer';
import { colors } from '../theme';
import type { TabParamList } from './types';

type TabKey = keyof TabParamList;

type MenuItem = {
  label: string;
  icon: { set: 'ion' | 'mci'; name: string };
} & ({ tab: TabKey } | { screen: 'Legal' | 'Branches' });

const ITEMS: MenuItem[] = [
  { label: 'Döviz', icon: { set: 'mci', name: 'currency-usd' }, tab: 'Doviz' },
  { label: 'Altın', icon: { set: 'mci', name: 'gold' }, tab: 'Altin' },
  { label: 'Döviz / Altın Çevirici', icon: { set: 'ion', name: 'swap-horizontal' }, tab: 'Converter' },
  { label: 'Geçmiş Kurlar', icon: { set: 'ion', name: 'calendar-outline' }, tab: 'History' },
  { label: 'Kar / Zarar Hesaplama', icon: { set: 'ion', name: 'calculator-outline' }, tab: 'ProfitLoss' },
  { label: 'Şubeler', icon: { set: 'ion', name: 'location-outline' }, screen: 'Branches' },
  { label: 'Yasal Uyarı', icon: { set: 'ion', name: 'document-text-outline' }, screen: 'Legal' },
];

type MenuContextValue = {
  openMenu: () => void;
  closeMenu: () => void;
};

const MenuContext = createContext<MenuContextValue | null>(null);

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) {
    return { openMenu: () => undefined, closeMenu: () => undefined };
  }
  return ctx;
}

type Props = {
  onSelectTab: (tab: TabKey) => void;
  onOpenScreen: (screen: 'Legal' | 'Branches') => void;
  children: React.ReactNode;
};

export function MenuProvider({ onSelectTab, onOpenScreen, children }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const panelWidth = Math.min(width * 0.78, 320);
  const [open, setOpen] = useState(false);
  const slide = useRef(new Animated.Value(-panelWidth)).current;
  const fade = useRef(new Animated.Value(0)).current;

  const animateTo = useCallback(
    (next: boolean, after?: () => void) => {
      Animated.parallel([
        Animated.timing(slide, {
          toValue: next ? 0 : -panelWidth,
          duration: next ? 240 : 200,
          useNativeDriver: true,
        }),
        Animated.timing(fade, {
          toValue: next ? 1 : 0,
          duration: next ? 240 : 200,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) after?.();
      });
    },
    [fade, panelWidth, slide],
  );

  const openMenu = useCallback(() => {
    slide.setValue(-panelWidth);
    fade.setValue(0);
    setOpen(true);
  }, [fade, panelWidth, slide]);

  const closeMenu = useCallback(() => {
    animateTo(false, () => setOpen(false));
  }, [animateTo]);

  useEffect(() => {
    if (open) animateTo(true);
  }, [animateTo, open]);

  const value = useMemo(() => ({ openMenu, closeMenu }), [closeMenu, openMenu]);

  const go = (item: MenuItem) => {
    closeMenu();
    if ('screen' in item) {
      onOpenScreen(item.screen);
      return;
    }
    onSelectTab(item.tab);
  };

  return (
    <MenuContext.Provider value={value}>
      {children}
      <Modal visible={open} transparent animationType="none" onRequestClose={closeMenu} statusBarTranslucent>
        <View style={styles.modal} pointerEvents="box-none">
          <Pressable style={StyleSheet.absoluteFill} onPress={closeMenu}>
            <Animated.View pointerEvents="none" style={[styles.dim, { opacity: fade }]} />
          </Pressable>
          <Animated.View
            style={[
              styles.panel,
              {
                width: panelWidth,
                paddingTop: insets.top + 8,
                paddingBottom: insets.bottom + 12,
                transform: [{ translateX: slide }],
              },
            ]}
          >
            <View style={styles.closeRow}>
              <TouchableOpacity onPress={closeMenu} hitSlop={12} accessibilityLabel="Menüyü kapat">
                <Ionicons name="close" size={28} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.body}>
              <View style={styles.brand}>
                <Image source={require('../../assets/icon.png')} style={styles.logo} />
                <Text style={styles.name}>Yunus Döviz</Text>
                <Text style={styles.tag}>Güncel kur · Çeviri · Portföy</Text>
              </View>
              {ITEMS.map((item) => (
                <TouchableOpacity key={item.label} style={styles.item} onPress={() => go(item)}>
                  <MenuIcon icon={item.icon} color={colors.textSecondary} />
                  <Text style={styles.label}>{item.label}</Text>
                </TouchableOpacity>
              ))}
              <View style={styles.footer}>
                <Text style={styles.footerText}>Yunus Döviz</Text>
                <Text style={styles.footerSub}>
                  Kurlar datshop.com.tr canlı yayınından saniyelik güncellenir.
                </Text>
                <Text style={styles.footerLegal}>{DISCLAIMER}</Text>
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </MenuContext.Provider>
  );
}

function MenuIcon({ icon, color }: { icon: MenuItem['icon']; color: string }) {
  if (icon.set === 'mci') {
    return (
      <MaterialCommunityIcons
        name={icon.name as keyof typeof MaterialCommunityIcons.glyphMap}
        size={22}
        color={color}
      />
    );
  }
  return <Ionicons name={icon.name as keyof typeof Ionicons.glyphMap} size={22} color={color} />;
}

const styles = StyleSheet.create({
  modal: { flex: 1 },
  dim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  panel: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.bg,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 4, height: 0 },
    elevation: 8,
  },
  closeRow: {
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  body: { paddingBottom: 24 },
  brand: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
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
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  label: { fontSize: 15, color: colors.text, fontWeight: '600' },
  footer: { marginTop: 24, paddingHorizontal: 20 },
  footerText: { color: colors.textSecondary, fontWeight: '700', fontSize: 12 },
  footerSub: { color: colors.muted, marginTop: 4, fontSize: 11 },
  footerLegal: { color: colors.muted, marginTop: 8, fontSize: 10, lineHeight: 15 },
});
