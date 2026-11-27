-- United Kids: izleme tamamlama ve yıldız (Gün 1 / Adım 5)
-- Supabase SQL Editor'da bir kez çalıştırılır.
--
-- Kurallar (CLAUDE.md):
--   * Video, süresinin en az %90'ı izlenince "tamamlandı" sayılır → +1 yıldız.
--   * Aynı video aynı gün (Türkiye saati) ikinci kez yıldız vermez.
--   * Rozet eşikleri: 5, 15, 30 yıldız.
--
-- İstemcinin bildirdiği izleme süresine güvenilmez: gerçek geçen süre
-- (now() - started_at) ve video süresiyle sınırlanır. Bütün karar tek bir
-- işlemde ve çocuk satırı kilitlenerek verilir; aynı anda gelen iki bildirim
-- çift yıldız veremez. Fonksiyonu yalnızca sunucu (service_role) çağırabilir.

create or replace function public.complete_watch(p_log_id uuid, p_watched_sec integer)
returns table (completed boolean, stars_earned smallint, total_stars integer, new_badges jsonb)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_child_id    uuid;
  v_video_id    uuid;
  v_started_at  timestamptz;
  v_completed   boolean;
  v_duration    integer;
  v_credited    integer;
  v_today       date := (now() at time zone 'Europe/Istanbul')::date;
  v_star        smallint := 0;
  v_total       integer;
  v_badges      jsonb;
  v_new_badges  jsonb := '[]'::jsonb;
  v_threshold   integer;
begin
  select wl.child_id, wl.video_id, wl.started_at, wl.completed, v.duration_sec
    into v_child_id, v_video_id, v_started_at, v_completed, v_duration
  from public.watch_log wl
  join public.videos v on v.id = wl.video_id
  where wl.id = p_log_id;

  if not found then
    raise exception 'watch_log bulunamadı';
  end if;

  -- Aynı çocuğun yıldız işlemlerini sıraya sok
  select cs.total_stars, cs.badges into v_total, v_badges
  from public.child_stats cs
  where cs.child_id = v_child_id
  for update;

  if not found then
    insert into public.child_stats (child_id) values (v_child_id)
    returning child_stats.total_stars, child_stats.badges into v_total, v_badges;
  end if;

  update public.watch_log set ended_at = now() where id = p_log_id;

  -- Bu kayıt zaten tamamlandıysa yeniden puan verme
  if v_completed then
    return query select true, (select wl.stars_earned from public.watch_log wl where wl.id = p_log_id), v_total, v_new_badges;
    return;
  end if;

  v_credited := least(
    greatest(coalesce(p_watched_sec, 0), 0),
    ceil(extract(epoch from (now() - v_started_at)))::integer + 5,
    v_duration
  );

  if v_credited < ceil(v_duration * 0.9) then
    return query select false, 0::smallint, v_total, v_new_badges;
    return;
  end if;

  if not exists (
    select 1 from public.watch_log wl
    where wl.child_id = v_child_id
      and wl.video_id = v_video_id
      and wl.stars_earned > 0
      and (wl.started_at at time zone 'Europe/Istanbul')::date = v_today
  ) then
    v_star := 1;
  end if;

  update public.watch_log
     set completed = true, stars_earned = v_star
   where id = p_log_id;

  if v_star > 0 then
    v_total := v_total + v_star;
    foreach v_threshold in array array[5, 15, 30] loop
      if v_total >= v_threshold
         and not exists (
           select 1 from jsonb_array_elements(v_badges) b
           where (b->>'threshold')::integer = v_threshold
         ) then
        v_new_badges := v_new_badges || jsonb_build_array(
          jsonb_build_object('threshold', v_threshold, 'earned_at', now())
        );
      end if;
    end loop;

    update public.child_stats
       set total_stars = v_total,
           badges = v_badges || v_new_badges
     where child_id = v_child_id;
  end if;

  return query select true, v_star, v_total, v_new_badges;
end;
$$;

revoke execute on function public.complete_watch(uuid, integer) from public, anon, authenticated;
grant execute on function public.complete_watch(uuid, integer) to service_role;
