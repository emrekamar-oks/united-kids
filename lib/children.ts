// Çocuk profili için seçenekler (sunucu ve istemci ortak kullanır).
export const AVATAR_COLORS = ["#93B4FF", "#F59E0B", "#1B2B5A", "#FDE2A8"] as const;
export const MIN_AGE = 2;
export const MAX_AGE = 7;
export const AGE_OPTIONS = [3, 4, 5] as const;

export type Child = {
  id: string;
  display_name: string;
  age: number;
  avatar_color: string;
};
