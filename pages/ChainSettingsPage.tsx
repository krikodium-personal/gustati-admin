import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '../supabase';
import type { Chain } from '../types';
import SettingsPage from './SettingsPage';

/** Configuración del restaurante: sus datos y cuentas, y si valen para todos los locales. */
const ChainSettingsPage: React.FC = () => {
  const { chainId } = useParams<{ chainId: string }>();
  const [chain, setChain] = useState<Chain | null>(null);
  const [locales, setLocales] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!chainId) return;
    let vivo = true;
    setLoading(true); setChain(null);
    Promise.all([
      (supabase as any).from('chains').select('*').eq('id', chainId).maybeSingle(),
      supabase.from('branches').select('id, name').eq('chain_id', chainId).order('name'),
    ]).then(([c, b]: any[]) => {
      if (!vivo) return;
      setChain(c.data || null);
      setLocales(b.data || []);
      setLoading(false);
    });
    return () => { vivo = false; };
  }, [chainId]);

  if (loading) return <div className="flex justify-center py-32"><Loader2 className="animate-spin text-indigo-600" size={48} /></div>;
  if (!chain) return <p className="text-center py-32 text-gray-400 font-bold">No se encontró el restaurante.</p>;
  return <SettingsPage key={chain.id} restaurant={null} chain={chain} locales={locales} onChainChange={c => setChain(x => (x ? { ...x, ...c } : x))} />;
};

export default ChainSettingsPage;
