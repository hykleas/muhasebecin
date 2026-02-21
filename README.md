## Muhasebecin – Cloud Accounting (Next.js 14 + Firebase)

Kurumsal seviyede bulut muhasebe SaaS iskeleti. Next.js 14 App Router, Tailwind CSS, Firebase Auth ve Firestore kullanır.

### Çalıştırma

1. Bağımlılıkları yükleyin:

```bash
npm install
```

2. `.env.local` dosyasını oluşturun:

`.env.local.example` dosyasını kopyalayıp kendi Firebase projenize göre doldurun.

```bash
cp .env.local.example .env.local
```

3. Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

### Ana Özellikler

- Firebase Auth ile Login/Register/Logout
- Firestore koleksiyonları:
  - `Companies`
  - `Contacts`
  - `Products`
  - `Transactions`
- Dashboard:
  - Toplam Satış, Toplam Gider, Net Kar, Bekleyen Ödemeler
  - Aylık Gelir/Gider Line Chart (Recharts)
  - Son 5 işlem listesi
- Modüller:
  - Cari Yönetimi (+ cari ekstresi)
  - Stok Yönetimi (barkod alanı, kritik stok için Stock Alert)
  - Gider Takibi (Personel/Kira/Fatura kategorileriyle hızlı giriş)
  - Raporlar (tarih aralığına göre kar/zarar)
- Karanlık/Aydınlık tema (dark mode varsayılan)
- Global arama çubuğu (cari + stok)

