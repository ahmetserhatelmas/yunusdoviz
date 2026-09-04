'use client';

import { useActionState } from 'react';

import { sendDuyuru, type SendState } from './actions';

const initial: SendState = null;

export function DuyuruForm() {
  const [state, action, pending] = useActionState(sendDuyuru, initial);

  return (
    <form action={action}>
      <label htmlFor="secret">Şifre</label>
      <input
        id="secret"
        name="secret"
        type="password"
        required
        autoComplete="current-password"
      />

      <label htmlFor="title">Başlık</label>
      <input id="title" name="title" maxLength={80} required placeholder="Yunus Döviz" />

      <label htmlFor="body">Metin</label>
      <textarea id="body" name="body" rows={4} maxLength={240} required />

      <button type="submit" disabled={pending}>
        {pending ? 'Gönderiliyor…' : 'Gönder'}
      </button>

      {state ? (
        <p className={state.ok ? 'ok' : 'err'} role="status">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
