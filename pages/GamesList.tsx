
import React, { useState, useMemo } from 'react';
import { AVAILABLE_GAMES } from '../constants';
import { Game } from '../types';
import { motion } from 'framer-motion';
import { 
    Search, 
    SlidersHorizontal, 
    X, 
    Play, 
    ChevronDown,
    Zap,
    CircleDashed,
    Dices,
    Palette,
    Gem,
    Coins,
    Ghost
} from 'lucide-react';
import BottomSheet from '../components/BottomSheet';
import Button from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';

const PROVIDERS = ['Все', 'ToonBet Originals', 'Pragmatic Play', 'Evolution', 'Play\'n GO'];
const CATEGORIES = ['Все', 'Slots', 'Live', 'Table', 'Originals'];

const GamesList: React.FC = () => {
  const navigate = useNavigate();
  
  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('Все');
  const [selectedCategory, setSelectedCategory] = useState('Все');
  const [showFilters, setShowFilters] = useState(false);
  
  // Preview Modal State
  const [previewGame, setPreviewGame] = useState<Game | null>(null);

  // Pagination
  const [visibleCount, setVisibleCount] = useState(8);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Filter Logic
  const filteredGames = useMemo(() => {
    return AVAILABLE_GAMES.filter(game => {
        const matchesSearch = game.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              game.provider.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesProvider = selectedProvider === 'Все' || game.provider === selectedProvider;
        const matchesCategory = selectedCategory === 'Все' || game.category === selectedCategory;
        
        return matchesSearch && matchesProvider && matchesCategory;
    });
  }, [searchTerm, selectedProvider, selectedCategory]);

  const loadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
        setVisibleCount(prev => prev + 8);
        setIsLoadingMore(false);
    }, 800);
  };

  const handleGameClick = (game: Game) => {
    setPreviewGame(game);
  };

  const launchGame = (game: Game) => {
    setPreviewGame(null);
    navigate(`/play/${game.id}`);
  };

  const activeFiltersCount = (selectedProvider !== 'Все' ? 1 : 0) + (selectedCategory !== 'Все' ? 1 : 0);

  return (
    <div className="pb-24 min-h-screen bg-[#050505]">
      
      {/* 1. CONTROL BAR (Sticky) */}
      <div className="sticky top-0 z-30 bg-[#050505]/95 backdrop-blur-xl border-b border-white/5 pb-2 pt-2">
         <div className="px-4 py-2 flex gap-2">
             <div className="relative flex-1 group">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-violet-400 transition-colors" size={18} />
                 <input 
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Поиск..."
                    className="w-full bg-[#121215] border border-white/10 rounded-xl py-3 pl-10 pr-10 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:bg-white/5 transition-all placeholder:text-zinc-600"
                 />
                 {searchTerm && (
                     <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
                        <X size={16} />
                     </button>
                 )}
             </div>

             <button 
                onClick={() => setShowFilters(true)}
                className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all ${activeFiltersCount > 0 ? 'bg-violet-500/20 border-violet-500 text-violet-400' : 'bg-[#121215] border-white/10 text-zinc-400'}`}
            >
                <div className="relative">
                    <SlidersHorizontal size={20} />
                    {activeFiltersCount > 0 && (
                        <span className="absolute -top-2 -right-2 w-4 h-4 bg-violet-500 rounded-full text-[9px] text-black font-bold flex items-center justify-center">
                            {activeFiltersCount}
                        </span>
                    )}
                </div>
             </button>
         </div>

         <div className="px-4 mt-1 overflow-x-auto hide-scrollbar flex gap-2">
             {CATEGORIES.map(cat => (
                 <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition-all ${
                        selectedCategory === cat 
                        ? 'bg-white text-black border-white shadow-[0_0_10px_rgba(255,255,255,0.3)]' 
                        : 'bg-[#121215] text-zinc-500 border-white/5 hover:border-white/20 hover:text-white'
                    }`}
                 >
                    {cat}
                 </button>
             ))}
         </div>

         {(activeFiltersCount > 0) && (
             <div className="px-4 mt-3 flex items-center gap-2 flex-wrap">
                 {selectedProvider !== 'Все' && (
                     <div className="bg-violet-500/10 border border-violet-500/30 text-violet-300 px-3 py-1 rounded-lg text-[10px] font-bold flex items-center gap-2">
                        {selectedProvider}
                        <button onClick={() => setSelectedProvider('Все')}><X size={12} /></button>
                     </div>
                 )}
                 <button onClick={() => { setSelectedProvider('Все'); setSelectedCategory('Все'); }} className="text-[10px] text-zinc-500 underline ml-auto">
                    Сбросить
                 </button>
             </div>
         )}
      </div>

      {/* 2. GAME GRID */}
      <div className="px-3 pt-4">
         <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
             {filteredGames.slice(0, visibleCount).map((game, index) => {
                 if (index === 6) {
                     return (
                         <React.Fragment key="promo-breaker">
                             <div className="col-span-2 md:col-span-4 h-32 rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-500 relative overflow-hidden flex items-center px-6 mb-3 border border-white/10 shadow-lg group cursor-pointer">
                                 <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
                                 <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-10">
                                     <Zap className="w-full h-full text-white" />
                                 </div>
                                 <div className="relative z-10 flex-1">
                                     <span className="bg-black/20 text-white text-[9px] font-black uppercase px-2 py-1 rounded mb-1 inline-block">Турнир</span>
                                     <h3 className="text-xl font-black text-white leading-none mb-1">Гонка на $50k</h3>
                                 </div>
                                 <div className="relative z-10">
                                     <button className="bg-white text-black font-bold text-xs px-4 py-2 rounded-full shadow-lg group-hover:scale-105 transition-transform">Участвовать</button>
                                 </div>
                             </div>
                             <GameCard game={game} onClick={() => handleGameClick(game)} />
                         </React.Fragment>
                     )
                 }
                 return <GameCard key={game.id} game={game} onClick={() => handleGameClick(game)} />
             })}
         </div>

         {filteredGames.length > visibleCount && (
             <div className="mt-8 mb-4 flex justify-center">
                 <button 
                    onClick={loadMore}
                    disabled={isLoadingMore}
                    className="bg-[#121215] border border-white/10 text-white font-bold py-3 px-8 rounded-full text-xs hover:bg-white/5 hover:border-white/20 transition-all flex items-center gap-2"
                 >
                    {isLoadingMore ? 'Загрузка...' : <>Показать еще <ChevronDown size={14} /></>}
                 </button>
             </div>
         )}
      </div>

      {/* FILTER SHEET */}
      <BottomSheet isOpen={showFilters} onClose={() => setShowFilters(false)} title="Фильтры">
          <div className="p-6 space-y-6">
              <div>
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Провайдеры</h4>
                  <div className="flex flex-wrap gap-2">
                      {PROVIDERS.map(p => (
                          <button
                            key={p}
                            onClick={() => setSelectedProvider(p)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                                selectedProvider === p 
                                ? 'bg-violet-500/20 border-violet-500 text-violet-300' 
                                : 'bg-[#121215] border-white/10 text-zinc-400'
                            }`}
                          >
                              {p}
                          </button>
                      ))}
                  </div>
              </div>
              <Button fullWidth onClick={() => setShowFilters(false)} variant="primary">
                  Показать {filteredGames.length} Игр
              </Button>
          </div>
      </BottomSheet>

      {/* PRE-LAUNCH MODAL (Game Preview) */}
      <BottomSheet isOpen={!!previewGame} onClose={() => setPreviewGame(null)} title="Об игре">
           {previewGame && (
               <div className="p-6 flex flex-col items-center">
                   <div className={`w-full aspect-video rounded-3xl bg-gradient-to-br ${previewGame.color} relative overflow-hidden shadow-2xl mb-6 group flex items-center justify-center`}>
                       <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-30 mix-blend-overlay" />
                       <motion.div 
                          className="text-9xl filter drop-shadow-2xl z-10"
                          style={{ filter: 'drop-shadow(0 0 0 6px white) drop-shadow(0 10px 20px rgba(0,0,0,0.5))' }}
                          animate={{ rotate: [0, 5, -5, 0] }}
                          transition={{ duration: 4, repeat: Infinity }}
                       >
                           {previewGame.image}
                       </motion.div>
                   </div>

                   <div className="w-full text-center mb-8">
                       <h2 className="text-3xl font-black text-white mb-1">{previewGame.name}</h2>
                       <p className="text-zinc-400 font-bold">{previewGame.provider}</p>
                       <div className="flex justify-center gap-4 mt-4">
                           <div className="bg-[#121215] px-4 py-2 rounded-xl border border-white/5">
                               <p className="text-[10px] text-zinc-500 font-bold uppercase">RTP</p>
                               <p className="text-emerald-400 font-bold">{previewGame.rtp || '96.5'}%</p>
                           </div>
                           <div className="bg-[#121215] px-4 py-2 rounded-xl border border-white/5">
                               <p className="text-[10px] text-zinc-500 font-bold uppercase">Волатильность</p>
                               <p className="text-amber-400 font-bold">Высокая</p>
                           </div>
                       </div>
                   </div>

                   <div className="w-full space-y-3">
                       <Button fullWidth variant="primary" onClick={() => launchGame(previewGame)} className="h-14 text-lg shadow-[0_0_30px_rgba(124,58,237,0.3)]">
                           <Play fill="currentColor" size={20} /> ИГРАТЬ
                       </Button>
                   </div>
               </div>
           )}
      </BottomSheet>
    </div>
  );
};

// Helper for icons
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

const GameCard: React.FC<{ game: Game; onClick: () => void }> = ({ game, onClick }) => {
    const BgIcon = getBgIcon(game.id);
    
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.96 }}
            onClick={onClick}
            className="group relative aspect-[4/5] rounded-[2rem] bg-[#121215] border border-white/5 overflow-hidden cursor-pointer shadow-lg hover:shadow-violet-900/20 transition-all"
        >
             {/* Background Gradient & Pattern */}
            <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-20 transition-opacity group-hover:opacity-30`} />
            <div className="absolute inset-0 opacity-10 flex flex-wrap gap-4 p-4 content-center justify-center rotate-12 scale-150">
                {Array.from({length: 6}).map((_, idx) => (
                    <BgIcon key={idx} size={40} strokeWidth={3} className="text-white" />
                ))}
            </div>

            {/* Content */}
            <div className="absolute inset-0 flex items-center justify-center text-7xl z-10">
                 <motion.div
                    whileHover={{ scale: 1.15, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300, damping: 10 }}
                    style={{
                        filter: 'drop-shadow(0 0 0 3px white) drop-shadow(0 4px 6px rgba(0,0,0,0.3))'
                    }}
                 >
                    {game.image}
                 </motion.div>
            </div>

            <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black via-black/90 to-transparent pt-8">
                <h4 className="text-white text-xs font-black leading-tight truncate drop-shadow-sm text-center uppercase">{game.name}</h4>
                <p className="text-[9px] text-zinc-500 font-bold truncate mt-0.5 text-center">{game.provider}</p>
            </div>
        </motion.div>
    );
};

export default GamesList;
