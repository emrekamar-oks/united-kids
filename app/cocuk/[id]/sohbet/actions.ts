"use server";

import { getChild } from "@/lib/child-data";
import { parseChatLanguage, todayInIstanbul } from "@/lib/content";
import { getTimeStatus, isTimeUp } from "@/lib/screen-time";
import { friendReply, greeting, type ChatTurn } from "@/lib/simulai";
import { createAdminClient } from "@/lib/supabase/admin";

const MAX_CHILD_TEXT = 300;
const HISTORY_TURNS = 16;

export type ChatResponse = { reply: string } | { expired: true } | { error: true };

// Sohbeti açar: Pıtır'ın selamını kaydeder ve döner.
export async function startChat(childId: string, rawLang: string): Promise<ChatResponse> {
  const lang = parseChatLanguage(rawLang);
  const child = await getChild(childId); // sahiplik: veli oturumu + RLS
  if (!child) return { error: true };
  if (isTimeUp((await getTimeStatus(child.id)).remainingSec)) return { expired: true };

  const text = greeting(child.display_name, lang);
  await createAdminClient().from("chat_log").insert({ child_id: child.id, role: "assistant", text });
  return { reply: text };
}

// Çocuğun söylediğini kaydeder, Pıtır'ın cevabını üretip kaydeder.
export async function sendChildMessage(childId: string, rawText: string, rawLang: string): Promise<ChatResponse> {
  const lang = parseChatLanguage(rawLang);
  const text = String(rawText ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_CHILD_TEXT);
  if (!text) return { error: true };

  const child = await getChild(childId);
  if (!child) return { error: true };
  if (isTimeUp((await getTimeStatus(child.id)).remainingSec)) return { expired: true };

  const admin = createAdminClient();
  await admin.from("chat_log").insert({ child_id: child.id, role: "child", text });

  // Bağlam: bugünkü konuşmanın son kısmı, veritabanından (istemciden değil).
  const { data } = await admin
    .from("chat_log")
    .select("role, text")
    .eq("child_id", child.id)
    .gte("created_at", `${todayInIstanbul()}T00:00:00+03:00`)
    .order("created_at", { ascending: false })
    .limit(HISTORY_TURNS);
  const history = ((data ?? []) as ChatTurn[]).reverse();

  const reply = await friendReply(child.display_name, child.age, history, lang);
  await admin.from("chat_log").insert({ child_id: child.id, role: "assistant", text: reply });
  return { reply };
}
