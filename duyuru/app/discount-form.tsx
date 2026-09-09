'use client';

import { useActionState } from 'react';

import { saveDiscount, type FormState } from './actions';

const initial: FormState = null;

function formatBuyDiscount(n: number) {
  return `−${n.toFixed(2)} TL`;
}

export function DiscountForm({ current }: { current: number | null }) {
  const [state, action, pending] = useActionState(saveDiscount, initial);
  const live = state?.ok && typeof state.discount === 'number' ? state.discount : current;

  return (
    <>
      <div className="current-box" aria-live="polite">
        {live != null ? (
          <>
            <span className="current-label">Güncel alış iskontosu</span>
            <strong className="current-value">{formatBuyDiscount(live)}</strong>
          </>
        ) : (
          <span className="current-label">
            Güncel değer henüz okunamadı. Droplet scriptini çalıştırınca burada −0.15 TL olarak görünür.
          </span>
        )}
      </div>
      <form action={action}>
        <label htmlFor="discount">
          Alış iskontosu (TL) <span className="req">ör. 0.15 veya 0.30</span>
        </label>
        <input
          id="discount"
          name="discount"
          type="text"
          inputMode="decimal"
          required
          defaultValue={current ?? '0.15'}
          placeholder="0.15"
        />
        <button type="submit" disabled={pending}>
          {pending ? 'Kaydediliyor…' : 'İskontoyu kaydet'}
        </button>
        {state ? (
          <p className={state.ok ? 'ok' : 'err'} role="status">
            {state.message}
          </p>
        ) : null}
      </form>
    </>
  );
}
