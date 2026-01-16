
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ADS, AVAILABLE_GAMES } from '../constants';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
    Bell, 
    Plus, 
    Play,
    Zap,
    CircleDashed,
    Dices,
    Palette,
    Gem,
    Coins,
    Ghost,
    Loader2
} from 'lucide-react';

const Home: React.FC = () => {
  const { user, isLoading } = useApp();
  const navigate = useNavigate();
  const [jackpot] = useState(8450123.00);

  // Helper to get background icon pattern
  const getBgIcon = (gameId: string) => {
    switch (true) {
        case gameId.includes('wheel'): return CircleDashed;
        case gameId.includes('dice'): return Dices;
        case gameId.includes('color'): return Palette;
        case gameId.includes('slots'): return Zap;
        case gameId.includes('mines'): return Gem;
        case gameId.includes('coin'): return Coins;
        default: return Ghost;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-10 h-10 animate-spin text-violet-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen text-zinc-500">
        Ошибка загрузки
      </div>
    );
  }

  return (
    <div className="pb-20 relative">
      {/* 1. HUD Header */}
      <div className="sticky top-0 z-40 bg-[#1a0b2e]/90 backdrop-blur-xl border-b border-white/5 px-4 py-3 flex justify-between items-center shadow-lg">
         <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 p-0.5 shadow-lg">
                 <img src={user.photoUrl} alt="Avatar" className="w-full h-full rounded-full object-cover border-2 border-white/20" />
             </div>
             <div>
                 <p className="text-[10px] font-black text-violet-300 uppercase tracking-wider leading-none mb-0.5">С возвращением</p>
                 <p className="text-sm font-black text-white leading-none">{user.firstName}</p>
             </div>
         </div>

         <div className="flex items-center gap-2">
             <div className="clay-card px-3 py-1.5 flex items-center gap-2 bg-black/20 border-white/10">
                 <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
                 <span className="font-mono font-bold text-sm">{user.balance.toLocaleString()}₽</span>
             </div>
             <button className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center active:scale-95 transition-transform relative">
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border border-[#1a0b2e]" />
             </button>
         </div>
      </div>

      {/* 2. Mascot Banner */}
      <div className="mt-6 px-4 mb-8">
          <div className="clay-card p-6 bg-gradient-to-r from-violet-600 to-fuchsia-700 relative overflow-visible group">
              <div className="relative z-10 max-w-[65%]">
                  <span className="bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-black text-white uppercase mb-2 inline-block border border-white/20">Ежедневный бонус</span>
                  <h2 className="text-2xl font-black text-white italic leading-tight mb-3 drop-shadow-md">Забери свой сундук!</h2>
                  <button onClick={() => navigate('/bonuses')} className="bg-white text-violet-900 font-black text-xs px-4 py-3 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all">
                      ОТКРЫТЬ
                  </button>
              </div>
              
              {/* Floating 3D Element (Mascot Placeholder) */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="absolute -right-2 -top-6 w-32 h-32"
              >
                  <div className="w-full h-full text-8xl filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)] transform rotate-12">🤖</div>
              </motion.div>
          </div>
      </div>

      {/* 3. Global Jackpot */}
      <div className="px-4 mb-8">
          <div className="bg-black/30 rounded-2xl p-4 border border-white/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-transparent" />
              <div className="relative flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">Мега Джекпот</p>
                    <p className="text-2xl font-black text-white tracking-tight drop-shadow-[0_2px_0_rgba(0,0,0,0.5)]">
                        {jackpot.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}₽
                    </p>
                  </div>
                  <Zap className="text-amber-400 animate-pulse" fill="currentColor" size={24} />
              </div>
          </div>
      </div>

      {/* 4. Game Grid (Stickers) */}
      <div className="px-4">
          <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-5 bg-fuchsia-500 rounded-full shadow-[0_0_10px_#d946ef]" />
              <h3 className="text-xl font-black text-white italic">Популярные игры</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {AVAILABLE_GAMES.map((game, i) => {
                const BgIcon = getBgIcon(game.id);
                return (
                    <motion.div 
                        key={i}
                        whileTap={{ scale: 0.95 }}
                        className="aspect-[4/5] rounded-[2rem] relative group cursor-pointer overflow-hidden shadow-lg border border-white/5"
                        onClick={() => navigate(`/play/${game.id}`)}
                    >
                        {/* Background Gradient & Pattern */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-20`} />
                        <div className="absolute inset-0 opacity-10 flex flex-wrap gap-4 p-4 content-center justify-center rotate-12 scale-150">
                            {Array.from({length: 6}).map((_, idx) => (
                                <BgIcon key={idx} size={40} strokeWidth={3} className="text-white" />
                            ))}
                        </div>

                        {/* Glass Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-black/40" />

                        {/* Sticker Content */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                             <motion.div
                                animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }}
                                className="text-7xl filter drop-shadow-[0_5px_5px_rgba(0,0,0,0.4)]"
                                style={{
                                    filter: 'drop-shadow(0 0 0 4px white) drop-shadow(0 4px 6px rgba(0,0,0,0.3))' // White sticker border effect
                                }}
                             >
                                 {game.image}
                             </motion.div>
                        </div>
                        
                        {/* Label */}
                        <div className="absolute bottom-0 inset-x-0 p-4 pb-4 bg-gradient-to-t from-black/80 to-transparent">
                            <p className="text-center font-black text-white text-sm uppercase tracking-wide drop-shadow-md">{game.name}</p>
                        </div>

                        {/* Play Overlay */}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-[0_0_20px_white] scale-0 group-hover:scale-100 transition-transform duration-300">
                                <Play size={24} className="text-black ml-1" fill="currentColor" />
                            </div>
                        </div>
                    </motion.div>
                );
            })}
          </div>
      </div>
    </div>
  );
};

export default Home;
