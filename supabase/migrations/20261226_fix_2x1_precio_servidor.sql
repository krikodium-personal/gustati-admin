-- Las promos grupales (2x1, 2da unidad) no se descontaban en los pedidos hechos por comensales.
-- recompute_order_promotions() corre dentro del pedido del comensal (rol anon) y este disparador,
-- que impide cambiar precios desde el celular, también revertía el precio que calculaba la propia base.
-- Ahora deja pasar solo ese recálculo interno (marca splitme.promo_recompute, que el cliente no puede fijar).
create or replace function public.trg_order_items_a_server_price()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_role text := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''),
                          nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role');
begin
  if v_role is distinct from 'anon' then
    return new;
  end if;
  if new.menu_item_id is null then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.unit_price := private.compute_item_price(new.order_id, new.menu_item_id, new.variant_selections, new.extras);
  elsif new.variant_selections is distinct from old.variant_selections or new.extras is distinct from old.extras then
    new.unit_price := private.compute_item_price(new.order_id, new.menu_item_id, new.variant_selections, new.extras);
  elsif coalesce(current_setting('splitme.promo_recompute', true), '') = '1' then
    return new;
  else
    new.unit_price := old.unit_price;
  end if;
  return new;
end;
$function$;
