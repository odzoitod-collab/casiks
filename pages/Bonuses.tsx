
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Button from '../components/ui/Button';
import { Gift, Trophy, Lock, Star, Sparkles, Box, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CHESTS = [
    { id: 1, type: 'Wooden', color: 'bg-amber-700', border: 'border-amber-900', reward: '10 FS' },
    { id: 2, type: 'Silver', color: 'bg-slate-400', border: 'border-slate-600', reward: '$5' },
    { id: 3, type: 'Gold', color: 'bg-yellow-400', border: 'border-yellow-600', reward: '$50', glow: true },
];

const Bonuses: React.FC = () => {
    const { user } = useApp();
    const [showError, setShowError] = useState(false);

    const handleInteraction = () => {
        setShowError(true);
        setTimeout(() => setShowError(false), 2500);
    };

    return (
        <div className="pb-24 pt-6 px-4 space-y-10 relative" onClick={handleInteraction}>
            
            {/* Error Toast */}
            <AnimatePresence>
                {showError && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="fixed top-6 left-4 right-4 z-[70] bg-rose-600 text-white p-4 rounded-xl shadow-2xl border-2 border-rose-400 flex items-center justify-center gap-3"
                    >
                        <AlertCircle size={24} className="text-white" />
                        <span className="font-bold text-sm text-center">Бонусы доступны после первого вывода.</span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <div className="flex items-center justify-between opacity-50 pointer-events-none">
                <h1 className="text-3xl font-black text-white italic drop-shadow-lg">Зона Лута</h1>
                <div className="bg-violet-600 px-3 py-1.5 rounded-xl border-b-4 border-violet-800 shadow-lg flex items-center gap-2">
                    <Star size={16} className="text-yellow-300 fill-yellow-300" />
                    <span className="font-black text-white">{user.vipLevel * 450} XP</span>
                </div>
            </div>

            {/* Daily Chests */}
            <div>
                <h3 className="text-lg font-black text-violet-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Gift className="text-violet-400" /> Ежедневный Лут
                </h3>
                
                <div className="flex justify-center gap-4">
                    {CHESTS.map((chest) => (
                        <div key={chest.id} className="relative group grayscale">
                            <button
                                className={`w-24 h-24 rounded-2xl border-b-8 shadow-xl flex items-center justify-center relative z-10 ${chest.color} ${chest.border} cursor-not-allowed`}
                            >
                                <div className="relative">
                                    <Box size={36} className="text-white drop-shadow-md relative z-10" strokeWidth={3} />
                                    <div className="absolute top-0 right-0 -mt-2 -mr-2 bg-black/60 rounded-full p-1">
                                        <Lock size={12} className="text-white" />
                                    </div>
                                </div>
                            </button>
                            
                            {/* Platform Shadow */}
                            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-16 h-4 bg-black/40 rounded-full blur-sm z-0" />
                        </div>
                    ))}
                </div>
            </div>

            {/* VIP Roadmap */}
            <div>
                 <h3 className="text-lg font-black text-violet-300 uppercase tracking-wider mb-6 flex items-center gap-2">
                    <Trophy className="text-yellow-400" /> Путь VIP
                </h3>
                
                <div className="relative py-4 pl-8 border-l-4 border-dashed border-violet-500/30 ml-4 space-y-12 grayscale opacity-70">
                    
                    {/* Current Level */}
                    <div className="relative">
                        <div className="absolute -left-[42px] top-0 w-12 h-12 bg-violet-600 rounded-full border-4 border-[#1a0b2e] flex items-center justify-center shadow-[0_0_20px_#7c3aed] z-10">
                            <Lock size={16} />
                        </div>
                        <div className="clay-card p-4 bg-violet-600/20 border-violet-500/50">
                            <h4 className="font-black text-xl text-white">Золото</h4>
                            <p className="text-xs text-violet-200 mb-2">Закрыто</p>
                            <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden border border-white/10">
                                <div className="h-full w-[45%] bg-zinc-600" />
                            </div>
                        </div>
                    </div>

                    {/* Next Level */}
                    <div className="relative opacity-50">
                         <div className="absolute -left-[42px] top-0 w-12 h-12 bg-zinc-700 rounded-full border-4 border-[#1a0b2e] flex items-center justify-center z-10">
                            <Lock size={16} />
                        </div>
                        <div className="clay-card p-4 bg-zinc-800/50">
                            <h4 className="font-black text-xl text-white">Платина</h4>
                            <p className="text-xs text-zinc-400">Открыть на 1000 XP</p>
                        </div>
                    </div>

                </div>
            </div>

        </div>
    );
};

export default Bonuses;
