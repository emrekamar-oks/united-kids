"use client";

import MuxPlayer from "@mux/mux-player-react";
import type { PlaybackTokens } from "@/lib/mux";

// Çocuk ekranında üçüncü taraf takip olmaz: Mux Data izleme ve çerezleri kapalı.
export function VideoPlayer({
  playbackId,
  tokens,
  title,
}: {
  playbackId: string;
  tokens: PlaybackTokens;
  title: string;
}) {
  return (
    <MuxPlayer
      className="player"
      playbackId={playbackId}
      tokens={tokens}
      title={title}
      streamType="on-demand"
      disableTracking
      disableCookies
      playsInline
      accentColor="#F59E0B"
      primaryColor="#FFFFFF"
      nohotkeys
    />
  );
}
