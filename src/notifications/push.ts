import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { LIVE_URL } from '../api/live';

async function report(payload: Record<string, unknown>): Promise<void> {
  try {
    await fetch(`${LIVE_URL}/push-token`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // sunucu yok
  }
}

export async function registerOwnerPush(): Promise<void> {
  if (Platform.OS === 'web') return;

  await report({ stage: 'start' });

  try {
    const current = await Notifications.getPermissionsAsync();
    const status = current.granted
      ? current
      : await Notifications.requestPermissionsAsync({
          ios: { allowAlert: true, allowBadge: true, allowSound: true },
        });
    const allowed =
      status.granted ||
      status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
    if (!allowed) {
      await report({ error: 'permission', ios: status.ios?.status ?? null });
      return;
    }

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) {
      await report({ error: 'no-project' });
      return;
    }

    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    await report({ token });
  } catch (error) {
    await report({ error: String(error) });
  }
}
