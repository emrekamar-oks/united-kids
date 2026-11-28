import { notFound } from "next/navigation";
import { getChild } from "@/lib/child-data";
import { parseChatLanguage, parseLanguage } from "@/lib/content";
import { requireTimeLeft } from "@/lib/screen-time";
import { FRIEND_NAME } from "@/lib/simulai";
import { Chat } from "./chat";

// Ekran 4: SimulAI sesli sohbet. Dil, ana ekrandaki seçimden gelir (?dil=en|fr);
// sohbet ekranında Türkçe de seçilebilir.
export default async function ChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ dil?: string }>;
}) {
  const { id } = await params;
  const { dil } = await searchParams;
  const child = await getChild(id);
  if (!child) notFound();
  const time = await requireTimeLeft(child.id, parseLanguage(dil));

  return (
    <main className="screen chat-screen">
      <Chat
        childId={child.id}
        friendName={FRIEND_NAME}
        remainingSec={time.remainingSec}
        dailyLimitMin={time.dailyLimitMin}
        initialLang={parseChatLanguage(dil)}
        homeLang={parseLanguage(dil)}
      />
    </main>
  );
}
