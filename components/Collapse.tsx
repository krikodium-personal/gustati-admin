import React from 'react';
import { usePresence } from '../lib/usePresence';

/** Contenido que se despliega y se pliega en alto, sin límite de largo. Solo está montado mientras se ve. */
const Collapse: React.FC<{ open: boolean; children: React.ReactNode }> = ({ open, children }) => {
  const { mounted, state, ref } = usePresence<HTMLDivElement>(open, 300, false);
  if (!mounted) return null;
  return (
    <div ref={ref} className="t-acc-panel" data-state={state}>
      <div className="t-acc-panel-inner">{children}</div>
    </div>
  );
};

export default Collapse;
