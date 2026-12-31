-- =============================================================================
-- Migrasi RLS untuk `progress_pekerjaan` (BQ) dan `barang_masuk`
-- Diterapkan ke project Supabase `pangdxwmhqmkqkdvvklc`.
-- =============================================================================

alter table public.progress_pekerjaan enable row level security;

drop policy if exists progress_pekerjaan_select_authenticated on public.progress_pekerjaan;
drop policy if exists progress_pekerjaan_select_superuser on public.progress_pekerjaan;
drop policy if exists progress_pekerjaan_insert_superuser on public.progress_pekerjaan;
drop policy if exists progress_pekerjaan_update_superuser on public.progress_pekerjaan;
drop policy if exists progress_pekerjaan_delete_superuser on public.progress_pekerjaan;
drop policy if exists progress_pekerjaan_write_superuser on public.progress_pekerjaan;

create policy progress_pekerjaan_select_superuser
  on public.progress_pekerjaan
  for select
  to authenticated
  using (
    coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'superuser'
    or exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and lower(btrim(p.role)) = 'superuser'
    )
  );

create policy progress_pekerjaan_insert_superuser
  on public.progress_pekerjaan
  for insert
  to authenticated
  with check (
    coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'superuser'
    or exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and lower(btrim(p.role)) = 'superuser'
    )
  );

create policy progress_pekerjaan_update_superuser
  on public.progress_pekerjaan
  for update
  to authenticated
  using (
    coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'superuser'
    or exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and lower(btrim(p.role)) = 'superuser'
    )
  )
  with check (
    coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'superuser'
    or exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and lower(btrim(p.role)) = 'superuser'
    )
  );

create policy progress_pekerjaan_delete_superuser
  on public.progress_pekerjaan
  for delete
  to authenticated
  using (
    coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role', '') = 'superuser'
    or exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and lower(btrim(p.role)) = 'superuser'
    )
  );

revoke insert, update, delete, truncate on public.progress_pekerjaan from anon;

alter table public.barang_masuk enable row level security;

drop policy if exists barang_masuk_select_public on public.barang_masuk;
drop policy if exists barang_masuk_insert_auth on public.barang_masuk;
drop policy if exists barang_masuk_update_auth on public.barang_masuk;
drop policy if exists barang_masuk_delete_auth on public.barang_masuk;

create policy barang_masuk_select_public
  on public.barang_masuk
  for select
  to anon, authenticated
  using (true);

create policy barang_masuk_insert_auth
  on public.barang_masuk
  for insert
  to authenticated
  with check (true);

create policy barang_masuk_update_auth
  on public.barang_masuk
  for update
  to authenticated
  using (true)
  with check (true);

create policy barang_masuk_delete_auth
  on public.barang_masuk
  for delete
  to authenticated
  using (true);

revoke insert, update, delete, truncate on public.barang_masuk from anon;
