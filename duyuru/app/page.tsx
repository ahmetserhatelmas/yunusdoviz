import { DuyuruForm } from './duyuru-form';

export default function Home() {
  return (
    <main>
      <h1>Bildirim gönder</h1>
      <p>Uygulamayı açıp izin veren kullanıcılara gider.</p>
      <DuyuruForm />
    </main>
  );
}
