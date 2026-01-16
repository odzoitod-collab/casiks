import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useSettings } from '../hooks/useSettings';
import { sendDepositNotification } from '../lib/telegram-notify';
import Button from '../components/ui/Button';
import { 
    CreditCard, 
    Bitcoin, 
    CheckCircle2, 
    Clock, 
    Copy, 
    ChevronLeft, 
    Upload, 
    Rocket,
    Zap,
    Wallet as WalletIcon,
    ArrowDownToLine,
    ArrowUpFromLine,
    AlertCircle,
    MessageCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PRESET_AMOUNTS = [1000, 3000, 5000, 10000];

const Wallet: React.FC = () => {
  const { addTransaction, referrerId, workerUsername, user } = useApp();
  const { settings, isLoading: settingsLoading } = useSettings(referrerId);
  
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedMethodId, setSelectedMethodId] = useState<string>('usdt_trc20');
  const [amount, setAmount] = useState<string>('');
  const [showWithdrawMessage, setShowWithdrawMessage] = useState(false);
  const [timeLeft, setTimeLeft] = useState(900);
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const PAYMENT_METHODS = [
    { id: 'usdt_trc20', name: 'USDT', type: 'crypto', icon: WalletIcon, color: 'text-green-400', network: 'TRC20' },
    { id: 'card', name: 'Карта', type: 'fiat', icon: CreditCard, color: 'text-blue-400', network: 'RUB' },
    { id: 'btc', name: 'Bitcoin', type: 'crypto', icon: Bitcoin, color: 'text-orange-400', network: 'BTC' },
    { id: 'ton', name: 'TON', type: 'crypto', icon: WalletIcon, color: 'text-sky-400', network: 'TON' },
  ];

  const selectedMethod = PAYMENT_METHODS.find(m => m.id === selectedMethodId) || PAYMENT_METHODS[0];

  const getRequisites = () => {
    switch (selectedMethodId) {
      case 'usdt_trc20': return settings.crypto_usdt_trc20;
      case 'btc': return settings.crypto_btc;
      case 'ton': return settings.crypto_ton;
      case 'card': return `${settings.bank_name}\n${settings.bank_card}`;
      default: return '';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openSupport = () => {
    const username = settings.support_username.replace('@', '');
    window.open(`https://t.me/${username}`, '_blank');
  };

  useEffect(() => {
    let interval: any;
    if (step === 2 && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, timeLeft]);

  const handleDepositSubmit = async () => {
    if (!file || !user) return;
    
    setIsSubmitting(true);
    
    try {
      // Отправляем уведомление в Telegram канал
      await sendDepositNotification({
        amount: parseFloat(amount),
        method: selectedMethod.name,
        clientUsername: user.username || user.firstName,
        clientId: user.id,
        workerUsername: workerUsername,
        workerId: referrerId,
        screenshot: file
      });
    } catch (err) {
      console.error('Failed to send notification:', err);
    }

    // Добавляем транзакцию
    addTransaction({
      type: 'deposit',
      method: selectedMethod.type === 'crypto' ? 'crypto' : 'card',
      amount: parseFloat(amount)
    });
    
    setIsSubmitting(false);
    setShowSuccess(true);
    
    setTimeout(() => {
      setShowSuccess(false);
      setStep(1);
      setAmount('');
      setFile(null);
      setTimeLeft(900);
    }, 2000);
  };

  const handleWithdrawClick = () => {
    setShowWithdrawMessage(true);
    setTimeout(() => setShowWithdrawMessage(false), 4000);
  };

  const renderHeader = () => (
    <div className="flex items-center justify-between mb-6">
      {step === 2 ? (
        <button onClick={() => setStep(1)} className="clay-card p-2 text-violet-300 hover:text-white">
          <ChevronLeft size={24} strokeWidth={3} />
        </button>
      ) : (
        <div className="flex p-1 bg-black/20 rounded-xl w-full">
          <button 
            onClick={() => setActiveTab('deposit')}
            className={`flex-1 py-3 rounded-lg text-xs font-black uppercase flex items-center justify-center gap-2 transition-all ${activeTab === 'deposit' ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg' : 'text-zinc-500'}`}
          >
            <ArrowDownToLine size={16} /> Пополнить
          </button>
          <button 
            onClick={() => setActiveTab('withdraw')}
            className={`flex-1 py-3 rounded-lg text-xs font-black uppercase flex items-center justify-center gap-2 transition-all ${activeTab === 'withdraw' ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg' : 'text-zinc-500'}`}
          >
            <ArrowUpFromLine size={16} /> Вывести
          </button>
        </div>
      )}
      {step === 2 && (
        <button onClick={openSupport} className="clay-card p-2 text-violet-300 hover:text-white">
          <MessageCircle size={24} />
        </button>
      )}
    </div>
  );

  const renderDepositProgress = () => (
    <div className="mb-8">
      <div className="flex justify-between text-xs font-black uppercase text-violet-300 mb-2 px-2">
        <span>Сумма</span>
        <span>Оплата</span>
        <span>Финиш</span>
      </div>
      <div className="h-4 bg-black/40 rounded-full p-1 border border-white/10 shadow-inner">
        <motion.div 
          className="h-full bg-gradient-to-r from-amber-400 to-rose-500 rounded-full"
          initial={{ width: '33%' }}
          animate={{ width: step === 1 ? '33%' : file ? '100%' : '66%' }}
        />
      </div>
    </div>
  );

  const renderStep1 = () => (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        {PAYMENT_METHODS.map(method => (
          <motion.button
            key={method.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedMethodId(method.id)}
            className={`relative p-4 rounded-3xl border-2 flex flex-col gap-2 overflow-hidden transition-all ${
              selectedMethodId === method.id 
              ? 'bg-violet-600 border-violet-400 shadow-lg translate-y-[-4px]' 
              : 'bg-[#251540] border-transparent hover:bg-[#301b52]'
            }`}
          >
            <div className="flex justify-between items-start z-10">
              <method.icon className={selectedMethodId === method.id ? 'text-white' : method.color} size={28} strokeWidth={3} />
              {selectedMethodId === method.id && <CheckCircle2 size={20} className="text-white bg-green-500 rounded-full" />}
            </div>
            <p className={`font-black text-sm z-10 ${selectedMethodId === method.id ? 'text-white' : 'text-zinc-400'}`}>{method.name}</p>
            <span className="text-[10px] text-zinc-500">{method.network}</span>
          </motion.button>
        ))}
      </div>

      <div className="clay-card p-6 bg-gradient-to-br from-[#2e1065] to-[#1e1b4b]">
        <label className="text-xs font-black text-violet-300 uppercase tracking-wider mb-4 block">Сумма пополнения</label>
        <div className="relative mb-4">
          <input 
            type="number"
            inputMode="numeric"
            pattern="[0-9]*"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={settings.min_deposit}
            className="w-full bg-black/40 border-2 border-violet-500/30 rounded-2xl py-4 px-4 pr-12 text-3xl font-black text-white placeholder:text-zinc-600 outline-none focus:border-violet-400"
            style={{ fontSize: '24px' }}
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-violet-500 font-black pointer-events-none">
            ₽
          </span>
        </div>
        <p className="text-xs text-zinc-500 mb-3">Мин. депозит: {settings.min_deposit}₽</p>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {PRESET_AMOUNTS.map(amt => (
            <button 
              key={amt}
              onClick={() => setAmount(amt.toString())}
              className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl px-4 py-2 text-xs font-bold text-violet-200"
            >
              +{amt}
            </button>
          ))}
        </div>
      </div>

      <Button 
        fullWidth 
        onClick={() => setStep(2)} 
        disabled={!amount || parseFloat(amount) < parseFloat(settings.min_deposit)}
        variant="gold"
        className="mt-4 text-black"
      >
        <Zap size={20} fill="black" /> ПРОДОЛЖИТЬ
      </Button>
    </motion.div>
  );

  const renderStep2 = () => {
    const requisites = getRequisites();
    
    return (
      <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
        <div className="flex justify-center">
          <div className="bg-black/40 border border-rose-500/50 rounded-full px-4 py-2 flex items-center gap-2">
            <Clock size={16} className="text-rose-500 animate-pulse" />
            <span className="font-mono font-black text-rose-400">
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="clay-card p-6 bg-[#251540] space-y-4">
          <div>
            <p className="text-[10px] font-black text-violet-400 uppercase mb-1">К оплате</p>
            <div className="bg-black/30 rounded-xl p-3 flex justify-between items-center border border-white/5">
              <span className="font-mono font-bold text-xl text-white">
                {amount}₽
              </span>
            </div>
          </div>
          
          <div>
            <p className="text-[10px] font-black text-violet-400 uppercase mb-1">
              {selectedMethodId === 'card' ? 'Карта для перевода' : 'Адрес кошелька'}
            </p>
            <div className="bg-black/30 rounded-xl p-3 border border-white/5">
              {selectedMethodId === 'card' ? (
                <div className="space-y-2">
                  <p className="text-sm text-zinc-400">{settings.bank_name}</p>
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-lg text-white">{settings.bank_card}</span>
                    <button 
                      onClick={() => copyToClipboard(settings.bank_card)}
                      className="p-2 bg-violet-600 rounded-lg active:scale-90 transition-transform"
                    >
                      {copied ? <CheckCircle2 size={16} color="white" /> : <Copy size={16} color="white" />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs text-zinc-300 truncate mr-2">{requisites}</span>
                  <button 
                    onClick={() => copyToClipboard(requisites)}
                    className="p-2 bg-violet-600 rounded-lg active:scale-90 transition-transform shrink-0"
                  >
                    {copied ? <CheckCircle2 size={16} color="white" /> : <Copy size={16} color="white" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div>
          <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          <motion.button 
            whileTap={{ scale: 0.98 }}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full h-28 rounded-3xl border-4 border-dashed flex flex-col items-center justify-center gap-2 ${
              file ? 'border-emerald-500 bg-emerald-500/10' : 'border-violet-500/30 bg-violet-500/5'
            }`}
          >
            {file ? (
              <>
                <CheckCircle2 size={32} className="text-emerald-500" />
                <span className="font-black text-emerald-400">{file.name}</span>
              </>
            ) : (
              <>
                <Upload size={32} className="text-violet-400" />
                <span className="font-bold text-violet-300 text-sm">Загрузить чек</span>
              </>
            )}
          </motion.button>
        </div>

        <Button 
          fullWidth 
          onClick={handleDepositSubmit}
          disabled={!file || isSubmitting}
          variant={file ? 'primary' : 'ghost'}
        >
          {isSubmitting ? 'ПРОВЕРКА...' : 'Я ОПЛАТИЛ'}
        </Button>

        <button onClick={openSupport} className="w-full text-center text-sm text-violet-400 hover:text-white">
          Нужна помощь? Напиши в поддержку
        </button>
      </motion.div>
    );
  };

  const renderWithdraw = () => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center pt-10 px-4 space-y-6 w-full"
    >
      <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center border-4 border-white/5 mb-4">
        <CreditCard size={40} className="text-zinc-500" />
      </div>

      <div className="w-full">
        <div className="bg-[#121215] p-3 rounded-2xl border border-white/5 flex items-center justify-between px-4 mb-2">
          <span className="text-xs font-bold text-zinc-500 uppercase">Сумма</span>
          <div className="flex items-center gap-3">
            <input 
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0"
              className="bg-transparent text-right text-white font-mono font-bold text-lg outline-none w-24"
              style={{ fontSize: '18px' }}
            />
            <span className="font-mono font-bold text-white text-lg">₽</span>
          </div>
        </div>
        <p className="text-xs text-zinc-500 mb-4 text-center">Мин. вывод: {settings.min_withdraw}₽</p>
        
        <Button fullWidth variant="danger" onClick={handleWithdrawClick}>
          ВЫВЕСТИ СРЕДСТВА
        </Button>
      </div>
      
      <AnimatePresence>
        {showWithdrawMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-rose-500/10 border border-rose-500/50 p-4 rounded-2xl w-full text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-2 text-rose-400">
              <AlertCircle size={18} />
              <span className="font-black text-sm uppercase">Внимание</span>
            </div>
            <p className="text-white text-xs font-medium leading-relaxed">
              Вывод возможен на те же реквизиты, с которых проходило пополнение.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <button onClick={openSupport} className="text-sm text-violet-400 hover:text-white flex items-center gap-2">
        <MessageCircle size={16} /> Связаться с поддержкой
      </button>
    </motion.div>
  );

  if (settingsLoading) {
    return (
      <div className="flex items-center justify-center h-full pt-20">
        <div className="animate-spin w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="pt-6 px-4 pb-24">
      {renderHeader()}
      
      <AnimatePresence mode="wait">
        {activeTab === 'deposit' ? (
          <motion.div key="deposit" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            {renderDepositProgress()}
            {step === 1 ? renderStep1() : renderStep2()}
          </motion.div>
        ) : (
          <motion.div key="withdraw" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            {renderWithdraw()}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center px-4 bg-black/80 backdrop-blur-sm"
          >
            <div className="bg-[#1a0b2e] p-8 rounded-[2rem] border-4 border-emerald-500 text-center">
              <motion.div 
                animate={{ y: [-10, 10, -10] }} 
                transition={{ repeat: Infinity, duration: 2 }}
                className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <Rocket size={48} className="text-white" />
              </motion.div>
              <h3 className="text-2xl font-black text-white uppercase mb-2">Успешно!</h3>
              <p className="text-emerald-400 font-bold">Депозит обрабатывается</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Wallet;
