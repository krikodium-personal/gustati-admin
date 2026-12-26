import React, { useLayoutEffect, useRef } from 'react';

/** Fondo de la pestaña activa: se desliza hasta el botón con data-active="true" del mismo contenedor (relative). */
const SlidingPill: React.FC<{ active: string; className?: string }> = ({ active, className = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const colocada = useRef(false);

  useLayoutEffect(() => {
    const pill = ref.current;
    const barra = pill?.parentElement;
    if (!pill || !barra) return;
    const mover = (animar: boolean) => {
      const tab = barra.querySelector<HTMLElement>('[data-active="true"]');
      pill.style.opacity = tab ? '1' : '0';
      if (!tab) return;
      if (!animar) pill.style.transition = 'none';
      pill.style.translate = `${tab.offsetLeft}px ${tab.offsetTop}px`;
      pill.style.width = `${tab.offsetWidth}px`;
      pill.style.height = `${tab.offsetHeight}px`;
      if (!animar) { void pill.offsetWidth; pill.style.transition = ''; }
    };
    mover(colocada.current);
    colocada.current = true;
    // Si cambia el ancho (ventana, fuente recién cargada) se reubica sin animar
    let primera = true;
    const ro = new ResizeObserver(() => { if (primera) { primera = false; return; } mover(false); });
    ro.observe(barra);
    return () => ro.disconnect();
  }, [active]);

  return <span ref={ref} aria-hidden="true" className={`t-tabs-pill ${className}`} />;
};

export default SlidingPill;
