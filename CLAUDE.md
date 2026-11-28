# Anaokulu Dil Videosu Uygulaması (PoC)

3–4 yaş çocuklar için kısa İngilizce ve Fransızca videolar, puan/rozet, ekran süresi sınırı ve sesli bir yapay zekâ arkadaşı (SimulAI). Veli, çocuğun ne izlediğini ve ne konuştuğunu görür, günlük süreyi belirler.

**Hedef:** önce 1 çocukla çalışan demo (2 gün), sonra 30 çocukla evde pilot. Web uygulaması; telefonda ana ekrana eklenebilir (PWA). Mağaza uygulaması yok.

Bu dosya projenin tek kaynağı. Her oturumda önce bunu oku. Kapsam dışına çıkma; ihtiyaç görürsen önce sor.

## Kapsam

**İçeride**
- Veli girişi (e-posta), tek hesapta birden fazla çocuk profili
- Çocuk ekranları: profil seçimi, ana ekran, video izleme, SimulAI sesli sohbet
- Video oynatma (2–3 dk, İngilizce ve Fransızca), kategoriler (Hayvanlar, Renkler, Duygular, Sayılar)
- İzledikçe yıldız (puan) ve rozet
- Her ekranda kalan süre sayacı, günlük limit, süre dolunca nazik kapanış
- Veli paneli: izlenenler, süre, puan, SimulAI konuşma kaydı, günlük limit ayarı
- Tüm izleme ve sohbet kayıtları (log)

