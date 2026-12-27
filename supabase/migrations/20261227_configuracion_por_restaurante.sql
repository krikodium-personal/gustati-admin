-- Configuración a nivel restaurante (cadena), con un alcance para la información y otro para los medios de pago.
--  local: cada local usa lo suyo (como hasta ahora).  chain: todos los locales usan lo del restaurante.
alter table public.chains
  add column if not exists contact_email text,
  add column if not exists info_scope text not null default 'local' check (info_scope in ('local','chain')),
  add column if not exists payments_scope text not null default 'local' check (payments_scope in ('local','chain'));

-- Una cuenta de cobro es de un local o de un restaurante, nunca de los dos
alter table public.payment_configs add column if not exists chain_id uuid references public.chains(id) on delete cascade;
alter table public.payment_configs alter column branch_id drop not null;
alter table public.payment_configs add constraint payment_configs_un_duenio check (num_nonnulls(branch_id, chain_id) = 1);
create unique index if not exists payment_configs_chain_provider_unique
  on public.payment_configs (chain_id, provider) where chain_id is not null;

create policy "Administradores gestionan pagos de su restaurante" on public.payment_configs
  for all to authenticated
  using (chain_id is not null and private.can_manage_chain(chain_id))
  with check (chain_id is not null and private.can_manage_chain(chain_id));

-- Cuentas de cobro que valen para un local, según lo que eligió su restaurante.
-- Si el restaurante cobra en su cuenta y no hay ninguna cargada, no se usa la del local.
create or replace function private.branch_payment_configs(p_branch uuid)
returns setof public.payment_configs language sql stable security definer set search_path to 'public' as $$
  select pc.* from public.branches b
  left join public.chains c on c.id = b.chain_id
  join public.payment_configs pc on case when c.payments_scope = 'chain' then pc.chain_id = c.id else pc.branch_id = b.id end
  where b.id = p_branch;
$$;
revoke all on function private.branch_payment_configs(uuid) from public, anon, authenticated;

-- Solo para las funciones del servidor: incluye las credenciales
create or replace function public.branch_mp_config(p_branch uuid)
returns setof public.payment_configs language sql stable security definer set search_path to 'public' as $$
  select * from private.branch_payment_configs(p_branch) where provider = 'mercadopago' limit 1;
$$;
revoke all on function public.branch_mp_config(uuid) from public, anon, authenticated;
grant execute on function public.branch_mp_config(uuid) to service_role;

create or replace function public.mp_connection_status(p_branch_id uuid)
returns table(connected boolean, requires_reconnect boolean) language sql stable security definer set search_path to 'public' as $$
  select (token_cbu is not null or refresh_token is not null), coalesce(oauth_requires_reconnect, false)
  from private.branch_payment_configs(p_branch_id) where provider = 'mercadopago' limit 1;
$$;

create or replace function public.transfer_bank_data(p_branch_id uuid)
returns table(alias text, cbu text, account_number text, bank_name text) language sql stable security definer set search_path to 'public' as $$
  select key_alias, token_cbu, user_account, provider
  from private.branch_payment_configs(p_branch_id) where provider <> 'mercadopago' limit 1;
$$;
