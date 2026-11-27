-- United Kids: ilk şema (Gün 1 / Adım 2)
-- Supabase SQL Editor'da bir kez çalıştırılır.
--
-- Yazma kuralı:
--   * Veli kendi çocuk profillerini ekler/düzenler/siler ve günlük limiti değiştirir.
--   * watch_log, child_stats, screen_time, chat_log yalnızca SUNUCU tarafından
--     (service role / secret key) yazılır; puan ve süre ekranda hesaplanmaz.
--     Veli bu tabloları yalnızca okur.
--   * videos tablosuna dashboard'dan elle eklenir; giriş yapmış veli okur.

-- ---------------------------------------------------------------------------
-- Tablolar
-- ---------------------------------------------------------------------------

create table public.children (
  id            uuid primary key default gen_random_uuid(),
  parent_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  display_name  text not null check (char_length(btrim(display_name)) between 1 and 30),
  age           smallint not null check (age between 2 and 7),
  avatar_color  text not null default '#93B4FF' check (avatar_color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at    timestamptz not null default now()
);
create index children_parent_id_idx on public.children (parent_id);

create table public.videos (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  category         text not null check (category in ('animals', 'colors', 'emotions', 'numbers')),
  language         text not null check (language in ('en', 'fr')),
  mux_playback_id  text not null,
  duration_sec     integer not null check (duration_sec > 0),
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now()
);
create index videos_lang_cat_idx on public.videos (language, category, sort_order);

create table public.watch_log (
  id            uuid primary key default gen_random_uuid(),
  child_id      uuid not null references public.children (id) on delete cascade,
  video_id      uuid not null references public.videos (id) on delete restrict,
  started_at    timestamptz not null default now(),
  ended_at      timestamptz,
  completed     boolean not null default false,
  stars_earned  smallint not null default 0 check (stars_earned >= 0)
);
create index watch_log_child_started_idx on public.watch_log (child_id, started_at desc);

create table public.child_stats (
  child_id     uuid primary key references public.children (id) on delete cascade,
  total_stars  integer not null default 0 check (total_stars >= 0),
  badges       jsonb not null default '[]'::jsonb
);

create table public.settings (
  child_id         uuid primary key references public.children (id) on delete cascade,
  daily_limit_min  smallint not null default 30 check (daily_limit_min between 5 and 180)
);

create table public.screen_time (
  child_id      uuid not null references public.children (id) on delete cascade,
  date          date not null,
  seconds_used  integer not null default 0 check (seconds_used >= 0),
  primary key (child_id, date)
);

create table public.chat_log (
  id          uuid primary key default gen_random_uuid(),
  child_id    uuid not null references public.children (id) on delete cascade,
  role        text not null check (role in ('child', 'assistant')),
  text        text not null,
  created_at  timestamptz not null default now()
);
create index chat_log_child_created_idx on public.chat_log (child_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Yeni çocuk eklenince istatistik ve ayar satırlarını otomatik oluştur
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_child()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.child_stats (child_id) values (new.id) on conflict do nothing;
  insert into public.settings (child_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger on_child_created
  after insert on public.children
  for each row execute function public.handle_new_child();

-- Bir çocuğun giriş yapan veliye ait olup olmadığı (RLS politikalarında kullanılır)
create or replace function public.is_my_child(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.children c
    where c.id = cid and c.parent_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_my_child(uuid) from public, anon;
grant execute on function public.is_my_child(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.children    enable row level security;
alter table public.videos      enable row level security;
alter table public.watch_log   enable row level security;
alter table public.child_stats enable row level security;
alter table public.settings    enable row level security;
alter table public.screen_time enable row level security;
alter table public.chat_log    enable row level security;

-- children: veli yalnızca kendi çocuklarını görür ve yönetir
create policy "children: veli okur" on public.children
  for select to authenticated using (parent_id = (select auth.uid()));
create policy "children: veli ekler" on public.children
  for insert to authenticated with check (parent_id = (select auth.uid()));
create policy "children: veli günceller" on public.children
  for update to authenticated
  using (parent_id = (select auth.uid()))
  with check (parent_id = (select auth.uid()));
create policy "children: veli siler" on public.children
  for delete to authenticated using (parent_id = (select auth.uid()));

-- videos: giriş yapmış herkes okur; yazma yalnız dashboard/service role
create policy "videos: girişli okur" on public.videos
  for select to authenticated using (true);

-- settings: veli okur ve limiti günceller
create policy "settings: veli okur" on public.settings
  for select to authenticated using (public.is_my_child(child_id));
create policy "settings: veli günceller" on public.settings
  for update to authenticated
  using (public.is_my_child(child_id))
  with check (public.is_my_child(child_id));

-- Sunucunun yazdığı tablolar: veli yalnızca okur
create policy "watch_log: veli okur" on public.watch_log
  for select to authenticated using (public.is_my_child(child_id));
create policy "child_stats: veli okur" on public.child_stats
  for select to authenticated using (public.is_my_child(child_id));
create policy "screen_time: veli okur" on public.screen_time
  for select to authenticated using (public.is_my_child(child_id));
create policy "chat_log: veli okur" on public.chat_log
  for select to authenticated using (public.is_my_child(child_id));

-- Anonim (girişsiz) rol hiçbir tabloya erişemez
revoke all on public.children, public.videos, public.watch_log, public.child_stats,
  public.settings, public.screen_time, public.chat_log from anon;
