import { DuyuruForm } from './duyuru-form';
import { LoginForm } from './login-form';
import { hasSession } from './session';

export default async function Home() {
  if (!(await hasSession())) {
    return (
      <main>
        <h1>Giriş</h1>
        <p>Bildirim göndermek için şifre gir.</p>
        <LoginForm />
      </main>
    );
  }

  return (
    <main>
      <h1>Bildirim gönder</h1>
      <p>Uygulamayı açıp izin veren kullanıcılara gider.</p>
      <DuyuruForm />
    </main>
  );
}
