import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { Text } from 'react-native';

import { AlarmsScreen } from '../screens/AlarmsScreen';
import { ConverterScreen } from '../screens/ConverterScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { LegalNoticeScreen } from '../screens/LegalNoticeScreen';
import { ProfitLossScreen } from '../screens/ProfitLossScreen';
import { RatesScreen } from '../screens/RatesScreen';
import { colors } from '../theme';
import { DrawerContent } from './DrawerContent';
import type { DrawerParamList, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();
const Drawer = createDrawerNavigator<DrawerParamList>();

function DovizScreen() {
  return <RatesScreen filter="currency-cross" />;
}

function AltinScreen() {
  return <RatesScreen filter="gold" />;
}

function TabLabel({ label, color }: { label: string; color: string }) {
  return (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.75}
      style={{ color, fontSize: 10, fontWeight: '700', textAlign: 'center' }}
    >
      {label}
    </Text>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.onBrand,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarAllowFontScaling: false,
        tabBarActiveBackgroundColor: '#FFF6B0',
        tabBarStyle: {
          height: 68,
          paddingBottom: 10,
          paddingTop: 6,
          paddingHorizontal: 8,
          borderTopColor: '#FFDE00',
        },
        tabBarItemStyle: { paddingHorizontal: 0 },
      }}
    >
      <Tab.Screen
        name="Doviz"
        component={DovizScreen}
        options={{
          title: 'Döviz',
          tabBarLabel: ({ color }) => <TabLabel label="Döviz" color={color} />,
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="earth" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Altin"
        component={AltinScreen}
        options={{
          title: 'Altın',
          tabBarLabel: ({ color }) => <TabLabel label="Altın" color={color} />,
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="gold" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Converter"
        component={ConverterScreen}
        options={{
          title: 'Çevirici',
          tabBarLabel: ({ color }) => <TabLabel label="Çevirici" color={color} />,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="sync-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          title: 'Geçmiş',
          tabBarLabel: ({ color }) => <TabLabel label="Geçmiş" color={color} />,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfitLoss"
        component={ProfitLossScreen}
        options={{
          title: 'Kar/Zarar',
          tabBarLabel: ({ color }) => <TabLabel label="Kar/Zarar" color={color} />,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calculator-outline" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Drawer.Navigator
        drawerContent={(props) => <DrawerContent {...props} />}
        screenOptions={{
          headerShown: false,
          drawerType: 'front',
          overlayColor: colors.overlay,
        }}
      >
        <Drawer.Screen name="Main" component={MainTabs} options={{ title: 'Ana Sayfa' }} />
        <Drawer.Screen name="Alarms" component={AlarmsScreen} options={{ title: 'Kur Alarmı' }} />
        <Drawer.Screen name="Legal" component={LegalNoticeScreen} options={{ title: 'Yasal Uyarı' }} />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}
