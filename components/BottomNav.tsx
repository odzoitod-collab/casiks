
import React from 'react';
import { Home, Search, Wallet, Gift, User, Plus } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: Home, label: 'Главная', path: '/' },
    { icon: Search, label: 'Игры', path: '/games' },
    { icon: Plus, label: 'Депозит', path: '/wallet', isCentral: true },
    { icon: Gift, label: 'Бонусы', path: '/bonuses' },
    { icon: User, label: 'Профиль', path: '/profile' },
  ];

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 hide-on-keyboard">
        {/* Floating Dock Container */}
        <div className="clay-card bg-[#2e1065]/90 h-16 px-2 flex justify-between items-center relative shadow-2xl shadow-black/50">
            
            {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            
            if (item.isCentral) {
                return (
                    <div key={item.label} className="relative -top-8 group">
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9, y: 5 }}
                            onClick={() => navigate(item.path)}
                            className="w-16 h-16 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 flex items-center justify-center shadow-[0_10px_0_#065f46,0_15px_20px_rgba(0,0,0,0.4)] border-2 border-emerald-300 relative z-20"
                        >
                            <Plus size={36} className="text-emerald-950 drop-shadow-sm" strokeWidth={4} />
                            
                            {/* Shiny Reflection */}
                            <div className="absolute top-1 left-1 right-1 h-1/2 bg-gradient-to-b from-white/40 to-transparent rounded-t-xl" />
                        </motion.button>
                        
                        {/* Shadow underneath */}
                        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-12 h-4 bg-black/30 rounded-full blur-md" />
                    </div>
                );
            }

            return (
                <motion.button
                    key={item.label}
                    onClick={() => navigate(item.path)}
                    whileTap={{ scale: 0.8 }}
                    className={`flex flex-col items-center justify-center w-14 h-full relative ${
                        isActive ? 'text-white' : 'text-violet-300/50'
                    }`}
                >
                    <motion.div
                        animate={isActive ? { 
                            scale: [1, 1.2, 0.9, 1.1, 1],
                            rotate: [0, -10, 10, -5, 5, 0]
                        } : {}}
                        transition={{ duration: 0.5 }}
                        className={`relative p-1.5 rounded-xl transition-all ${isActive ? 'bg-violet-500 shadow-lg shadow-violet-500/40' : ''}`}
                    >
                        <item.icon 
                            size={20} 
                            strokeWidth={3}
                            className={isActive ? "text-white" : ""}
                        />
                    </motion.div>
                    <span className={`text-[9px] mt-0.5 font-bold ${isActive ? 'text-white' : 'text-violet-300/50'}`}>
                        {item.label}
                    </span>
                </motion.button>
            );
            })}
        </div>
    </div>
  );
};

export default BottomNav;
