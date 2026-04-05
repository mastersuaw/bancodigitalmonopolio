-- Opción B (recomendada para anon sin Auth): acceso solo vía funciones SECURITY DEFINER
-- que exigen id + share_token. La tabla no expone filas al rol anon de forma directa.
-- Para producción con usuarios: añadir user_id y políticas auth.uid().

create extension if not exists "pgcrypto";

create table public.partidas (
  id uuid primary key default gen_random_uuid(),
  share_token uuid not null default gen_random_uuid(),
  nombre text,
  estado jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint partidas_share_token_unique unique (share_token)
);

create index partidas_updated_at_idx on public.partidas (updated_at desc);

alter table public.partidas enable row level security;

create policy "partidas_sin_acceso_directo_anon"
  on public.partidas
  for all
  to anon
  using (false)
  with check (false);

create policy "partidas_sin_acceso_directo_authenticated"
  on public.partidas
  for all
  to authenticated
  using (false)
  with check (false);

create or replace function public.crear_partida(p_estado jsonb, p_nombre text default null)
returns table(id uuid, share_token uuid)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  insert into public.partidas (estado, nombre)
  values (p_estado, p_nombre)
  returning partidas.id, partidas.share_token;
end;
$$;

create or replace function public.guardar_partida(p_id uuid, p_token uuid, p_estado jsonb)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  n int;
begin
  update public.partidas
  set estado = p_estado, updated_at = now()
  where partidas.id = p_id and partidas.share_token = p_token;
  get diagnostics n = row_count;
  return n > 0;
end;
$$;

create or replace function public.cargar_partida(p_id uuid, p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  r jsonb;
begin
  select jsonb_build_object(
    'id', p.id,
    'share_token', p.share_token,
    'nombre', p.nombre,
    'estado', p.estado,
    'updated_at', p.updated_at
  )
  into r
  from public.partidas p
  where p.id = p_id and p.share_token = p_token;
  return r;
end;
$$;

grant execute on function public.crear_partida(jsonb, text) to anon, authenticated;
grant execute on function public.guardar_partida(uuid, uuid, jsonb) to anon, authenticated;
grant execute on function public.cargar_partida(uuid, uuid) to anon, authenticated;
