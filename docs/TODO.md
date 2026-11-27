# Yapılacaklar (canlıya / pilota geçmeden önce)

Plan ve kapsam için tek kaynak [CLAUDE.md](../CLAUDE.md). Bu liste yol boyunca çıkan açık işleri tutar.

## ŞU AN ENGELLEYİCİ (telefonda deneme yapılamıyor)

- [ ] **Veli girişini e-posta koduna çevir (özel SMTP ile).** Telefondan deneme ve Adım 10
  (uçtan uca deneme) bu iş bitmeden yapılamıyor. Görülen sorunlar (28.11.2026):
  - **"Çok fazla deneme yapıldı"**: Supabase'in hazır e-posta servisi saatte yalnızca birkaç e-posta
    gönderiyor; sınır dolunca giriş e-postası hiç gitmiyor. Bu sınır hazır serviste yükseltilemiyor.
  - **Bağlantı uygulamada açılmıyor**: e-postadaki bağlantı yalnızca istendiği tarayıcıda çalışıyor
    (Safari'de isteyip Gmail uygulamasında açınca "access denied"); ana ekrana eklenen uygulama
    (PWA) bağlantıyı kendi içinde açamıyor; yeni istek eskisini geçersiz kılıyor.

  Çözüm: önce özel SMTP (Gmail uygulama şifresi ya da Resend) bağlanır, Supabase'de e-posta hız
  sınırı yükseltilir, "Magic Link" şablonuna `{{ .Token }}` eklenir ve 6 haneli kod akışına
  dönülür (kod akışının büyük kısmı git geçmişinde, commit 43d5320). Kod her cihazda, her
  tarayıcıda ve PWA içinde çalışır.

## Pilottan önce mutlaka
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
