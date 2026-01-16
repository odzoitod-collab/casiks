import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import Button from '../../components/ui/Button';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import { ChevronDown, Sparkles } from 'lucide-react';

const SEGMENTS = [
  { label: '0x', value: 0, color: '#18181b' },
  { label: '1.5x', value: 1.5, color: '#7c3aed' },
  { label: '0.5x', value: 0.5, color: '#27272a' },
  { label: '2x', value: 2, color: '#0891b2' },
  { label: '0x', value: 0, color: '#18181b' },
  { label: '3x', value: 3, color: '#db2777' },
  { label: '0.5x', value: 0.5, color: '#27272a' },
  { label: '1.2x', value: 1.2, color: '#7c3aed' },
  { label: '0x', value: 0, color: '#18181b' },
  { label: '5x', value: 5, color: '#f59e0b' },
  { label: '0.5x', value: 0.5, color: '#27272a' },
  { label: '2x', value: 2, color: '#0891b2' },
];

const SEGMENT_ANGLE = 360 / SEGMENTS.length;

const Wheel: React.FC = () => {
  const { user, updateBalance, checkWin } = useApp();
  const [betAmount, setBetAmount] = useState(100);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winAmount, setWinAmount] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isWin, setIsWin] = useState(false);
  
  const controls = useAnimation();
  const rotationRef = useRef(0);

  const spinWheel = async () => {
    if (!user || user.balance < betAmount) return;
    
    setIsSpinning(true);
    setWinAmount(null);
    setShowResult(false);
    updateBalance(-betAmount);

    // Проверяем выигрыш с учетом luck (базовый шанс 55%)
    const won = checkWin(55);
    
    let segmentIndex: number;
    if (won) {
      // Выиграл - выбираем сегмент с множителем > 1
      const winningIndices = SEGMENTS.map((s, i) => s.value > 1 ? i : -1).filter(i => i >= 0);
      segmentIndex = winningIndices[Math.floor(Math.random() * winningIndices.length)];
    } else {
      // Проиграл - выбираем сегмент с множителем <= 1
      const losingIndices = SEGMENTS.map((s, i) => s.value <= 1 ? i : -1).filter(i => i >= 0);
      segmentIndex = losingIndices[Math.floor(Math.random() * losingIndices.length)];
    }
    
    const targetSegmentAngle = segmentIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
    const spins = 1800 + 360 * 3;
    const targetRotation = rotationRef.current + spins + (360 - targetSegmentAngle);
    
    await controls.start({
      rotate: targetRotation,
      transition: { duration: 5, ease: [0.15, 0, 0.05, 1] }
    });

    rotationRef.current = targetRotation;

    const segment = SEGMENTS[segmentIndex];
    const win = betAmount * segment.value;
    
    setIsWin(win > betAmount);
    setWinAmount(win);
    setShowResult(true);
    
    if (win > 0) {
      updateBalance(win);
    }
    
    setIsSpinning(false);
    setTimeout(() => setShowResult(false), 3000);
  };

  const presetBets = [100, 500, 1000, 5000];

  return (
    <div className="flex flex-col h-full px-4 pt-4 pb-24 bg-gradient-to-b from-[#0a0a0f] to-[#12121a] relative overflow-hidden">
      
      {/* Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-fuchsia-600/10 rounded-full blur-[120px]" />
      
      {/* Header */}
      <div className="text-center mb-4 relative z-10">
        <h1 className="text-2xl font-black text-white mb-1">🎡 КОЛЕСО</h1>
        <p className="text-zinc-500 text-xs">Крути и выигрывай до x5</p>
      </div>

      {/* Wheel Container */}
      <div className="flex-1 flex items-center justify-center relative z-10">
        <div className="relative">
          {/* Ticker/Pointer */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-30">
            <motion.div 
              animate={isSpinning ? { rotate: [-5, 5, -5] } : { rotate: 0 }}
              transition={{ repeat: isSpinning ? Infinity : 0, duration: 0.1 }}
            >
              <ChevronDown 
                size={48} 
                className="text-amber-400 drop-shadow-[0_0_20px_rgba(251,191,36,0.8)]" 
                strokeWidth={4}
                fill="currentColor"
              />
            </motion.div>
          </div>

          {/* Wheel */}
          <div className="w-72 h-72 rounded-full bg-zinc-900 shadow-2xl relative border-4 border-zinc-800 overflow-hidden">
            <motion.div 
              className="w-full h-full relative" 
              animate={controls} 
              initial={{ rotate: 0 }}
            >
              {SEGMENTS.map((seg, i) => (
                <div 
                  key={i}
                  className="absolute w-full h-full"
                  style={{ transform: `rotate(${i * SEGMENT_ANGLE}deg)` }}
                >
                  <div 
                    className="absolute w-full h-full origin-center"
                    style={{ 
                      background: `conic-gradient(from -${SEGMENT_ANGLE/2}deg at 50% 50%, ${seg.color} 0deg, ${seg.color} ${SEGMENT_ANGLE}deg, transparent ${SEGMENT_ANGLE}deg)`,
                      clipPath: 'circle(50% at 50% 50%)'
                    }}
                  />
                  <div 
                    className="absolute left-1/2 top-6 -translate-x-1/2"
                    style={{ transform: `rotate(${SEGMENT_ANGLE/2}deg)` }}
                  >
                    <span className={`block font-black text-sm drop-shadow-lg ${
                      seg.value >= 3 ? 'text-amber-300' : seg.value > 1 ? 'text-white' : 'text-zinc-500'
                    }`}>
                      {seg.label}
                    </span>
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Center Hub */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-gradient-to-br from-zinc-700 to-zinc-900 rounded-full shadow-xl z-20 flex items-center justify-center border-4 border-zinc-600">
              <div className={`w-12 h-12 rounded-full bg-zinc-950 flex items-center justify-center ${isSpinning ? 'animate-pulse' : ''}`}>
                <span className="text-2xl">🎡</span>
              </div>
            </div>
          </div>

          {/* Outer Ring Decoration */}
          <div className="absolute inset-0 rounded-full border-8 border-zinc-800/50 pointer-events-none" />
        </div>
      </div>

      {/* Result Overlay */}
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
                : winAmount === 0 
                  ? 'bg-rose-500/90 border-rose-300 shadow-[0_0_60px_rgba(244,63,94,0.6)]'
                  : 'bg-zinc-700/90 border-zinc-500 shadow-[0_0_40px_rgba(0,0,0,0.5)]'
            }`}>
              {isWin && (
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Sparkles className="text-yellow-300" size={24} />
                  <span className="text-white font-black text-xl">ПОБЕДА!</span>
                  <Sparkles className="text-yellow-300" size={24} />
                </div>
              )}
              <p className={`text-center text-3xl font-black ${
                isWin ? 'text-white' : winAmount === 0 ? 'text-rose-100' : 'text-zinc-200'
              }`}>
                {winAmount === 0 ? 'Мимо!' : `+${winAmount?.toFixed(0)}₽`}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="space-y-4 relative z-10">
        {/* Bet Amount */}
        <div className="bg-zinc-900/80 p-4 rounded-2xl border border-zinc-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-zinc-500 uppercase">Ставка</span>
            <span className="text-xs text-fuchsia-400">До x5</span>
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
                    ? 'bg-fuchsia-600 text-white' 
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
          onClick={spinWheel} 
          disabled={isSpinning || !user || user.balance < betAmount}
          variant="primary"
          className="py-4 text-lg bg-gradient-to-r from-fuchsia-600 to-pink-600"
        >
          {isSpinning ? '🎡 КРУТИМ...' : '🎡 КРУТИТЬ'}
        </Button>
      </div>
    </div>
  );
};

export default Wheel;
