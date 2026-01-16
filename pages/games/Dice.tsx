import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Button from '../../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingDown, TrendingUp, Sparkles } from 'lucide-react';

const Dice: React.FC = () => {
  const { user, updateBalance, checkWin } = useApp();
  const [betAmount, setBetAmount] = useState(100);
  const [prediction, setPrediction] = useState<'LOW' | 'HIGH' | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [result, setResult] = useState<number>(1);
  const [win, setWin] = useState<boolean | null>(null);
  const [showResult, setShowResult] = useState(false);

  const roll = () => {
    if (!prediction || !user || user.balance < betAmount) return;
    
    setIsRolling(true);
    setWin(null);
    setShowResult(false);
    updateBalance(-betAmount);

    // Проверяем выигрыш с учетом luck
    const won = checkWin(50);
    
    // Генерируем результат СТРОГО на основе выигрыша
    let outcome: number;
    if (won) {
      // Выиграл - показываем то, что выбрал
      if (prediction === 'LOW') {
        outcome = Math.floor(Math.random() * 3) + 1; // 1-3
      } else {
        outcome = Math.floor(Math.random() * 3) + 4; // 4-6
      }
    } else {
      // Проиграл - показываем противоположное
      if (prediction === 'LOW') {
        outcome = Math.floor(Math.random() * 3) + 4; // 4-6
      } else {
        outcome = Math.floor(Math.random() * 3) + 1; // 1-3
      }
    }
    
    setTimeout(() => {
      setResult(outcome);
      setIsRolling(false);
      setWin(won);
      setShowResult(true);
      
      if (won) {
        updateBalance(betAmount * 1.96);
      }
      
      setTimeout(() => setShowResult(false), 2500);
    }, 2000);
  };

  const presetBets = [100, 500, 1000, 5000];

  return (
    <div className="flex flex-col h-full px-4 pt-4 pb-24 bg-gradient-to-b from-[#0a0a0f] to-[#12121a]">
      
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-black text-white mb-1">🎲 КОСТИ</h1>
        <p className="text-zinc-500 text-xs">Угадай больше или меньше</p>
      </div>

      {/* Dice Display */}
      <div className="flex-1 flex items-center justify-center relative">
        <div className="relative" style={{ perspective: '1000px' }}>
          {/* Glow Effect */}
          <div className={`absolute inset-0 rounded-3xl blur-3xl transition-colors duration-500 ${
            showResult ? (win ? 'bg-emerald-500/30' : 'bg-rose-500/30') : 'bg-violet-500/20'
          }`} />
          
          {/* 3D Dice */}
          <motion.div 
            className="w-32 h-32 relative"
            animate={isRolling ? { 
              rotateX: [0, 720, 1440], 
              rotateY: [0, 540, 1080],
              rotateZ: [0, 360, 720]
            } : {}}
            transition={{ duration: 2, ease: "easeInOut" }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {[1, 2, 3, 4, 5, 6].map(num => (
              <div
                key={num}
                className={`absolute w-32 h-32 rounded-2xl flex items-center justify-center shadow-2xl border-2 ${
                  showResult && result === num 
                    ? (win ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 border-emerald-300' : 'bg-gradient-to-br from-rose-400 to-rose-600 border-rose-300')
                    : 'bg-gradient-to-br from-white to-zinc-200 border-zinc-300'
                }`}
                style={{
                  transform: getFaceTransform(num),
                  backfaceVisibility: 'hidden'
                }}
              >
                <DiceFace num={num} />
              </div>
            ))}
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
              <div className={`px-8 py-4 rounded-2xl backdrop-blur-xl border-2 ${
                win 
                  ? 'bg-emerald-500/90 border-emerald-300 shadow-[0_0_60px_rgba(16,185,129,0.5)]' 
                  : 'bg-rose-500/90 border-rose-300 shadow-[0_0_60px_rgba(244,63,94,0.5)]'
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  {win && <Sparkles className="text-yellow-300" size={24} />}
                  <h3 className="text-2xl font-black text-white">
                    {win ? 'ПОБЕДА!' : 'МИМО'}
                  </h3>
                </div>
                <p className={`text-center font-bold ${win ? 'text-emerald-100' : 'text-rose-100'}`}>
                  {win ? `+${(betAmount * 1.96).toFixed(0)}₽` : 'Попробуй ещё!'}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        {/* Prediction Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setPrediction('LOW')}
            disabled={isRolling}
            className={`relative p-5 rounded-2xl border-2 transition-all overflow-hidden ${
              prediction === 'LOW' 
                ? 'bg-gradient-to-br from-blue-600 to-blue-800 border-blue-400 shadow-[0_0_30px_rgba(59,130,246,0.4)]' 
                : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <TrendingDown size={28} className={prediction === 'LOW' ? 'text-white' : 'text-blue-400'} />
              <span className="text-2xl font-black text-white">1-3</span>
              <span className="text-[10px] font-bold uppercase text-blue-300">Меньше</span>
            </div>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setPrediction('HIGH')}
            disabled={isRolling}
            className={`relative p-5 rounded-2xl border-2 transition-all overflow-hidden ${
              prediction === 'HIGH' 
                ? 'bg-gradient-to-br from-rose-600 to-rose-800 border-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.4)]' 
                : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <TrendingUp size={28} className={prediction === 'HIGH' ? 'text-white' : 'text-rose-400'} />
              <span className="text-2xl font-black text-white">4-6</span>
              <span className="text-[10px] font-bold uppercase text-rose-300">Больше</span>
            </div>
          </motion.button>
        </div>

        {/* Bet Amount */}
        <div className="bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-zinc-500 uppercase">Ставка</span>
            <span className="text-xs text-violet-400">x1.96</span>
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
                    ? 'bg-violet-600 text-white' 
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
          onClick={roll} 
          disabled={!prediction || isRolling || !user || user.balance < betAmount}
          variant="primary"
          className="py-4 text-lg"
        >
          {isRolling ? '🎲 БРОСАЕМ...' : '🎲 БРОСИТЬ'}
        </Button>
      </div>
    </div>
  );
};

const getFaceTransform = (num: number) => {
  const transforms: Record<number, string> = {
    1: 'rotateY(0deg) translateZ(64px)',
    6: 'rotateY(180deg) translateZ(64px)',
    2: 'rotateX(90deg) translateZ(64px)',
    5: 'rotateX(-90deg) translateZ(64px)',
    3: 'rotateY(90deg) translateZ(64px)',
    4: 'rotateY(-90deg) translateZ(64px)',
  };
  return transforms[num] || '';
};

const DiceFace: React.FC<{ num: number }> = ({ num }) => {
  const dotPositions: Record<number, string[]> = {
    1: ['center'],
    2: ['top-left', 'bottom-right'],
    3: ['top-left', 'center', 'bottom-right'],
    4: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
    5: ['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right'],
    6: ['top-left', 'top-right', 'mid-left', 'mid-right', 'bottom-left', 'bottom-right']
  };

  const getPosition = (pos: string) => {
    const positions: Record<string, string> = {
      'center': 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
      'top-left': 'top-5 left-5',
      'top-right': 'top-5 right-5',
      'bottom-left': 'bottom-5 left-5',
      'bottom-right': 'bottom-5 right-5',
      'mid-left': 'top-1/2 left-5 -translate-y-1/2',
      'mid-right': 'top-1/2 right-5 -translate-y-1/2',
    };
    return positions[pos] || '';
  };

  return (
    <div className="w-full h-full relative">
      {dotPositions[num]?.map((pos, i) => (
        <div 
          key={i} 
          className={`absolute w-5 h-5 bg-zinc-800 rounded-full shadow-inner ${getPosition(pos)}`} 
        />
      ))}
    </div>
  );
};

export default Dice;
