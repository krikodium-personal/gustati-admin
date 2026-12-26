import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { usePresence } from '../lib/usePresence';

interface PresenceProps {
  /** modal: fondo que aparece y ventana que crece. menu: lista que crece desde su botón (origen con origin-*). */
  kind: 'modal' | 'menu';
  /** Monta el contenido en la raíz del panel, fuera de la pantalla que lo abre. */
  portal?: boolean;
  /** Contenido condicional: {abierto && <div>…</div>}. Al cerrarse se sigue viendo lo último hasta que termina la salida. */
  children: React.ReactNode;
}

/** Anima la entrada y la salida de ventanas y menús sin cambiar cómo se abren. */
const Presence: React.FC<PresenceProps> = ({ kind, portal, children }) => {
  const visible = Boolean(children);
  const ultimo = useRef<React.ReactNode>(null);
  if (visible) ultimo.current = children;
  const { mounted, state, ref } = usePresence<HTMLDivElement>(visible, 200);
  if (!mounted) return null;
  const contenido = (
    <div ref={ref} className={`t-presence t-presence-${kind}`} data-state={state} inert={!visible}>
      {visible ? children : ultimo.current}
    </div>
  );
  return portal ? createPortal(contenido, document.querySelector('.gskin') ?? document.body) : contenido;
};

export default Presence;