**Dışarıda (yapma)**
- Ödeme, abonelik, kilitli içerik
- Mağaza uygulaması, reklam, sponsor alanı
- Gelişim raporu, gözlem soruları
- Oyun, şarkı, masal, karaoke
- Özel yönetim paneli (videolar Mux'a elle yüklenir, `videos` tablosuna elle eklenir)

**Süre yetmezse ilk kesilecekler:** rozetler, favoriler, kategori filtresi, Fransızca. Çekirdek: giriş, video, puan, sayaç, veli paneli, SimulAI.

## Teknoloji

- Next.js (App Router) + TypeScript, Vercel'de yayın
- Supabase: Auth (veli e-posta girişi), Postgres, Row Level Security
- Mux: video barındırma, **imzalı (signed) playback**, Mux Player
- PWA: manifest ve basit service worker (ana ekrana ekleme)
- SimulAI: sunucu tarafı API route'u, Claude API. API anahtarı tarayıcıya hiçbir zaman gitmez.
- Konuşmayı metne çevirme ve metni seslendirme: demoda tarayıcının Web Speech API'si (SpeechRecognition, speechSynthesis). 3–4 yaş konuşmasında kalitesi yetersizse harici ses servisine geçilir; arayüzü buna göre soyutla (`lib/speech.ts`).
- Ortam değişkenleri `.env.local`'da, asla commit edilmez: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (yalnız sunucu), `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`.

## Veri modeli (özet)

- `children`: id, parent_id, display_name (takma ad), age, avatar_color
- `videos`: id, title, category, language (`en`|`fr`), mux_playback_id, duration_sec, sort_order
- `watch_log`: id, child_id, video_id, started_at, ended_at, completed, stars_earned
- `child_stats`: child_id, total_stars, badges (jsonb)
- `settings`: child_id, daily_limit_min (varsayılan 30)
- `screen_time`: child_id, date, seconds_used
- `chat_log`: id, child_id, role (`child`|`assistant`), text, created_at

RLS: veli yalnızca kendi çocuklarının satırlarını okur ve yazar. Çocuğun ayrı hesabı yok; veli giriş yapar, çocuk profilini seçer.

## Kurallar (sunucuda hesaplanır, ekran yalnız gösterir)

- Bir video "tamamlandı" sayılır: izleme süresinin en az %90'ı. Tamamlanınca +1 yıldız (aynı video aynı gün ikinci kez puan vermez).
- Rozet eşikleri: 5, 15, 30 yıldız (ilk sürüm, sonra ayarlanır).
- Günlük süre: video ve SimulAI sohbeti aynı sayaçtan düşer. Süre dolunca oynatma durur, nazik kapanış ekranı çıkar, veli girişi dışında hiçbir ekran açılmaz.
- Veli alanı (panel, limit ayarı, çıkış) çocuğun yanlışlıkla açamayacağı bir **ebeveyn kapısı** arkasındadır (basit bir yetişkin sorusu).

## Çocuk güvenliği ve veri

- Çocuk ekranında reklam, dış link ve üçüncü taraf takip (analytics, piksel) yok.
- Çocuğa ait kişisel veriyi en aza indir: gerçek ad yerine takma ad, doğum tarihi yerine yaş.
- Kayıtta veliden açık bilgilendirme ve onay alınır (metin sonra hukuki destekle netleşecek, şimdilik yer tutucu).
- Supabase bölgesi AB içinde seçilir. KVKK uyumu için hukuki teyit gerekir; kod bunu varsaymaz.

## SimulAI (sesli sohbet)

Çocuk mikrofon düğmesine dokunur ve konuşur; arkadaş kısa sesli cevap verir. Yazılı arayüz yok (3–4 yaş okuyamaz). Mülakat aracındaki yapı örnek alınabilir: sunucu route'u Claude API'yi çağırır, istemci yalnız ses ve durum gösterir.

**Güncelleme (28.11.2026, veli kararı):** Demoda sohbet **Türkçe** ve **5 yaş seviyesinde**, çok basit bir tanışma sohbeti: "Bugün nasılsın?", "Günün nasıl geçti?", en sevdiğin yemek / hayvan / renk / oyuncak gibi sorular. Çatışma yaratabilecek konulara (aile içi durumlar, kardeş/arkadaş kavgası, karşılaştırma, başarı/not, din, siyaset, para, sağlık) girilmez. Karakter: şirin bir bebek avatarı (ara ara hareket eder); ileride çocuk avatar seçer. Aşağıdaki İngilizce öğretim talimatı sonraki sürüm için saklanıyor.

**Güncelleme (28.11.2026 gece, veli kararı):** Sohbet dili ana ekrandaki dil seçimine bağlı: English → İngilizce, Français → Fransızca sohbet (aynı tanışma konuları ve güvenlik kuralları; çocuk Türkçe cevap verirse Pıtır kelimeyi hedef dilde geri söyler). Sohbet ekranında Türkçe / English / Français arasında geçiş yapılabilir.

Sistem talimatı (özet, ilk plan):
- 3–4 yaş çocukla konuşuyorsun. Çok kısa (en çok 2 kısa cümle), basit İngilizce kullan; gerekirse tek kelimelik Türkçe ipucu ekle.
- Konular: renkler, hayvanlar, duygular, sayılar, videolardaki kelimeler. Konu dışı sorularda nazikçe bu konulara yönlendir.
- Ad soyad, adres, okul, telefon gibi kişisel bilgi isteme; çocuk verirse tekrar etme.
- Korkutucu, şiddet içeren, yetişkin konularına girme; çocuk açarsa konuyu değiştir ve "bir büyüğüne söyle" de.
- Her çocuk mesajı ve her cevap `chat_log`'a yazılır; veli panelinde okunur.
- Sohbet süresi günlük sayaçtan düşer.

Demoda SimulAI açık. 30 çocuklu pilotta evde açılıp açılmayacağı demo sonucuna göre ayrıca karar verilir.

## Ekranlar ve tasarım

Telefon, dikey, 390×844 temel. Tüm metin Türkçe; video içeriği İngilizce/Fransızca. Çocuk ekranlarında az metin, büyük dokunma alanları (en az 56 px), köşeler yuvarlak (28 px).

Renkler: lacivert `#1B2B5A`, vurgu turuncu `#F59E0B`, zemin `#F4F7FF`, kenar `#DCE6FF`, açık mavi `#93B4FF`, gri metin `#4A5A8A`, mikrofon halkası `#FDE2A8`. Yazı tipi: Nunito (600 ve 800).

1. **Profil seçimi:** "Bugün kim oynuyor?", çocuk kartları (avatar, ad, yaş), "Yeni çocuk ekle", altta "Veli girişi".
2. **Ana ekran:** "Merhaba <ad>!", yıldız sayısı, kalan süre halkası ("12 dakika"), English/Français seçimi, 2×2 kategori kartları ("2 / 5 video"), altta turuncu "Arkadaşla konuş".
3. **Video izleme:** geri, kategori adı, kalan süre, video alanı (favori düğmesi, kelime etiketi), duraklat, ilerleme çubuğu, sıradaki, "Videoyu bitir, yıldız kazan" kartı, "Sıradaki" kartı.
4. **SimulAI:** karakter, konuşma balonu, büyük mikrofon düğmesi ("Konuşmak için dokun"), "Sohbeti bitir".
5. **Veli paneli:** "<ad>'ın bugünü", istatistikler (bu hafta video, bugün dk, yeni rozet), son izlenenler, SimulAI konuşmaları, günlük ekran süresi (− / +).

Tasarım taslak görüntüleri `docs/ekran-taslaklari/` klasöründe (varsa), onlara bak.

## Çalışma sırası

**Gün 1**
1. İskeleti kur ve Vercel'e canlıya al (boş sayfa bile olsa).
2. Supabase: tablolar, RLS, veli girişi, çocuk profilleri.
3. Ekran 1 ve 2 (önce sabit verilerle).
4. Bir videoyu Mux'a yükle, imzalı linkle oynat. **Günün kilometre taşı.**
5. İzleme logu ve yıldız.

**Gün 2**
6. Süre sayacı, günlük limit, kapanış.
7. Veli paneli.
8. SimulAI sesli sohbet (öğleden önce ilk denemeyi yap).
9. PWA: ana ekrana ekleme, iPhone ve Android'de deneme.
10. Uçtan uca deneme ve hata düzeltme.

## Çalışma kuralları

- Her adım sonunda uygulama çalışır halde olmalı; küçük, anlamlı commit'ler at.
- Bir şey bu dosyada yoksa uydurma; sor.
- Sırları (anahtarlar) koda veya commit'e yazma.
- Test ederken gerçek çocuk verisi kullanma.
- Bitirdiğin adımı ve kalanı kısa özetle bildir.
