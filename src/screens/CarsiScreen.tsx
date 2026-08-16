import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { AppHeader } from '../components/AppHeader';
import { colors } from '../theme';

const TOOLS = [
  {
    key: 'History',
    title: 'Geçmiş Kurlar',
    subtitle: 'Seçilen güne ait alış / satış',
    icon: 'calendar-outline' as const,
  },
  {
    key: 'ProfitLoss',
    title: 'Kar / Zarar',
    subtitle: 'Geçmiş kurla alsaydım / satsaydım',
    icon: 'calculator-outline' as const,
  },
];

export function CarsiScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.screen}>
      <AppHeader title="Çarşı" />
      <View style={styles.body}>
        <Text style={styles.lead}>Hesaplama ve piyasa araçları</Text>
        {TOOLS.map((tool) => (
          <TouchableOpacity
            key={tool.key}
            style={styles.card}
            onPress={() => navigation.dispatch(DrawerActions.jumpTo(tool.key))}
          >
            <View style={styles.iconWrap}>
              <Ionicons name={tool.icon} size={22} color={colors.navy} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.title}>{tool.title}</Text>
              <Text style={styles.sub}>{tool.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 16 },
  lead: { color: colors.textSecondary, marginBottom: 12, fontWeight: '600' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.listHeader,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
  title: { fontWeight: '800', color: colors.text, fontSize: 15 },
  sub: { color: colors.textSecondary, marginTop: 3, fontSize: 12 },
});
