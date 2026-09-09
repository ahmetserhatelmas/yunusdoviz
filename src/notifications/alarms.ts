import * as Notifications from 'expo-notifications';

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch {
  // Expo Go / eksik native modül
}

export async function ensureAlarmPermission(): Promise<boolean> {
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const next = await Notifications.requestPermissionsAsync();
    return next.granted;
  } catch {
    return false;
  }
}

export async function notifyAlarmHit(params: {
  id: string;
  code: string;
  direction: 'above' | 'below';
  target: number;
  sell: number;
}): Promise<void> {
  const dir = params.direction === 'above' ? 'üstüne çıktı' : 'altına indi';
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${params.code} alarmı`,
        body: `Satış ${dir}: hedef ${params.target}, şu an ${params.sell}`,
        sound: 'default',
        data: { alarmId: params.id, instrumentId: params.code },
      },
      trigger: null,
    });
  } catch {
    // Expo Go uzak push yok; yerel bildirim de native yoksa sessiz geç
  }
}
