import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Button from '../../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Zap } from 'lucide-react';

const SYMBOLS = ['💎', '7️⃣', '🎰', '⭐', '🍒', '🍇', '🔔', '💰'];

const Slots: React.FC = () => {
  const { user, updateBalance, checkWin } = useApp();
  const [betAmount, setBetAmount] = useState(100);
  const [reels, setReels] = useState(['💎', '💎', '💎']);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winAmount, setWinAmount] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isWin, setIsWin] = useState(false);

  const spin = async () => {
    if (!user || user.balance < betAmount) return;

    setIsSpinning(true);
    setWinAmount(0);
    setShowResult(false);
    updateBalance(-betAmount);

    // Animate reels
    let counter = 0;
    const interval = setInterval(() => {
      setReels([
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
      ]);
      counter++;
      if (counter > 25) {
        clearInterval(interval);
        finishSpin();
      }
    }, 80);
  };

  const finishSpin = () => {
    // Проверяем выигрыш с учетом luck (базовый шанс 30%)
    const won = checkWin(30);
    
    let finalReels: string[];
    if (won) {
      // Выиграл - 3 одинаковых символа
      const symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      finalReels = [symbol, symbol, symbol];
    } else {
      // Проиграл - НЕ должно быть 3 одинаковых
      do {
        finalReels = [
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
          SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
        ];
      } while (finalReels[0] === finalReels[1] && finalReels[1] === finalReels[2]);
    }
    
    setReels(finalReels);
    setIsSpinning(false);

    const isJackpot = finalReels[0] === finalReels[1] && finalReels[1] === finalReels[2];
    setIsWin(isJackpot);
    
    if (isJackpot) {
      const win = betAmount * 10;
      updateBalance(win);
      setWinAmount(win);
    }
    
    setShowResult(true);
    setTimeout(() => setShowResult(false), 3000);
  };

  const presetBets = [100, 500, 1000, 5000];

  return (
    <div className="flex flex-col h-full px-4 pt-4 pb-24 bg-gradient-to-b from-[#0a0a0f] to-[#12121a] relative overflow-hidden">
      
      {/* Background Effects */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px]" />
      
      {/* Header */}
      <div className="text-center mb-4 relative z-10">
        <h1 className="text-2xl font-black text-white mb-1">🎰 СЛОТЫ</h1>
        <p className="text-zinc-500 text-xs">Собери 3 одинаковых символа</p>
      </div>

      {/* Slot Machine */}
      <div className="flex-1 flex items-center justify-center relative z-10">
        <div className="relative">
          {/* Machine Frame */}
          <div className="bg-gradient-to-b from-violet-900 to-purple-950 p-6 rounded-[2rem] border-2 border-violet-700/50 shadow-2xl">
            
            {/* Top Label */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-400 to-yellow-500 text-black font-black text-xs px-6 py-1.5 rounded-full shadow-lg">
              <div className="flex items-center gap-1">
                <Zap size={12} fill="black" />
                ДЖЕКПОТ x10
                <Zap size={12} fill="black" />
              </div>
            </div>

            {/* Reels Container */}
            <div className="bg-black/60 p-3 rounded-2xl border border-white/10">
              <div className="flex gap-2">
                {reels.map((symbol, i) => (
                  <motion.div
                    key={i}
                    animate={isSpinning ? { y: [0, -10, 0] } : {}}
                    transition={{ repeat: isSpinning ? Infinity : 0, duration: 0.15, delay: i * 0.05 }}
                    className="w-24 h-28 bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-xl flex items-center justify-center border border-zinc-700 shadow-inner"
                  >
                    <motion.span 
                      className="text-5xl"
                      animate={isSpinning ? { scale: [1, 0.8, 1], opacity: [1, 0.5, 1] } : {}}
                      transition={{ repeat: isSpinning ? Infinity : 0, duration: 0.1 }}
                    >
                      {symbol}
                    </motion.span>
                  </motion.div>
                ))}
              </div>
              
              {/* Win Line */}
              <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-50" />
            </div>

            {/* Decorative Lights */}
            <div className="flex justify-center gap-2 mt-3">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: isSpinning ? [0.3, 1, 0.3] : 0.5 }}
                  transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                  className={`w-3 h-3 rounded-full ${
                    i % 2 === 0 ? 'bg-red-500' : 'bg-yellow-400'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Win Overlay */}
          <AnimatePresence>
            {showResult && isWin && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="bg-black/90 backdrop-blur-xl px-10 py-6 rounded-3xl border-2 border-amber-400 shadow-[0_0_80px_rgba(251,191,36,0.5)]">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Sparkles className="text-amber-400" size={32} />
                    <h3 className="text-4xl font-black text-amber-400">ДЖЕКПОТ!</h3>
                    <Sparkles className="text-amber-400" size={32} />
                  </div>
                  <p className="text-center text-3xl font-black text-white">
                    +{winAmount}₽
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Lose Message */}
      <AnimatePresence>
        {showResult && !isWin && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="absolute bottom-40 left-1/2 -translate-x-1/2 bg-zinc-800/90 backdrop-blur px-6 py-2 rounded-full border border-zinc-700"
          >
            <span className="text-zinc-300 font-bold text-sm">Удача уже близко! 🍀</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="space-y-4 relative z-10">
        {/* Bet Amount */}
        <div className="bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-zinc-500 uppercase">Ставка</span>
            <span className="text-xs text-purple-400">Джекпот x10</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setBetAmount(Math.max(10, betAmount / 2))}
              className="px-3 py-2 bg-zinc-800 rounded-xl text-zinc-400 font-bold text-sm hover:bg-zinc-700"
            >
              ½
            </button>
            <div className="flex-1 bg-zinc-800 rounded-xl px-4 py-2 flex items-center justify-center">
              <span className="font-mono font-bold text-white text-xl">{betAmount}</span>
              <span className="text-zinc-500 ml-1">₽</span>
            </div>
            <button 
              onClick={() => setBetAmount(Math.min(user?.balance || 0, betAmount * 2))}
              className="px-3 py-2 bg-zinc-800 rounded-xl text-zinc-400 font-bold text-sm hover:bg-zinc-700"
            >
              x2
            </button>
          </div>
          <div className="flex gap-2 mt-3">
            {presetBets.map(amt => (
              <button
                key={amt}
                onClick={() => setBetAmount(amt)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  betAmount === amt 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {amt}
              </button>
            ))}
          </div>
        </div>

        {/* Spin Button */}
        <Button 
          fullWidth 
          onClick={spin} 
          disabled={isSpinning || !user || user.balance < betAmount}
          variant="primary"
          className="py-4 text-lg bg-gradient-to-r from-purple-600 to-violet-600"
        >
          {isSpinning ? '🎰 КРУТИМ...' : '🎰 КРУТИТЬ'}
        </Button>
      </div>
    </div>
  );
};

export default Slots;
