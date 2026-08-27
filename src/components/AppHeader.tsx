import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../theme';

type Props = {
  title?: string;
  brand?: boolean;
  showBack?: boolean;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
};

export function AppHeader({
  title,
  brand = false,
  showBack = false,
  rightIcon = 'notifications-outline',
  onRightPress,
}: Props) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <LinearGradient
      colors={[colors.headerStart, colors.headerEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.wrap, { paddingTop: insets.top + 8 }]}
    >
      <View style={styles.row}>
        <TouchableOpacity
          onPress={() => {
            if (showBack && navigation.canGoBack()) {
              navigation.goBack();
              return;
            }
            navigation.dispatch(DrawerActions.openDrawer());
          }}
          hitSlop={12}
          accessibilityLabel={showBack ? 'Geri' : 'Menü'}
        >
          <Ionicons name={showBack ? 'arrow-back' : 'menu'} size={26} color={colors.onBrand} />
        </TouchableOpacity>

        {brand ? (
          <View style={styles.brand}>
            <Image source={require('../../assets/icon.png')} style={styles.logo} />
            <Text style={styles.brandText}>YUNUS</Text>
          </View>
        ) : (
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        )}

        {onRightPress ? (
          <TouchableOpacity onPress={onRightPress} hitSlop={12}>
            <Ionicons name={rightIcon} size={22} color={colors.onBrand} />
          </TouchableOpacity>
        ) : (
          <View style={styles.side} />
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  side: {
    width: 26,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  brandText: {
    color: colors.onBrand,
    fontSize: 22,
    letterSpacing: 2,
    fontWeight: '600',
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: colors.onBrand,
    fontSize: 17,
    fontWeight: '700',
    marginHorizontal: 10,
  },
});
