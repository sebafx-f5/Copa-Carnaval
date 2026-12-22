-- Remove the broad authenticated-write policies from the original migration.
drop policy if exists "Insertar solo admin" on public.torneo;
drop policy if exists "Actualizar solo admin" on public.torneo;

-- Only users with an explicit admin claim in app_metadata may write.
-- app_metadata is managed by trusted administrators, not end users.
create policy "Insertar solo admin"
  on public.torneo
  for insert
  to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Actualizar solo admin"
  on public.torneo
  for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
