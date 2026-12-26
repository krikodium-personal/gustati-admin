/** Etiqueta corta de una promo: «2x1», «20% OFF»… */
export const promoLabel = (p: any): string => {
  const pct = Number(p?.percent || 0).toLocaleString('es-AR', { maximumFractionDigits: 2 });
  switch (p?.type) {
    case 'nxm': return `${p.buy_qty}x${p.pay_qty}`;
    case 'percent': return `${pct}% OFF`;
    case 'second_unit': return Number(p.percent) >= 100 ? '2da gratis' : `2da al ${pct}%`;
    case 'amount_off': return `$${Number(p.amount || 0).toLocaleString('es-CL')} OFF`;
    default: return 'Promo';
  }
};

/**
 * Precios de una línea del pedido. La base guarda en unit_price el promedio con la promo aplicada (2x1 de $100 = 2 × $50);
 * el precio real del producto es list_unit_price.
 */
export const getLinePrices = (item: any) => {
  const quantity = Number(item.quantity) || 1;
  const unit = Number(item.unit_price) || 0;
  const list = Number(item.list_unit_price) || 0;
  const discounted = Boolean(item.promotion_id) && list > unit + 0.004;
  const total = Math.round(unit * quantity * 100) / 100;
  return { quantity, unitPrice: discounted ? list : unit, total, listTotal: discounted ? list * quantity : null };
};
