import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { AppHeader } from '../components/AppHeader';
import { colors } from '../theme';

const BRANCHES = [
  {
    name: 'Avsallar Şubesi',
    people: [
      { contact: 'Yunus Nergiz', phone: '0532 446 9873', tel: '05324469873' },
      { contact: 'Muhammed Said Nergiz', phone: '0552 201 9356', tel: '05522019356' },
      { contact: 'Emrullah Nergiz', phone: '0544 514 0907', tel: '05445140907' },
    ],
  },
  {
    name: 'Side Kumköy Şubesi',
    people: [
      { contact: 'Abdülbaki Nergiz', phone: '0552 320 6164', tel: '05523206164' },
      { contact: 'Harun Yahya Nergiz', phone: '0537 829 0356', tel: '05378290356' },
    ],
  },
];

async function call(tel: string) {
  const url = `tel:${tel}`;
  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) return;
    await Linking.openURL(url);
  } catch {
    // iOS Simulator / emülatörde arama uygulaması yok
  }
}

export function BranchesScreen() {
  return (
    <View style={styles.screen}>
      <AppHeader title="Şubeler" showBack />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.lead}>İletişim</Text>
        {BRANCHES.map((branch) => (
          <View key={branch.name} style={styles.card}>
            <View style={styles.branchHead}>
              <View style={styles.iconWrap}>
                <Ionicons name="location-outline" size={22} color={colors.onBrand} />
              </View>
              <Text style={styles.name}>{branch.name}</Text>
            </View>
            {branch.people.map((person) => (
              <View key={person.tel} style={styles.person}>
                <View style={styles.texts}>
                  <Text style={styles.contact}>{person.contact}</Text>
                  <TouchableOpacity onPress={() => void call(person.tel)} hitSlop={8}>
                    <Text style={styles.phone}>{person.phone}</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={styles.call}
                  onPress={() => void call(person.tel)}
                  accessibilityLabel={`${person.contact} ara`}
                >
                  <Ionicons name="call-outline" size={20} color={colors.onHeader} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 16, paddingBottom: 40 },
  lead: { color: colors.textSecondary, marginBottom: 12, fontWeight: '600' },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  branchHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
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
  name: { fontWeight: '800', color: colors.text, fontSize: 15, flex: 1 },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    gap: 12,
  },
  contact: { color: colors.text, fontSize: 14, fontWeight: '700' },
  phone: { color: colors.up, marginTop: 4, fontSize: 15, fontWeight: '700' },
  call: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.headerEnd,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
