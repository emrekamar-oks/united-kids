-- United Kids: günlük ekran süresi sayacı (Gün 2 / Adım 6)
-- Supabase SQL Editor'da bir kez çalıştırılır.
--
-- Video ve SimulAI aynı sayacı kullanır. İstemci oynarken ~10 sn'de bir
-- "şu kadar saniye kullandım" bildirir; sunucu bunu tek seferde en çok 20 sn ve
-- son bildirimden bu yana geçen gerçek süreyle sınırlar. Gün, Türkiye saatine
-- göre değişir. Fonksiyonu yalnızca sunucu (service_role) çağırabilir.

alter table public.screen_time
  add column if not exists last_tick_at timestamptz;

create or replace function public.add_screen_time(p_child_id uuid, p_seconds integer)
returns table (seconds_used integer, daily_limit_min integer, remaining_sec integer)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_today     date := (now() at time zone 'Europe/Istanbul')::date;
  v_used      integer;
  v_last      timestamptz;
  v_limit     integer;
  v_delta     integer;
  v_max_tick  constant integer := 20;
begin
  if not exists (select 1 from public.children c where c.id = p_child_id) then
    raise exception 'çocuk bulunamadı';
  end if;

  insert into public.screen_time (child_id, date)
  values (p_child_id, v_today)
  on conflict (child_id, date) do nothing;

  select st.seconds_used, st.last_tick_at into v_used, v_last
  from public.screen_time st
  where st.child_id = p_child_id and st.date = v_today
  for update;

  select coalesce((select s.daily_limit_min from public.settings s where s.child_id = p_child_id), 30)
    into v_limit;

  v_delta := least(greatest(coalesce(p_seconds, 0), 0), v_max_tick);
  if v_last is not null then
    -- Son bildirimden bu yana geçen gerçek süreden fazlası sayılmaz (+2 sn pay).
    v_delta := least(v_delta, greatest(ceil(extract(epoch from (now() - v_last)))::integer, 0) + 2);
  end if;
  -- Limitin üstüne çıkma
  v_delta := least(v_delta, greatest(v_limit * 60 - v_used, 0));

  update public.screen_time st
     set seconds_used = st.seconds_used + v_delta,
         last_tick_at = now()
   where st.child_id = p_child_id and st.date = v_today
  returning st.seconds_used into v_used;

  return query select v_used, v_limit, greatest(v_limit * 60 - v_used, 0);
end;
$$;

revoke execute on function public.add_screen_time(uuid, integer) from public, anon, authenticated;
grant execute on function public.add_screen_time(uuid, integer) to service_role;
