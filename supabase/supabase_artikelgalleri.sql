begin;
alter table public.inlamningar add column if not exists galleri jsonb;
alter table public.artiklar add column if not exists galleri jsonb;
notify pgrst, 'reload schema';
commit;
