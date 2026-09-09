import { fetchDiscount, logout } from './actions';
import { DiscountForm } from './discount-form';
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

  const discount = await fetchDiscount();

  return (
    <main>
      <h1>Bildirim gönder</h1>
      <p>Uygulamayı açıp izin veren kullanıcılara gider.</p>
      <DuyuruForm />

      <h2>Alış iskontosu</h2>
      <p>Mağaza güncellemesi yok. Kaydedince telefondaki alış anında değişir.</p>
      <DiscountForm current={discount} />

      <form action={logout}>
        <button type="submit" className="ghost">
          Çıkış
        </button>
      </form>
    </main>
  );
}
