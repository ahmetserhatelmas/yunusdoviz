/** Expo Go önizleme: native bildirim yok. EAS build öncesi gerçek implementasyon geri konur. */

export async function setupAlarmHandler(): Promise<void> {}

export async function ensureAlarmPermission(): Promise<boolean> {
  return false;
}

export async function notifyAlarmHit(_params: {
  id: string;
  code: string;
  direction: 'above' | 'below';
  target: number;
  sell: number;
}): Promise<void> {}
