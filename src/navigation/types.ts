import type { NavigatorScreenParams } from '@react-navigation/native';

export type DrawerParamList = {
  Main: NavigatorScreenParams<TabParamList> | undefined;
  Legal: undefined;
  Branches: undefined;
  Alarms: undefined;
};

export type TabParamList = {
  Doviz: undefined;
  Altin: undefined;
  Converter: undefined;
  History: undefined;
  ProfitLoss: undefined;
};
