import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface Settings {
  bank_card: string;
  bank_name: string;
  crypto_btc: string;
  crypto_eth: string;
  crypto_usdt_trc20: string;
  crypto_ton: string;
  support_username: string;
  min_deposit: string;
  min_withdraw: string;
}

export interface WorkerSettings {
  min_deposit: number;
  min_withdraw: number;
}

const defaultSettings: Settings = {
  bank_card: '',
  bank_name: '',
  crypto_btc: '',
  crypto_eth: '',
  crypto_usdt_trc20: '',
  crypto_ton: '',
  support_username: '@support',
  min_deposit: '1000',
  min_withdraw: '2000'
};

export const useSettings = (referrerId?: number | null) => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [workerLimits, setWorkerLimits] = useState<WorkerSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSettings();
    if (referrerId) {
      loadWorkerLimits(referrerId);
    }
    
    // Realtime подписка на изменения настроек
    const channel = supabase
      .channel('settings_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'settings' },
        () => loadSettings()
      )
      .subscribe();

    // Realtime подписка на изменения воркера
    let workerChannel: any = null;
    if (referrerId) {
      workerChannel = supabase
        .channel(`worker_${referrerId}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'workers', filter: `worker_id=eq.${referrerId}` },
          () => loadWorkerLimits(referrerId)
        )
        .subscribe();
    }

    return () => {
      supabase.removeChannel(channel);
      if (workerChannel) {
        supabase.removeChannel(workerChannel);
      }
    };
  }, [referrerId]);

  const loadSettings = async () => {
    try {
      const { data } = await supabase.from('settings').select('*');
      if (data) {
        const settingsMap = data.reduce((acc, item) => {
          acc[item.key as keyof Settings] = item.value;
          return acc;
        }, {} as Settings);
        setSettings({ ...defaultSettings, ...settingsMap });
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadWorkerLimits = async (workerId: number) => {
    try {
      const { data } = await supabase
        .from('workers')
        .select('min_deposit, min_withdraw')
        .eq('worker_id', workerId)
        .single();
      
      if (data) {
        setWorkerLimits({
          min_deposit: data.min_deposit || 1000,
          min_withdraw: data.min_withdraw || 2000
        });
      }
    } catch (err) {
      // Воркер не найден - используем дефолтные
      console.log('Worker not found, using defaults');
    }
  };

  // Возвращаем лимиты воркера если есть, иначе глобальные
  const effectiveMinDeposit = workerLimits?.min_deposit?.toString() || settings.min_deposit;
  const effectiveMinWithdraw = workerLimits?.min_withdraw?.toString() || settings.min_withdraw;

  return { 
    settings: {
      ...settings,
      min_deposit: effectiveMinDeposit,
      min_withdraw: effectiveMinWithdraw
    }, 
    isLoading 
  };
};
