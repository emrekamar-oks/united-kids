// Uygulamanın sabit içerik tanımları (kategori ve dil). Veritabanındaki
// videos.category ve videos.language değerleriyle birebir eşleşir.

export const CATEGORIES = [
  { key: "animals", label: "Hayvanlar", emoji: "🐶", bg: "#DCE6FF" },
  { key: "colors", label: "Renkler", emoji: "🎨", bg: "#FDE2A8" },
  { key: "emotions", label: "Duygular", emoji: "😊", bg: "#FDE2A8" },
  { key: "numbers", label: "Sayılar", emoji: "🔢", bg: "#DCE6FF" },
] as const;

export type CategoryKey = (typeof CATEGORIES)[number]["key"];

export const LANGUAGES = [
  { key: "en", label: "English" },
  { key: "fr", label: "Français" },
] as const;

export type LanguageKey = (typeof LANGUAGES)[number]["key"];

// Pıtır'la sohbet dili: ana ekrandaki dil seçimini izler (English / Français);
// sohbet ekranında ayrıca Türkçe seçilebilir.
export const CHAT_LANGUAGES = [
  { key: "tr", label: "Türkçe", speech: "tr-TR" },
  { key: "en", label: "English", speech: "en-US" },
  { key: "fr", label: "Français", speech: "fr-FR" },
] as const;

export type ChatLanguageKey = (typeof CHAT_LANGUAGES)[number]["key"];

export function parseChatLanguage(v: string | undefined): ChatLanguageKey {
  return v === "tr" || v === "fr" ? v : "en";
}

export function parseLanguage(v: string | undefined): LanguageKey {
  return v === "fr" ? "fr" : "en";
}

export function findCategory(key: string) {
  return CATEGORIES.find((c) => c.key === key);
}

// Son birkaç saniye "süre doldu" sayılır: istemci ile sunucu arasındaki küçük
// farklar kapanış ekranı ↔ ana ekran arasında gidip gelmeye yol açmasın.
export const TIME_UP_SEC = 10;

// Günlük sayaç Türkiye saatine göre sıfırlanır.
export function todayInIstanbul(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
}
