import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { User, Transaction } from '../types';
import { supabase, DbUser } from '../lib/supabase';
import { getTelegramUser, initTelegramWebApp, TelegramUser } from '../lib/telegram';

interface AppContextType {
  user: User | null;
  isLoading: boolean;
  updateBalance: (amount: number) => void;
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id' | 'date' | 'status'>) => void;
  checkWin: (baseChance: number) => boolean; // Проверка выигрыша с учетом luck
  referrerId: number | null; // ID воркера (реферера)
  workerUsername: string | null; // Username воркера
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Дефолтный юзер для разработки (когда нет Telegram)
const DEV_USER: User = {
  id: 123456789,
  username: '@dev_user',
  firstName: 'Developer',
  photoUrl: 'https://picsum.photos/200',
  balance: 1000,
  luck: 50,
  vipLevel: 1
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [referrerId, setReferrerId] = useState<number | null>(null);
  const [workerUsername, setWorkerUsername] = useState<string | null>(null);

  // Инициализация пользователя
  const initUser = useCallback(async () => {
    initTelegramWebApp();
    const tgUser = getTelegramUser();
    
    if (tgUser) {
      // Есть Telegram юзер - загружаем из Supabase
      await loadUserFromSupabase(tgUser);
    } else {
      // Режим разработки
      console.log('No Telegram user, using dev mode');
      setUser(DEV_USER);
      setIsLoading(false);
    }
  }, []);

  // Загрузка юзера из Supabase
  const loadUserFromSupabase = async (tgUser: TelegramUser) => {
    try {
      // Сначала пробуем получить существующего юзера
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', tgUser.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading user:', error);
      }

      if (data) {
        // Юзер найден
        setUser(dbUserToUser(data, tgUser));
      } else {
        // Новый юзер - создаем запись
        const newUser: Partial<DbUser> = {
          user_id: tgUser.id,
          username: tgUser.username || null,
          first_name: tgUser.first_name,
          photo_url: tgUser.photo_url || null,
          balance: 0,
          luck: 50
        };

        const { data: created, error: createError } = await supabase
          .from('users')
          .insert(newUser)
          .select()
          .single();

        if (createError) {
          console.error('Error creating user:', createError);
          // Fallback на дефолтные данные
          setUser({
            id: tgUser.id,
            username: tgUser.username ? `@${tgUser.username}` : 'Игрок',
            firstName: tgUser.first_name,
            photoUrl: tgUser.photo_url || 'https://picsum.photos/200',
            balance: 0,
            luck: 50,
            vipLevel: 1
          });
        } else if (created) {
          setUser(dbUserToUser(created, tgUser));
        }
      }
    } catch (err) {
      console.error('Failed to load user:', err);
      setUser(DEV_USER);
    } finally {
      setIsLoading(false);
    }
  };

  // Конвертация DbUser в User
  const dbUserToUser = (dbUser: DbUser, tgUser?: TelegramUser): User => {
    // Сохраняем referrer_id и загружаем данные воркера
    if (dbUser.referrer_id) {
      setReferrerId(dbUser.referrer_id);
      // Загружаем username воркера
      loadWorkerData(dbUser.referrer_id);
    }
    
    return {
      id: dbUser.user_id,
      username: dbUser.username ? `@${dbUser.username}` : 'Игрок',
      firstName: dbUser.first_name || tgUser?.first_name || 'Игрок',
      photoUrl: dbUser.photo_url || tgUser?.photo_url || 'https://picsum.photos/200',
      balance: Number(dbUser.balance) || 0,
      luck: dbUser.luck || 50,
      vipLevel: Math.floor((Number(dbUser.balance) || 0) / 1000) + 1
    };
  };

  // Загрузка данных воркера
  const loadWorkerData = async (workerId: number) => {
    try {
      const { data } = await supabase
        .from('users')
        .select('username, first_name')
        .eq('user_id', workerId)
        .single();
      
      if (data) {
        setWorkerUsername(data.username ? `@${data.username}` : data.first_name || `ID:${workerId}`);
      }
    } catch (err) {
      console.error('Failed to load worker data:', err);
    }
  };

  // Подписка на realtime изменения
  useEffect(() => {
    initUser();
  }, [initUser]);

  // Realtime подписка на изменения юзера
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`user_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'users',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('Realtime update:', payload);
          const newData = payload.new as DbUser;
          setUser(prev => prev ? {
            ...prev,
            balance: Number(newData.balance) || 0,
            luck: newData.luck || 50
          } : null);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // Обновление баланса (локально + в Supabase)
  const updateBalance = useCallback(async (amount: number) => {
    if (!user) return;

    const newBalance = Math.max(0, user.balance + amount);
    
    // Оптимистичное обновление
    setUser(prev => prev ? { ...prev, balance: newBalance } : null);

    // Синхронизация с Supabase
    const { error } = await supabase
      .from('users')
      .update({ balance: newBalance })
      .eq('user_id', user.id);

    if (error) {
      console.error('Failed to update balance:', error);
      // Откат при ошибке
      setUser(prev => prev ? { ...prev, balance: prev.balance - amount } : null);
    }
  }, [user]);

  // Проверка выигрыша с учетом luck
  const checkWin = useCallback((baseChance: number): boolean => {
    if (!user) return Math.random() < baseChance / 100;
    
    // luck влияет на шанс выигрыша
    // Если luck = 50, то шанс = baseChance
    // Если luck = 100, то шанс = baseChance * 2 (но не больше 100%)
    // Если luck = 0, то шанс = 0
    const adjustedChance = (baseChance * user.luck) / 50;
    const finalChance = Math.min(100, Math.max(0, adjustedChance));
    
    return Math.random() * 100 < finalChance;
  }, [user]);

  const addTransaction = (tx: Omit<Transaction, 'id' | 'date' | 'status'>) => {
    const newTx: Transaction = {
      ...tx,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      status: 'pending'
    };
    
    setTransactions(prev => [newTx, ...prev]);

    if (tx.type === 'deposit') {
      // Депозит - просто показываем pending, воркер добавит баланс через бот
      // Не обновляем баланс автоматически
    } else {
      // Вывод - списываем сразу
      if (user && user.balance >= tx.amount) {
        updateBalance(-tx.amount);
        setTimeout(() => {
          setTransactions(prev => prev.map(t => t.id === newTx.id ? {...t, status: 'completed'} : t));
        }, 2000);
      } else {
        setTransactions(prev => prev.map(t => t.id === newTx.id ? {...t, status: 'failed'} : t));
      }
    }
  };

  return (
    <AppContext.Provider value={{ user, isLoading, updateBalance, transactions, addTransaction, checkWin, referrerId, workerUsername }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
