# Yapılacaklar (canlıya / pilota geçmeden önce)

Plan ve kapsam için tek kaynak [CLAUDE.md](../CLAUDE.md). Bu liste yol boyunca çıkan açık işleri tutar.

## Demo tamam

CLAUDE.md'deki 10 adımın hepsi bitti; uçtan uca deneme telefonda (Next 16 ile) başarılı: giriş →
profil → video (%90 → yıldız) → Pıtır (Türkçe, English, Français) → veli paneli → limiti
düşürüp kapanış ekranı → limiti artırıp geri dönüş.

## Pilottan önce mutlaka (30 çocuk)

- [ ] **Kayıt onay metni.** Giriş ekranındaki bilgilendirme/açık rıza metni taslak (`taslak-1`).
  Hukuki destekle netleşmeli; KVKK teyidi gerekli.
- [ ] **E-posta göndericisi.** Şimdilik veli kişisel Gmail'i (günde ~500 e-posta). 29.11.2026:
  kod e-postası alıcıda **spam klasörüne düştü**; velilerin kodu bulamaması pilotta en olası
  giriş sorunu olur. Pilottan önce kendi alan adıyla (SPF/DKIM ayarlı) kurumsal bir gönderici
  (ör. Resend) bağlanmalı; o zamana kadar giriş ekranında "spam klasörüne bakın" uyarısı var.

## Gözden geçirilecek

- [ ] **SimulAI kişisel bilgi tekrarı.** Talimat gerçek adı, okul ve şehir adını tekrar etmemesini
  söylüyor ve testlerde çoğunlukla uyuyor; ama Haiku 5.5 bazen semt adını ("Kadıköy") geri
  söyledi. Pilottan önce: daha güçlü model (Sonnet 5.5) denenebilir ya da sunucuda cevap
  gönderilmeden önce çocuğun mesajındaki özel adları süzen bir kontrol eklenebilir.
- [ ] **SimulAI ses kalitesi.** Tarayıcının konuşma tanıması 3–5 yaş konuşmasında zayıf
  kalabilir; telefonda gerçek çocukla (velinin yanında) denenmeli. Yetmezse `lib/speech.ts`
  içi harici bir STT/TTS servisine çevrilir.
- [ ] **Avatar seçimi.** Şimdilik tek karakter (Pıtır, kurdeleli bebek). Çocuğun avatar seçmesi
  sonraki sürümde.
- [ ] **GitHub deposu herkese açık.** Kodda sır yok ama CLAUDE.md'deki ürün planı görünüyor.
  İstenirse depo gizliye alınabilir (Vercel bağlantısı etkilenmez).
- [ ] **Gerçek içerik.** Demo videosu 25 sn; CLAUDE.md 2–3 dk diyor. Dört kategori × iki dil için
  video yüklenmeli (`scripts/mux-upload.mjs`). Fransızca videolar yokken Français seçiliyse
  kategoriler "Yakında" gösterir (sohbet Fransızca çalışır).
- [ ] **İzleme ekranı kontrolleri.** Tasarımdaki özel duraklat, ilerleme çubuğu, favori düğmesi ve
  kelime etiketi yok; şimdilik Mux Player'ın kendi kontrolleri (hız menüsü gizli).

## Tamamlananlar (28.11.2026 gece)

- [x] Sohbet dili ana ekrandaki seçime bağlandı; sohbet ekranında Türkçe / English / Français.
- [x] Kodla giriş (SMTP + şablonlar + giriş ekranı).
- [x] Uçtan uca kod incelemesi ve düzeltmeler: sohbetin ekran dışında konuşmaya devam etmesi,
  süre bitişinde kaybolan saniyeler ve kapanış ↔ ana ekran gidip gelmesi, eşzamanlı bildirimle
  ikinci yıldız (SQL 0004, çalıştırıldı ve test edildi), gece yarısı gün sınırı, dil
  parametresinin kaybolması, iPhone ses kilidi, veli kapısı süresi mesajı.
- [x] Next 16.4.6'ya geçildi ve canlıya alındı (29.11.2026): PostCSS açığı kapandı, `npm audit`
  0 açık; `middleware.ts` → `proxy.ts`.
- [x] Kodla giriş telefonda çalışıyor (kod e-postası spam'e düşmüştü), uygulama ana ekrana eklendi.
- [x] Yıldız ölçümü düzeltildi: izlenen süre tarayıcının oynatılan aralıklarından (telefonda
  kısa videoda %90 eşiği kaçıyordu).
- [x] Uçtan uca deneme (Adım 10) telefonda başarılı.
