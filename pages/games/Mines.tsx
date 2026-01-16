import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Button from '../../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Bomb, Gem, Sparkles } from 'lucide-react';

const GRID_SIZE = 25;

const Mines: React.FC = () => {
  const { user, updateBalance, checkWin } = useApp();
  const [minesCount, setMinesCount] = useState(3);
  const [betAmount, setBetAmount] = useState(100);
  const [isPlaying, setIsPlaying] = useState(false);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [mineLocations, setMineLocations] = useState<number[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [winMultiplier, setWinMultiplier] = useState(1.0);
  const [showWin, setShowWin] = useState(false);

  const startGame = () => {
    if (!user || user.balance < betAmount) return;
    
    updateBalance(-betAmount);
    setIsPlaying(true);
    setRevealed([]);
    setGameOver(false);
    setShowWin(false);
    setWinMultiplier(1.0);
    
    // НЕ генерируем мины заранее - они будут определяться динамически через checkWin
    setMineLocations([]);
  };

  const cashout = () => {
    if (!isPlaying || gameOver) return;
    const winAmount = betAmount * winMultiplier;
    updateBalance(winAmount);
    setIsPlaying(false);
    setShowWin(true);
    setRevealed(Array.from({ length: GRID_SIZE }, (_, i) => i));
    setTimeout(() => setShowWin(false), 3000);
  };

  const clickCell = (index: number) => {
    if (!isPlaying || gameOver || revealed.includes(index)) return;

    // Проверяем выигрыш с учетом luck
    // Базовый шанс зависит от оставшихся безопасных клеток
    const safeChance = ((GRID_SIZE - minesCount - revealed.length) / (GRID_SIZE - revealed.length)) * 100;
    const isSafe = checkWin(safeChance);
    
    // Если checkWin вернул false - это мина, если true - безопасно
    if (!isSafe) {
      // Проиграл - эта клетка становится миной
      const newMines = [...mineLocations, index];
      setMineLocations(newMines);
      setGameOver(true);
      setRevealed(Array.from({ length: GRID_SIZE }, (_, i) => i));
      setIsPlaying(false);
    } else {
      // Выиграл - безопасная клетка
      const newRevealed = [...revealed, index];
      setRevealed(newRevealed);
      
      const newMult = winMultiplier * (1 + (minesCount / (25 - minesCount)) * 0.8);
      setWinMultiplier(newMult);

      if (newRevealed.length === GRID_SIZE - minesCount) {
        cashout();
      }
    }
  };

  const presetBets = [100, 500, 1000, 5000];

  return (
    <div className="flex flex-col h-full px-4 pt-4 pb-24 bg-gradient-to-b from-[#0a0a0f] to-[#12121a] relative">
      
      {/* Header */}
      <div className="text-center mb-4">
        <h1 className="text-2xl font-black text-white mb-1">💣 МИНЫ</h1>
        <p className="text-zinc-500 text-xs">Найди все алмазы, избегай мин</p>
      </div>

      {/* Stats Bar */}
      <div className="flex justify-between items-center bg-zinc-900/80 p-3 rounded-2xl mb-4 border border-zinc-800">
        <div>
          <p className="text-[10px] text-zinc-500 font-bold uppercase">Множитель</p>
          <p className={`font-mono font-bold text-lg ${gameOver ? 'text-rose-500' : 'text-emerald-400'}`}>
            x{winMultiplier.toFixed(2)}
          </p>
        </div>
        <div className="h-8 w-px bg-zinc-800" />
        <div>
          <p className="text-[10px] text-zinc-500 font-bold uppercase">Найдено</p>
          <p className="font-mono font-bold text-lg text-white">
            {revealed.filter(i => !mineLocations.includes(i)).length}/{GRID_SIZE - minesCount}
          </p>
        </div>
        <div className="h-8 w-px bg-zinc-800" />
        <div className="text-right">
          <p className="text-[10px] text-zinc-500 font-bold uppercase">Выигрыш</p>
          <p className="font-mono font-bold text-lg text-amber-400">
            {(betAmount * winMultiplier).toFixed(0)}₽
          </p>
        </div>
      </div>

      {/* Game Grid */}
      <div className="flex-1 flex items-center justify-center">
        <div className="grid grid-cols-5 gap-2 w-full max-w-xs">
          {Array.from({ length: GRID_SIZE }).map((_, i) => {
            const isRevealed = revealed.includes(i);
            const isMine = mineLocations.includes(i);

            return (
              <motion.button
                key={i}
                whileTap={{ scale: 0.9 }}
                onClick={() => clickCell(i)}
                disabled={!isPlaying || isRevealed}
                className={`aspect-square rounded-xl relative overflow-hidden flex items-center justify-center transition-all border-2 ${
                  isRevealed 
                    ? isMine 
                      ? 'bg-gradient-to-br from-rose-600 to-rose-800 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.4)]' 
                      : 'bg-gradient-to-br from-emerald-600 to-emerald-800 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                    : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                <AnimatePresence>
                  {isRevealed && (
                    <motion.div 
                      initial={{ scale: 0, rotate: -180 }} 
                      animate={{ scale: 1, rotate: 0 }}
                      className="text-2xl"
                    >
                      {isMine ? (
                        <Bomb className="text-rose-200" size={24} />
                      ) : (
                        <Gem className="text-emerald-200" size={24} />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
                {!isRevealed && !gameOver && isPlaying && (
                  <div className="w-3 h-3 rounded-full bg-zinc-700" />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Win Overlay */}
      <AnimatePresence>
        {showWin && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <div className="bg-emerald-500/90 backdrop-blur-xl px-10 py-6 rounded-3xl border-2 border-emerald-300 shadow-[0_0_80px_rgba(16,185,129,0.5)]">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Sparkles className="text-yellow-300" size={28} />
                <h3 className="text-3xl font-black text-white">ПОБЕДА!</h3>
                <Sparkles className="text-yellow-300" size={28} />
              </div>
              <p className="text-center text-2xl font-black text-emerald-100">
                +{(betAmount * winMultiplier).toFixed(0)}₽
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Over Overlay */}
      <AnimatePresence>
        {gameOver && !showWin && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40"
          >
            <div className="bg-rose-500/90 backdrop-blur-xl px-8 py-4 rounded-2xl border-2 border-rose-400 shadow-[0_0_40px_rgba(244,63,94,0.5)]">
              <p className="text-white font-black text-xl uppercase">💥 БУМ!</p>
              <p className="text-rose-100 text-sm mt-1">Попробуй ещё раз</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="space-y-4 mt-4">
        {!isPlaying ? (
          <>
            {/* Settings */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-zinc-900/80 p-3 rounded-2xl border border-zinc-800">
                <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-2">Ставка</label>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setBetAmount(Math.max(10, betAmount - 100))}
                    className="w-8 h-8 bg-zinc-800 rounded-lg text-zinc-400 font-bold hover:bg-zinc-700"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-mono font-bold text-white">{betAmount}₽</span>
                  <button 
                    onClick={() => setBetAmount(betAmount + 100)}
                    className="w-8 h-8 bg-zinc-800 rounded-lg text-zinc-400 font-bold hover:bg-zinc-700"
                  >
                    +
                  </button>
                </div>
              </div>
              
              <div className="bg-zinc-900/80 p-3 rounded-2xl border border-zinc-800">
                <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-2">Мины</label>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setMinesCount(Math.max(1, minesCount - 1))}
                    className="w-8 h-8 bg-zinc-800 rounded-lg text-zinc-400 font-bold hover:bg-zinc-700"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-mono font-bold text-white">{minesCount}</span>
                  <button 
                    onClick={() => setMinesCount(Math.min(24, minesCount + 1))}
                    className="w-8 h-8 bg-zinc-800 rounded-lg text-zinc-400 font-bold hover:bg-zinc-700"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Preset Bets */}
            <div className="flex gap-2">
              {presetBets.map(amt => (
                <button
                  key={amt}
                  onClick={() => setBetAmount(amt)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                    betAmount === amt 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                  }`}
                >
                  {amt}
                </button>
              ))}
            </div>

            <Button 
              fullWidth 
              onClick={startGame} 
              disabled={!user || user.balance < betAmount}
              variant="primary"
              className="py-4 text-lg bg-gradient-to-r from-emerald-600 to-teal-600"
            >
              💣 ИГРАТЬ
            </Button>
          </>
        ) : (
          <div className="flex gap-3">
            <Button 
              onClick={() => { 
                setIsPlaying(false); 
                setRevealed(Array.from({ length: GRID_SIZE }, (_, i) => i)); 
                setGameOver(true); 
              }} 
              variant="ghost"
              className="flex-1"
            >
              Сдаться
            </Button>
            <Button 
              onClick={cashout} 
              variant="primary"
              className="flex-[2] bg-gradient-to-r from-emerald-600 to-teal-600"
              disabled={revealed.length === 0}
            >
              💰 Забрать {(betAmount * winMultiplier).toFixed(0)}₽
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Mines;
