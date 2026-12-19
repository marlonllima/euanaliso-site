-- Euanaliso: exclusão de conta (LGPD, direito do titular).
-- Rodar uma vez no Supabase: SQL Editor > New query > colar > Run.
-- Não usa chave de administrador: a função roda com os direitos do dono do banco (security definer),
-- mas só age sobre o usuário logado (auth.uid()) e só se ele digitar o próprio e-mail.

create or replace function public.excluir_minha_conta(confirmacao text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid  uuid := auth.uid();
  mail text;
begin
  if uid is null then
    raise exception 'sessao_invalida' using errcode = '28000';
  end if;

  select email into mail from auth.users where id = uid;
  if mail is null or lower(trim(confirmacao)) <> lower(mail) then
    raise exception 'confirmacao_invalida' using errcode = '22023';
  end if;

  delete from public.carteira_usuario where user_id = uid;
  delete from auth.users where id = uid;   -- leva junto sessões, identidades e tokens
end;
$$;

revoke all on function public.excluir_minha_conta(text) from public, anon;
grant execute on function public.excluir_minha_conta(text) to authenticated;
