import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Button from '../../components/ui/Button';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const WHEEL_ORDER = [
  'green', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black'
];

const DISPLAY_SEQUENCE = [...WHEEL_ORDER, ...WHEEL_ORDER, ...WHEEL_ORDER, ...WHEEL_ORDER];

const ColorGame: React.FC = () => {
  const { user, updateBalance, checkWin } = useApp();
  const [selectedColor, setSelectedColor] = useState<'red' | 'black' | 'green' | null>(null);
  const [betAmount, setBetAmount] = useState(100);
  const [isRolling, setIsRolling] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [isWin, setIsWin] = useState(false);
  const [winAmount, setWinAmount] = useState(0);

  const controls = useAnimation();

  const playGame = async () => {
    if (!selectedColor || !user || user.balance < betAmount) return;

    setIsRolling(true);
    setShowResult(false);
    updateBalance(-betAmount);

    // Проверяем выигрыш с учетом luck
    const baseChance = selectedColor === 'green' ? 7 : 47;
    const won = checkWin(baseChance);
    
    let landingIndex: number;
    if (won) {
      // Выиграл - выбираем индекс с выбранным цветом
      const validIndices = DISPLAY_SEQUENCE.map((c, i) => c === selectedColor ? i : -1).filter(i => i >= 30 && i < 45);
      landingIndex = validIndices[Math.floor(Math.random() * validIndices.length)];
    } else {
      // Проиграл - выбираем индекс с другим цветом
      const otherColors = selectedColor === 'green' ? ['red', 'black'] : (selectedColor === 'red' ? ['black'] : ['red']);
      const validIndices = DISPLAY_SEQUENCE.map((c, i) => otherColors.includes(c) ? i : -1).filter(i => i >= 30 && i < 45);
      landingIndex = validIndices[Math.floor(Math.random() * validIndices.length)];
    }
    
    const winningColor = DISPLAY_SEQUENCE[landingIndex];
    const cardWidth = 76;
    const pixelOffset = Math.floor(Math.random() * 50) + 10;
    const containerCenter = window.innerWidth / 2;
    const targetX = -(landingIndex * cardWidth) + containerCenter - (cardWidth / 2) + pixelOffset;

    await controls.set({ x: 0 });
    await controls.start({
      x: targetX,
      transition: { duration: 4.5, ease: [0.1, 0.9, 0.15, 1] }
    });

    setIsWin(winningColor === selectedColor);
    
    if (winningColor === selectedColor) {
      const multiplier = winningColor === 'green' ? 14 : 2;
      const win = betAmount * multiplier;
      updateBalance(win);
      setWinAmount(win);
    }
    
    setShowResult(true);
    setIsRolling(false);
    setTimeout(() => setShowResult(false), 3000);
  };

  const presetBets = [100, 500, 1000, 5000];

  return (
    <div className="flex flex-col h-full pt-4 pb-24 bg-gradient-to-b from-[#0a0a0f] to-[#12121a] relative overflow-hidden">
      
      <div className="text-center mb-6 px-4">
        <h1 className="text-2xl font-black text-white mb-1">🎨 РУЛЕТКА</h1>
        <p className="text-zinc-500 text-xs">Красное, чёрное или зелёное?</p>
      </div>

      <div className="flex-1 flex items-center justify-center relative">
        <div className="w-full relative py-8 bg-zinc-900/80 border-y border-zinc-800 overflow-hidden">
          
          <div className="absolute top-0 bottom-0 left-1/2 w-1 bg-white z-20 -translate-x-1/2 shadow-[0_0_20px_white]">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[12px] border-l-transparent border-r-transparent border-t-white" />
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-b-[12px] border-l-transparent border-r-transparent border-b-white" />
          </div>
          
          <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#0a0a0f] to-transparent z-10" />
          <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#0a0a0f] to-transparent z-10" />

          <motion.div className="flex gap-1.5 pl-[50vw]" animate={controls} initial={{ x: 0 }}>
            {DISPLAY_SEQUENCE.map((color, i) => (
              <div 
                key={i} 
                className={`shrink-0 w-[72px] h-20 rounded-xl flex items-center justify-center shadow-lg border-2 ${
                  color === 'red' 
                    ? 'bg-gradient-to-br from-red-500 to-red-700 border-red-400' 
                    : color === 'black' 
                      ? 'bg-gradient-to-br from-zinc-700 to-zinc-900 border-zinc-600' 
                      : 'bg-gradient-to-br from-emerald-400 to-emerald-600 border-emerald-300'
                }`}
              >
                {color === 'green' && <span className="font-black text-white text-sm">x14</span>}
                {color === 'red' && <div className="w-8 h-8 rounded-full bg-red-800/40 border border-red-400/30" />}
                {color === 'black' && <div className="w-8 h-8 rounded-full bg-black/40 border border-zinc-500/30" />}
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {showResult && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50"
          >
            <div className={`px-8 py-5 rounded-3xl backdrop-blur-xl border-2 ${
              isWin 
                ? 'bg-emerald-500/90 border-emerald-300 shadow-[0_0_60px_rgba(16,185,129,0.6)]' 
                : 'bg-rose-500/90 border-rose-300 shadow-[0_0_60px_rgba(244,63,94,0.6)]'
            }`}>
              {isWin && (
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Sparkles className="text-yellow-300" size={24} />
                  <span className="text-white font-black text-2xl">ПОБЕДА!</span>
                  <Sparkles className="text-yellow-300" size={24} />
                </div>
              )}
              <p className={`text-center text-2xl font-black ${isWin ? 'text-white' : 'text-rose-100'}`}>
                {isWin ? `+${winAmount}₽` : 'Мимо!'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4 px-4 mt-6">
        <div className="flex gap-3">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedColor('red')}
            disabled={isRolling}
            className={`flex-1 h-16 rounded-2xl flex flex-col items-center justify-center font-black border-2 transition-all ${
              selectedColor === 'red' 
                ? 'bg-gradient-to-br from-red-500 to-red-700 border-red-300 shadow-[0_0_30px_rgba(239,68,68,0.4)] scale-105' 
                : 'bg-red-600/30 border-red-800 opacity-60 hover:opacity-80'
            }`}
          >
            <span className="text-white text-xl">x2</span>
            <span className="text-red-200 text-[10px] uppercase">Красное</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedColor('green')}
            disabled={isRolling}
            className={`w-20 h-16 rounded-2xl flex flex-col items-center justify-center font-black border-2 transition-all ${
              selectedColor === 'green' 
                ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 border-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.4)] scale-105' 
                : 'bg-emerald-600/30 border-emerald-800 opacity-60 hover:opacity-80'
            }`}
          >
            <span className="text-white text-xl">x14</span>
            <span className="text-emerald-200 text-[10px] uppercase">Зелёное</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedColor('black')}
            disabled={isRolling}
            className={`flex-1 h-16 rounded-2xl flex flex-col items-center justify-center font-black border-2 transition-all ${
              selectedColor === 'black' 
                ? 'bg-gradient-to-br from-zinc-600 to-zinc-800 border-zinc-400 shadow-[0_0_30px_rgba(161,161,170,0.3)] scale-105' 
                : 'bg-zinc-700/30 border-zinc-700 opacity-60 hover:opacity-80'
            }`}
          >
            <span className="text-white text-xl">x2</span>
            <span className="text-zinc-300 text-[10px] uppercase">Чёрное</span>
          </motion.button>
        </div>

        <div className="bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-zinc-500 uppercase">Ставка</span>
            <span className="text-xs text-emerald-400">
              {selectedColor === 'green' ? 'x14' : selectedColor ? 'x2' : '-'}
            </span>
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
                  betAmount === amt ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {amt}
              </button>
            ))}
          </div>
        </div>

        <Button 
          fullWidth 
          onClick={playGame} 
          disabled={!selectedColor || isRolling || !user || user.balance < betAmount}
          variant="primary"
          className="py-4 text-lg bg-gradient-to-r from-red-600 to-rose-600"
        >
          {isRolling ? '🎨 КРУТИМ...' : '🎨 СТАВИТЬ'}
        </Button>
      </div>
    </div>
  );
};

export default ColorGame;
