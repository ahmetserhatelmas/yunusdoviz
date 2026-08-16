# Yunus Döviz

Güncel döviz / altın kurları, çevirici, kar-zarar hesabı ve portföy takibi için React Native (Expo) uygulaması.

## Çalıştırma

```bash
npm start
```

Ardından Expo Go ile QR kodu okutun (iOS veya Android).

- `npm run ios` — iOS simülatör
- `npm run android` — Android emülatör

## Ekranlar

- **Döviz / Altın** — canlı alış-satış, favori ticker, sıralama
- **Çevirici** — döviz ve altın çevirisi
- **Portföy** — varlık ekleme, güncel değer ve kâr/zarar
- **Çarşı** — kar/zarar, kazananlar-kaybedenler, kur alarmı
- **Menü** — aynı araçlara yan menüden erişim

Kurlar [Truncgil](https://finans.truncgil.com) üzerinden alınır, çapraz kurlar ve geçmiş döviz değişimi için Frankfurter kullanılır. Liste 30 saniyede bir yenilenir.
