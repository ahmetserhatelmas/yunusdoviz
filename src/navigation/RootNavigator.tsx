import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Text } from 'react-native';

import { AlarmsScreen } from '../screens/AlarmsScreen';
import { BranchesScreen } from '../screens/BranchesScreen';
import { ConverterScreen } from '../screens/ConverterScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { LegalNoticeScreen } from '../screens/LegalNoticeScreen';
import { ProfitLossScreen } from '../screens/ProfitLossScreen';
import { RatesScreen } from '../screens/RatesScreen';
import { colors } from '../theme';
import { MenuProvider } from './MenuDrawer';
import type { DrawerParamList, TabParamList } from './types';

const navigationRef = createNavigationContainerRef<DrawerParamList>();

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<DrawerParamList>();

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
    <MenuProvider
      onSelectTab={(tab) => {
        if (navigationRef.isReady()) {
          navigationRef.navigate('Main', { screen: tab });
        }
      }}
      onOpenScreen={(screen) => {
        if (navigationRef.isReady()) {
          navigationRef.navigate(screen);
        }
      }}
    >
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="Legal" component={LegalNoticeScreen} />
          <Stack.Screen name="Branches" component={BranchesScreen} />
          <Stack.Screen name="Alarms" component={AlarmsScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </MenuProvider>
  );
}
