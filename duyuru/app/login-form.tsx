'use client';

import { useActionState } from 'react';

import { login, type FormState } from './actions';

const initial: FormState = null;

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initial);

  return (
    <form action={action}>
      <label htmlFor="secret">Şifre</label>
      <input
        id="secret"
        name="secret"
        type="password"
        required
        autoComplete="current-password"
        autoFocus
      />

      <button type="submit" disabled={pending}>
        {pending ? 'Giriş…' : 'Giriş yap'}
      </button>

      {state ? (
        <p className="err" role="status">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
