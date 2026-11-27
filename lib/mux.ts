import "server-only";
import Mux from "@mux/ts";

// Anahtarlar yalnızca sunucuda okunur; tarayıcıya yalnız kısa ömürlü
// imzalı token'lar gider.
function client() {
  const keyId = process.env.MUX_SIGNING_KEY_ID;
  const keySecret = process.env.MUX_SIGNING_PRIVATE_KEY;
  if (!keyId || !keySecret) {
    throw new Error("MUX_SIGNING_KEY_ID / MUX_SIGNING_PRIVATE_KEY tanımlı değil");
  }
  return new Mux({
    tokenId: process.env.MUX_TOKEN_ID,
    tokenSecret: process.env.MUX_TOKEN_SECRET,
    jwtSigningKey: keyId,
    jwtPrivateKey: keySecret,
  });
}

export type PlaybackTokens = {
  playback: string;
  thumbnail: string;
  storyboard: string;
};

// İzleme ekranı açıldığında üretilir; 2 saat geçerli (günlük limitten uzun).
export async function signPlayback(playbackId: string): Promise<PlaybackTokens> {
  const tokens = await client().jwt.signPlaybackId(playbackId, {
    type: ["video", "thumbnail", "storyboard"],
    expiration: "2h",
  });
  const playback = tokens["playback-token"];
  const thumbnail = tokens["thumbnail-token"];
  const storyboard = tokens["storyboard-token"];
  if (!playback || !thumbnail || !storyboard) {
    throw new Error("Mux imzalı token üretilemedi");
  }
  return { playback, thumbnail, storyboard };
}
