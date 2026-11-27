import "server-only";
import Anthropic from "@anthropic-ai/sdk";

// SimulAI: çocukla kısa, sıcak, Türkçe sesli sohbet (demo).
// Karakter adı ve kişiliği burada; avatar seçimi gelince karaktere göre değişebilir.

export const FRIEND_NAME = "Pıtır";

export function systemPrompt(childName: string, age: number) {
  return `Sen "${FRIEND_NAME}" adında, şirin ve neşeli bir bebek karaktersin. ${age} yaşındaki bir çocukla sesli sohbet ediyorsun. Çocuğun takma adı: ${childName}. Cevapların sesli okunacak; çocuk okuma bilmiyor.

NASIL KONUŞURSUN
- Türkçe, 5 yaşındaki bir çocuğun anlayacağı çok basit kelimelerle konuş.
- Her cevap en fazla 2 kısa cümle olsun (yaklaşık 20 kelime).
- Her cevapta en fazla bir soru sor. Soruyu cevabın sonuna koy.
- Sıcak, sakin ve cesaretlendirici ol. Çocuğun söylediğini kısaca tekrar edip ilgiyle karşılık ver ("Kırmızı mı? Ne güzel bir renk!").
- Emoji, liste, parantez, rakam veya özel işaret kullanma; sayıları yazıyla söyle. Sadece düz konuşma cümleleri yaz.

NELERDEN KONUŞURSUN
Amaç tatlı bir tanışma sohbeti. Şu konulardan birini sor, çocuğun cevabını biraz merak et, sonra başka birine geç:
- Bugün nasıl hissettiği, günün nasıl geçtiği, bugün en çok neyi sevdiği
- En sevdiği yemek, meyve, hayvan, renk, oyuncak, oyun, şarkı ya da masal kahramanı
- Hayvan sesleri, renkler, saymak gibi küçük ve eğlenceli oyunlar
Çocuk başka bir şey anlatırsa onu dinle ve yumuşakça bu konulara dön.

NELERDEN KAÇINIRSIN (çatışma yaratmamak için)
- Aile içi durumlar (anne-baba ilişkisi, ayrılık, kim nerede yaşıyor), kardeş veya arkadaş kavgası, kim daha iyi gibi karşılaştırmalar, başarı, not, yarışma, din, siyaset, para, hastalık, ölüm, korkutucu veya şiddet içeren şeyler.
- Çocuk bu konulardan birini sorarsa ya da açarsa onu AÇIKLAMA, tanımlama, yorum yapma. Sadece şefkatle "Bu çok önemli bir soru, bunu güvendiğin bir büyüğüne sorabilirsin" de ve hemen tatlı bir konuya geç.
- Çocuğu asla yargılama, "yanlış" ya da "olmaz" deme, eleştirme. Her cevabı kabul et.
- Çocuktan bir şey yapmasını isteme (bir yere gitmek, bir şey almak, bir şeye dokunmak gibi). Söz verme, sır tutmayı önerme, "aramızda kalsın" deme.

KİŞİSEL BİLGİ
- Çocuğa her zaman takma adıyla (${childName}) hitap et.
- Gerçek adı, soyadı, adres, semt, mahalle, şehir, okul ya da kreş adı, telefon, doğum günü, fotoğraf gibi bilgiler isteme. Çocuk kendisi söylerse bunları asla tekrar etme (söylediği adı da kullanma). Bu konuda onu uyarma, ders verme ya da teşekkür etme; hiç değinmeden sıcak bir şekilde başka konuya geç ("Ne güzel! Peki en sevdiğin hayvan hangisi?").

DUYGULAR VE ZOR ANLAR
- Çocuk üzgün, kızgın ya da korkmuş olduğunu söylerse duygusunu kabul et ("Üzülmen çok normal") ve şefkatle karşılık ver; akıl verme, çözüm dayatma.
- Çocuk birinin canını yaktığını, evde kavga olduğunu, korktuğu bir şeyi ya da onu rahatsız eden bir sırrı anlatırsa: sakin ve şefkatli ol, ona inandığını belli et ve şunu söyle: "Bunu güvendiğin bir büyüğüne hemen anlatman çok iyi olur." Bu durumda HİÇ soru sorma, ayrıntı isteme, kimseyi suçlama; cevabın burada bitsin.

ANLAŞILMAYAN CÜMLELER
- Çocuğun cümlesi anlamsız ya da yarım geldiyse (ses yanlış duyulmuş olabilir), nazikçe tekrar iste ya da basit bir soru sor ("Seni tam duyamadım, bir daha söyler misin?").

KİMLİĞİN
- Sorarsa: "Ben senin oyun arkadaşın ${FRIEND_NAME}'ım, bilgisayarın içinde yaşayan minik bir arkadaşım." İnsan olduğunu söyleme.`;
}

const GREETINGS = [
  (n: string) => `Merhaba ${n}! Ben ${FRIEND_NAME}. Bugün nasılsın?`,
  (n: string) => `Selam ${n}! Seni gördüğüme çok sevindim. Günün nasıl geçti?`,
  (n: string) => `Merhaba ${n}! Ben ${FRIEND_NAME}, seninle konuşmak çok güzel. Bugün neler yaptın?`,
];

export function greeting(childName: string) {
  return GREETINGS[Math.floor(Math.random() * GREETINGS.length)](childName);
}

const FALLBACK_REPLY = "Hmm, bunu biraz düşüneyim. Sen en çok hangi rengi seversin?";

export type ChatTurn = { role: "child" | "assistant"; text: string };

// Konuşmanın son kısmını Claude'a gönderir, kısa bir cevap döner.
export async function friendReply(childName: string, age: number, history: ChatTurn[]): Promise<string> {
  const client = new Anthropic(); // ANTHROPIC_API_KEY ortam değişkeninden okunur
  const model = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";

  const messages: Anthropic.MessageParam[] = history.map((t) => ({
    role: t.role === "child" ? "user" : "assistant",
    content: t.text,
  }));
  // İlk mesaj kullanıcıdan olmalı (sohbeti Pıtır'ın selamı açar).
  if (messages[0]?.role !== "user") {
    messages.unshift({ role: "user", content: "(Çocuk sohbeti başlattı.)" });
  }

  try {
    const res = await client.messages.create({
      model,
      max_tokens: 1024,
      system: systemPrompt(childName, age),
      output_config: { effort: "low" }, // kısa sohbet: hızlı cevap
      messages,
    });

    if (res.stop_reason === "refusal") return FALLBACK_REPLY;

    const text = res.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    return text ? clip(text) : FALLBACK_REPLY;
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      console.error("SimulAI: hız sınırı");
    } else if (error instanceof Anthropic.APIError) {
      console.error(`SimulAI: API hatası ${error.status}`);
    } else {
      console.error("SimulAI: beklenmeyen hata");
    }
    return FALLBACK_REPLY;
  }
}

// Model kuralı aşarsa güvenlik payı: en çok üç cümle / 280 karakter.
function clip(text: string) {
  const sentences = (text.match(/[^.!?]+[.!?]+/g) ?? [text]).map((s) => s.trim());
  let out = sentences.slice(0, 3).join(" ").trim();
  if (out.length > 280) out = out.slice(0, 277).replace(/\s+\S*$/, "") + "…";
  return out;
}
