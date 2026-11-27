import { notFound } from "next/navigation";
import { getChild } from "@/lib/child-data";
import { requireTimeLeft } from "@/lib/screen-time";
import { FRIEND_NAME } from "@/lib/simulai";
import { Chat } from "./chat";

// Ekran 4: SimulAI sesli sohbet
export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const child = await getChild(id);
  if (!child) notFound();
  const time = await requireTimeLeft(child.id);

  return (
    <main className="screen chat-screen">
      <Chat
        childId={child.id}
        friendName={FRIEND_NAME}
        remainingSec={time.remainingSec}
        dailyLimitMin={time.dailyLimitMin}
      />
    </main>
  );
}
