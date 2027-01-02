-- Euanaliso: lista de espera.
-- Rodar uma vez no Supabase: SQL Editor > New query > colar > Run.
-- Quem visita o site só consegue entrar na lista. Ler e apagar, só pelo painel do Supabase.

create table if not exists public.lista_espera (
  id        bigint generated always as identity primary key,
  email     text not null check (length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  interesse text not null default '' check (length(interesse) <= 80),
  origem    text not null default 'lista-de-espera' check (length(origem) <= 40),
  criado_em timestamptz not null default now()
);

create unique index if not exists lista_espera_email on public.lista_espera (lower(email));

-- E-mail repetido é ignorado sem avisar, para ninguém descobrir quem já está na lista.
create or replace function public.lista_espera_sem_repetir()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.lista_espera where lower(email) = lower(new.email)) then
    return null;
  end if;
  return new;
end;
$$;

revoke all on function public.lista_espera_sem_repetir() from public, anon, authenticated;

drop trigger if exists sem_repetir on public.lista_espera;
create trigger sem_repetir before insert on public.lista_espera
  for each row execute function public.lista_espera_sem_repetir();

alter table public.lista_espera enable row level security;
revoke all on public.lista_espera from anon, authenticated;
grant insert (email, interesse, origem) on public.lista_espera to anon, authenticated;

drop policy if exists entrar_na_lista on public.lista_espera;
create policy entrar_na_lista on public.lista_espera
  for insert to anon, authenticated with check (true);
