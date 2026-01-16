import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Button from '../../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const CoinFlip: React.FC = () => {
  const { user, updateBalance, checkWin } = useApp();
  const [betAmount, setBetAmount] = useState(100);
  const [selectedSide, setSelectedSide] = useState<'heads' | 'tails' | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState<'heads' | 'tails' | null>(null);
  const [showResult, setShowResult] = useState(false);

  const flip = () => {
    if (!selectedSide || !user || user.balance < betAmount) return;

    setIsFlipping(true);
    setResult(null);
    setShowResult(false);
    updateBalance(-betAmount);

    // Проверяем выигрыш с учетом luck
    const won = checkWin(50);
    
    // Результат СТРОГО зависит от выигрыша
    const outcome = won ? selectedSide : (selectedSide === 'heads' ? 'tails' : 'heads');

    setTimeout(() => {
      setResult(outcome);
      setIsFlipping(false);
      setShowResult(true);
      
      if (won) {
        updateBalance(betAmount * 1.96);
      }
      
      setTimeout(() => setShowResult(false), 2500);
    }, 2000);
  };

  const presetBets = [100, 500, 1000, 5000];
  const isWin = result === selectedSide;

  return (
    <div className="flex flex-col h-full px-4 pt-4 pb-24 bg-gradient-to-b from-[#0a0a0f] to-[#12121a]">
      
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-black text-white mb-1">🪙 МОНЕТКА</h1>
        <p className="text-zinc-500 text-xs">Орёл или решка?</p>
      </div>

      {/* Coin Display */}
      <div className="flex-1 flex items-center justify-center relative">
        {/* Background Glow */}
        <div className={`absolute w-64 h-64 rounded-full blur-[80px] transition-colors duration-500 ${
          showResult ? (isWin ? 'bg-emerald-500/40' : 'bg-rose-500/40') : 'bg-amber-500/20'
        }`} />

        {/* The Coin */}
        <div className="relative" style={{ perspective: '1000px' }}>
          <motion.div
            className="w-44 h-44 relative"
            animate={{ 
              rotateY: isFlipping 
                ? [0, 1800 + (result === 'tails' ? 180 : 0)] 
                : (result === 'tails' ? 180 : 0)
            }}
            transition={{ duration: 2, ease: [0.25, 0.1, 0.25, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Heads Side */}
            <div 
              className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-600 shadow-2xl flex items-center justify-center"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <div className="absolute inset-2 rounded-full border-4 border-yellow-200/50" />
              <div className="absolute inset-4 rounded-full border-2 border-dashed border-yellow-600/30" />
              <span className="text-7xl drop-shadow-lg">🦁</span>
            </div>

            {/* Tails Side */}
            <div 
              className="absolute inset-0 rounded-full bg-gradient-to-br from-zinc-300 via-zinc-400 to-zinc-500 shadow-2xl flex items-center justify-center"
              style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}
            >
              <div className="absolute inset-2 rounded-full border-4 border-zinc-200/50" />
              <div className="absolute inset-4 rounded-full border-2 border-dashed border-zinc-600/30" />
              <span className="text-7xl drop-shadow-lg">🦅</span>
            </div>
          </motion.div>
        </div>

        {/* Result Overlay */}
        <AnimatePresence>
          {showResult && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <div className={`px-8 py-5 rounded-3xl backdrop-blur-xl border-2 ${
                isWin 
                  ? 'bg-emerald-500/90 border-emerald-300 shadow-[0_0_60px_rgba(16,185,129,0.6)]' 
                  : 'bg-rose-500/90 border-rose-300 shadow-[0_0_60px_rgba(244,63,94,0.6)]'
              }`}>
                <div className="flex items-center justify-center gap-2 mb-1">
                  {isWin && <Sparkles className="text-yellow-300" size={28} />}
                  <h3 className="text-3xl font-black text-white">
                    {isWin ? 'ПОБЕДА!' : 'МИМО'}
                  </h3>
                  {isWin && <Sparkles className="text-yellow-300" size={28} />}
                </div>
                <p className={`text-center font-bold text-lg ${isWin ? 'text-emerald-100' : 'text-rose-100'}`}>
                  {isWin ? `+${(betAmount * 1.96).toFixed(0)}₽` : 'Попробуй ещё!'}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        {/* Side Selection */}
        <div className="grid grid-cols-2 gap-3">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedSide('heads')}
            disabled={isFlipping}
            className={`relative p-5 rounded-2xl border-2 transition-all ${
              selectedSide === 'heads' 
                ? 'bg-gradient-to-br from-amber-500/30 to-yellow-600/30 border-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.3)]' 
                : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl">🦁</span>
              <span className="font-black text-white uppercase">Орёл</span>
            </div>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedSide('tails')}
            disabled={isFlipping}
            className={`relative p-5 rounded-2xl border-2 transition-all ${
              selectedSide === 'tails' 
                ? 'bg-gradient-to-br from-zinc-500/30 to-zinc-600/30 border-zinc-400 shadow-[0_0_30px_rgba(161,161,170,0.3)]' 
                : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl">🦅</span>
              <span className="font-black text-white uppercase">Решка</span>
            </div>
          </motion.button>
        </div>

        {/* Bet Amount */}
        <div className="bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-zinc-500 uppercase">Ставка</span>
            <span className="text-xs text-amber-400">x1.96</span>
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
                    ? 'bg-amber-600 text-white' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {amt}
              </button>
            ))}
          </div>
        </div>

        {/* Play Button */}
        <Button 
          fullWidth 
          onClick={flip}
          disabled={!selectedSide || isFlipping || !user || user.balance < betAmount}
          variant="primary"
          className="py-4 text-lg"
        >
          {isFlipping ? '🪙 БРОСАЕМ...' : '🪙 БРОСИТЬ'}
        </Button>
      </div>
    </div>
  );
};

export default CoinFlip;
