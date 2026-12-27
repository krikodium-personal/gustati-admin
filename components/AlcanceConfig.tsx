import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, Building2, CheckCircle2, Loader2, Store } from 'lucide-react';
import { supabase } from '../supabase';
import Presence from './Presence';
import type { ConfigScope } from '../types';

interface Props {
  chainId: string;
  campo: 'info_scope' | 'payments_scope';
  valor: ConfigScope;
  locales: { id: string; name: string }[];
  /** Motivo por el que todavía no se puede elegir «Igual para todos» */
  bloqueo?: string | null;
  onCambio: (valor: ConfigScope) => void;
}

const TEXTOS = {
  info_scope: {
    titulo: 'Logo, redes y contacto',
    chain: 'Los comensales ven el logo, las redes y el email del restaurante en todos los locales.',
    local: 'Cada local carga su logo, sus redes y su email.',
    aChain: 'Los comensales de estos locales van a ver los datos del restaurante. Lo que quedó vacío en el restaurante no se muestra.',
    aLocal: 'Los comensales de estos locales van a ver los datos que cargó cada uno.',
  },
  payments_scope: {
    titulo: 'Cuentas donde se cobra',
    chain: 'Todos los locales cobran en las cuentas del restaurante.',
    local: 'Cada local cobra en sus propias cuentas.',
    aChain: 'Desde ahora, los pagos de estos locales van a las cuentas del restaurante.',
    aLocal: 'Desde ahora, los pagos de estos locales van a la cuenta de cada uno. Un local sin cuentas cargadas no puede cobrar desde la mesa.',
  },
} as const;

/** Elige si la configuración es una sola para el restaurante o si cada local tiene la suya. */
const AlcanceConfig: React.FC<Props> = ({ chainId, campo, valor, locales, bloqueo, onCambio }) => {
  const [nuevo, setNuevo] = useState<ConfigScope | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = TEXTOS[campo];

  const confirmar = async () => {
    if (!nuevo) return;
    setGuardando(true); setError(null);
    const { data, error: e } = await (supabase as any).from('chains').update({ [campo]: nuevo }).eq('id', chainId).select('id');
    setGuardando(false);
    if (e || !data?.length) { setError(e?.message || 'Tu usuario no tiene permiso para cambiar esta configuración.'); return; }
    onCambio(nuevo);
    setNuevo(null);
  };

  const opciones: { v: ConfigScope; titulo: string; icono: React.ReactNode }[] = [
    { v: 'chain', titulo: 'Igual para todos los locales', icono: <Building2 size={18} aria-hidden="true" /> },
    { v: 'local', titulo: 'Cada local tiene la suya', icono: <Store size={18} aria-hidden="true" /> },
  ];

  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6" aria-label={t.titulo}>
      <h2 className="font-bold text-gray-900 mb-4">{t.titulo}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3" role="radiogroup" aria-label={t.titulo}>
        {opciones.map(o => {
          const activo = valor === o.v;
          const bloqueada = !activo && o.v === 'chain' && !!bloqueo;
          return (
            <button
              key={o.v} type="button" role="radio" aria-checked={activo} disabled={bloqueada}
              onClick={() => { if (!activo) { setError(null); setNuevo(o.v); } }}
              className={`flex flex-col justify-start text-left p-4 rounded-xl border-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${activo ? 'border-indigo-600 bg-indigo-50' : 'border-gray-100 hover:border-indigo-200'}`}
            >
              <span className={`flex items-center gap-2 font-bold text-sm ${activo ? 'text-indigo-700' : 'text-gray-900'}`}>
                {o.icono} <span className="flex-1">{o.titulo}</span>
                {activo && <CheckCircle2 size={18} aria-hidden="true" />}
              </span>
              <span className="block text-sm text-gray-600 mt-1">{t[o.v]}</span>
            </button>
          );
        })}
      </div>
      {valor === 'local' && (
        <p className="text-sm text-gray-500 mt-4">
          {bloqueo || 'Los datos de abajo son los del restaurante. Se guardan, pero no se usan hasta que elijas «Igual para todos los locales».'}
        </p>
      )}

      <Presence kind="modal">
        {nuevo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="alcance-titulo" className="w-full max-w-md bg-white rounded-[2rem] p-8 shadow-2xl border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shrink-0"><AlertTriangle size={24} aria-hidden="true" /></div>
                <div>
                  <h3 id="alcance-titulo" className="text-xl font-black text-gray-900">{nuevo === 'chain' ? '¿Usar lo mismo en todos los locales?' : '¿Que cada local tenga la suya?'}</h3>
                  <p className="text-sm text-gray-600 mt-2">{nuevo === 'chain' ? t.aChain : t.aLocal}</p>
                  <ul className="mt-3 text-sm font-medium text-gray-900 list-disc pl-5 max-h-40 overflow-y-auto">
                    {locales.map(l => <li key={l.id}>{l.name}</li>)}
                  </ul>
                  <p className="text-sm text-gray-600 mt-3">No se borra nada: puedes volver atrás cuando quieras.</p>
                  {error && <p role="alert" className="text-sm text-rose-600 font-bold mt-3 flex items-center gap-2"><AlertCircle size={16} aria-hidden="true" /> {error}</p>}
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" autoFocus onClick={() => setNuevo(null)} disabled={guardando} className="flex-1 py-3 rounded-2xl font-bold text-gray-500 bg-gray-100 hover:bg-gray-200">Cancelar</button>
                <button type="button" onClick={confirmar} disabled={guardando} className="flex-[2] py-3 rounded-2xl font-black text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2">
                  {guardando ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <CheckCircle2 size={18} aria-hidden="true" />} Confirmar cambio
                </button>
              </div>
            </div>
          </div>
        )}
      </Presence>
    </section>
  );
};

export default AlcanceConfig;
