-- Kör EFTER att PR:ens kod är driftsatt (alla kommentarskrivare använder
-- då service role). Ingen befintlig kommentar eller artikel raderas.
begin;

-- NULL betyder att ursprunget inte sparades; gissa aldrig historik i DB.
alter table public.kommentarer
  add column if not exists kalla text check (kalla in ('ai', 'manniska'));

-- Källan tilldelas av de autentiserade serverroutarna, inte av besökaren.
-- Behåll befintlig publik läsåtkomst och stoppa direkta anon-skrivningar.
revoke insert, update, delete on public.kommentarer from public, anon, authenticated;
grant select, insert, update, delete on public.kommentarer to service_role;
alter table public.kommentarer enable row level security;
-- Explicit restrictive policies stoppar även eventuella äldre kolumn-grants.
drop policy if exists "kommentarer_server_insert" on public.kommentarer;
create policy "kommentarer_server_insert" on public.kommentarer as restrictive for insert to anon, authenticated with check (false);
drop policy if exists "kommentarer_server_update" on public.kommentarer;
create policy "kommentarer_server_update" on public.kommentarer as restrictive for update to anon, authenticated using (false) with check (false);
drop policy if exists "kommentarer_server_delete" on public.kommentarer;
create policy "kommentarer_server_delete" on public.kommentarer as restrictive for delete to anon, authenticated using (false);

-- Inga rubriker, texter eller författarnamn sparas efter en radering.
-- Ingen FK till artiklar: loggen ska överleva själva borttagningen.
create table if not exists public.artikel_raderingslogg (
  artikel_id bigint primary key,
  kalla text,
  raderad timestamptz not null default now()
);
alter table public.artikel_raderingslogg enable row level security;
revoke all on public.artikel_raderingslogg from public, anon, authenticated;
grant select, insert, update, delete on public.artikel_raderingslogg to service_role;

-- Samma databastransaktion som DELETE. Ingen logg om borttagningen
-- misslyckas eller inte träffar någon rad. Gäller även manuella SQL-DELETE.
create or replace function public.logga_artikelradering()
returns trigger language plpgsql set search_path = '' as $$
begin
  insert into public.artikel_raderingslogg (artikel_id, kalla)
  values (old.id, old.kalla)
  on conflict (artikel_id) do nothing;
  return old;
end;
$$;
revoke all on function public.logga_artikelradering() from public, anon, authenticated;
grant execute on function public.logga_artikelradering() to service_role;
drop trigger if exists logga_artikelradering on public.artiklar;
create trigger logga_artikelradering
  after delete on public.artiklar
  for each row execute function public.logga_artikelradering();

-- En exakt DB-aggregering för båda populationerna. Ingen 1000-radersgräns.
create or replace function public.admin_artikelstatistik()
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'publicerade', (
      select jsonb_build_object(
        'total', count(*),
        'ai', count(*) filter (where kalla = 'ai'),
        'manniska', count(*) filter (where kalla = 'manniska'),
        'okand', count(*) filter (where kalla is null or kalla not in ('ai', 'manniska'))
      ) from public.artiklar
    ),
    'borttagna', (
      select jsonb_build_object(
        'total', count(*),
        'ai', count(*) filter (where kalla = 'ai'),
        'manniska', count(*) filter (where kalla = 'manniska'),
        'okand', count(*) filter (where kalla is null or kalla not in ('ai', 'manniska')),
        'senaste30', count(*) filter (where raderad >= now() - interval '30 days')
      ) from public.artikel_raderingslogg
    )
  );
$$;
revoke all on function public.admin_artikelstatistik() from public, anon, authenticated;
grant execute on function public.admin_artikelstatistik() to service_role;

commit;
