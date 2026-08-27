/** Büro alış iskontosu: TL kurlarında alışın 0,15 TL (15 kuruş) düşüğü. */
export const BUY_DISCOUNT_TRY = 0.15;

const SKIP_DISCOUNT = new Set(['EURUSD', 'ALTINGUMUS', 'USDKG', 'GUMUSONS']);

export function discountedBuy(buy: number, id?: string, type?: string): number {
  if (!Number.isFinite(buy) || buy <= 0) return buy;
  if (type === 'cross' || (id && SKIP_DISCOUNT.has(id))) return buy;
  return Math.max(0, buy - BUY_DISCOUNT_TRY);
}
