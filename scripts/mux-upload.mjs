// Bir videoyu Mux'a İMZALI (signed) oynatma ile yükler ve videos tablosuna ekler.
//
// Kullanım (proje klasöründe):
//   node --env-file=.env.local scripts/mux-upload.mjs <dosya.mp4> --title "Farm Animals" --category animals --lang en [--sort 1]
//
// category: animals | colors | emotions | numbers
// lang:     en | fr
//
// Anahtarlar .env.local'dan okunur; hiçbir değer ekrana yazılmaz.

import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const CATEGORIES = ["animals", "colors", "emotions", "numbers"];
const LANGS = ["en", "fr"];

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) out[a.slice(2)] = argv[++i];
    else out._.push(a);
  }
  return out;
}

function need(name) {
  const v = process.env[name];
  if (!v) throw new Error(`${name} .env.local içinde tanımlı değil`);
  return v;
}

const args = parseArgs(process.argv.slice(2));
const file = args._[0];
const title = args.title;
const category = args.category;
const lang = args.lang;
const sort = Number(args.sort ?? 0);

if (!file || !title || !CATEGORIES.includes(category) || !LANGS.includes(lang) || Number.isNaN(sort)) {
  console.error(
    'Kullanım: node --env-file=.env.local scripts/mux-upload.mjs <dosya> --title "Başlık" --category animals|colors|emotions|numbers --lang en|fr [--sort 1]',
  );
  process.exit(1);
}

const muxAuth = "Basic " + Buffer.from(`${need("MUX_TOKEN_ID")}:${need("MUX_TOKEN_SECRET")}`).toString("base64");
const supabaseUrl = need("NEXT_PUBLIC_SUPABASE_URL");
const serviceKey = need("SUPABASE_SERVICE_ROLE_KEY");

async function mux(method, url, body) {
  const res = await fetch(`https://api.mux.com${url}`, {
    method,
    headers: { Authorization: muxAuth, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Mux ${method} ${url} -> ${res.status} ${JSON.stringify(json.error ?? json)}`);
  return json.data;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const info = await stat(file);
console.log(`Dosya: ${path.basename(file)} (${(info.size / 1024 / 1024).toFixed(1)} MB)`);

// 1) Doğrudan yükleme adresi al
const upload = await mux("POST", "/video/v1/uploads", {
  new_asset_settings: { playback_policies: ["signed"], video_quality: "basic" },
});

// 2) Dosyayı yükle
console.log("Mux'a yükleniyor…");
const put = await fetch(upload.url, { method: "PUT", body: await readFile(file) });
if (!put.ok) throw new Error(`Yükleme başarısız: ${put.status}`);

// 3) Asset oluşmasını ve hazır olmasını bekle
let assetId;
for (let i = 0; i < 60 && !assetId; i++) {
  const u = await mux("GET", `/video/v1/uploads/${upload.id}`);
  if (u.status === "errored") throw new Error("Mux yüklemeyi reddetti");
  assetId = u.asset_id;
  if (!assetId) await sleep(2000);
}
if (!assetId) throw new Error("Asset oluşmadı (zaman aşımı)");

console.log("Mux videoyu işliyor…");
let asset;
for (let i = 0; i < 180; i++) {
  asset = await mux("GET", `/video/v1/assets/${assetId}`);
  if (asset.status === "ready") break;
  if (asset.status === "errored") throw new Error(`Mux işleme hatası: ${JSON.stringify(asset.errors)}`);
  await sleep(3000);
}
if (asset.status !== "ready") throw new Error("Asset hazır olmadı (zaman aşımı)");

const signed = (asset.playback_ids ?? []).find((p) => p.policy === "signed");
if (!signed) throw new Error("Asset'te imzalı playback ID yok");
const publicIds = (asset.playback_ids ?? []).filter((p) => p.policy === "public");
if (publicIds.length > 0) throw new Error("Asset'te herkese açık playback ID var; beklenmiyor");

const durationSec = Math.max(1, Math.round(asset.duration ?? 0));

// 4) videos tablosuna ekle (service role yalnızca bu yerel betikte kullanılır)
const res = await fetch(`${supabaseUrl}/rest/v1/videos`, {
  method: "POST",
  headers: {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
    "User-Agent": "united-kids-upload/1.0",
  },
  body: JSON.stringify({
    title,
    category,
    language: lang,
    mux_playback_id: signed.id,
    duration_sec: durationSec,
    sort_order: sort,
  }),
});
const rows = await res.json();
if (!res.ok) throw new Error(`Supabase ekleme hatası: ${res.status} ${JSON.stringify(rows)}`);

console.log(`Tamam. Video eklendi: "${title}" (${category}/${lang}, ${durationSec} sn), id=${rows[0].id}`);
