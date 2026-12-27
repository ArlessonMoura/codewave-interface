-- Migration 001: Tabela invite_keys com RLS estrito e RPCs atômicas
-- Projeto: CodeWave Interface (Trilha Neon v1.0)

create table if not exists public.invite_keys (
  id uuid primary key default gen_random_uuid(),
  key varchar(10) not null unique,
  is_used boolean not null default false,
  used_by uuid references auth.users(id) on delete set null,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  constraint invite_keys_format_chk check (key = upper(key) and char_length(key) = 10)
);

-- Ativa RLS sem políticas públicas (nenhuma leitura ou escrita direta para anon/authenticated)
alter table public.invite_keys enable row level security;

-- RPC 1: Valida existência e disponibilidade do convite sem expor a tabela
create or replace function public.validate_invite_key(p_key text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.invite_keys
    where key = upper(trim(p_key))
      and is_used = false
  );
$$;

-- RPC 2: Consome o convite de forma atômica após criação da conta
create or replace function public.consume_invite_key(p_key text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer;
begin
  update public.invite_keys
  set
    is_used = true,
    used_by = auth.uid(),
    used_at = now()
  where key = upper(trim(p_key))
    and is_used = false;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$$;

revoke all on table public.invite_keys from anon, authenticated;
grant execute on function public.validate_invite_key(text) to anon, authenticated;
grant execute on function public.consume_invite_key(text) to anon, authenticated;
