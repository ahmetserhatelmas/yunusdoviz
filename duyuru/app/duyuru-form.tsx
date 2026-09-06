'use client';

import { useActionState } from 'react';

import { logout, sendDuyuru, type FormState } from './actions';

const initial: FormState = null;

export function DuyuruForm() {
  const [state, action, pending] = useActionState(sendDuyuru, initial);

  return (
    <>
      <form action={action}>
        <label htmlFor="title">
          Başlık <span className="req">zorunlu</span>
        </label>
        <input id="title" name="title" maxLength={80} required placeholder="Örn. Yunus Döviz" />

        <label htmlFor="body">
          Metin <span className="req">zorunlu</span>
        </label>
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

      <form action={logout}>
        <button type="submit" className="ghost">
          Çıkış
        </button>
      </form>
    </>
  );
}
