# Yapılacaklar (canlıya / pilota geçmeden önce)

Plan ve kapsam için tek kaynak [CLAUDE.md](../CLAUDE.md). Bu liste yol boyunca çıkan açık işleri tutar.

## Pilottan önce mutlaka

- [ ] **Veli girişini e-posta koduna çevir (özel SMTP ile).**
  Şu an giriş e-postadaki bağlantıyla yapılıyor. Bağlantı yalnızca istendiği tarayıcıda çalışıyor
  (telefonda Safari'de isteyip Gmail uygulamasında açınca "access denied"), yeni istek eskisini
  geçersiz kılıyor ve ana ekrana eklenen uygulamada (PWA) çalışmıyor. Supabase'in hazır e-posta
  servisinde şablon düzenlenemediği ve saatte yalnızca birkaç e-posta gönderildiği için önce özel
  SMTP (Gmail uygulama şifresi ya da Resend) bağlanmalı, sonra "Magic Link" şablonuna
  `{{ .Token }}` eklenip 6 haneli kod akışına dönülmeli. Kod akışının büyük kısmı git geçmişinde
  (commit 43d5320).
- [ ] **Next.js güvenlik güncellemesi (PostCSS açığı).**
  `npm audit`: Next 15.5'in içindeki PostCSS'te yüksek önemde açık (GHSA-qx2v-qp2m-jg93 ve
  ilgili). Yalnızca derleme sırasında kendi CSS'imizi işlediği için demo riski düşük; düzeltmesi
  Next 16'ya geçiş (büyük sürüm, kırıcı değişiklik olabilir). Geçişten sonra tüm ekranlar
  yeniden denenmeli.
- [ ] **Kayıt onay metni.** Giriş ekranındaki bilgilendirme/açık rıza metni taslak (`taslak-1`).
  Hukuki destekle netleşmeli; KVKK teyidi gerekli.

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
  video yüklenmeli (`scripts/mux-upload.mjs`).
- [ ] **İzleme ekranı kontrolleri.** Tasarımdaki özel duraklat, ilerleme çubuğu, favori düğmesi ve
  kelime etiketi yok; şimdilik Mux Player'ın kendi kontrolleri kullanılıyor.
