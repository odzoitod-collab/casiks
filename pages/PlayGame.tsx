
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { AVAILABLE_GAMES } from '../constants';
import { GameType } from '../types';
import Slots from './games/Slots';
import Wheel from './games/Wheel';
import ColorGame from './games/ColorGame';
import CoinFlip from './games/CoinFlip';
import Mines from './games/Mines';
import Dice from './games/Dice';

const PlayGame: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();

  // Find game definition based on type or ID
  // In a real app, gameId would be a unique slug. 
  // Here we map IDs in constants roughly to types, but let's look up by GameType for our core games
  const gameInfo = AVAILABLE_GAMES.find(g => g.id === gameId) || AVAILABLE_GAMES.find(g => g.type === gameId);

  const renderGame = () => {
    // We match by gameId (which matches GameType in our constants mostly)
    switch (gameId) {
        case GameType.SLOTS: return <Slots />;
        case GameType.WHEEL: return <Wheel />;
        case GameType.COLOR: return <ColorGame />;
        case GameType.COIN: return <CoinFlip />;
        case GameType.MINES: return <Mines />;
        case GameType.DICE: return <Dice />;
        // Fallback for duplicates/mocks that map to logic
        case 'slot_2': case 'slot_3': case 'slot_4': case 'slot_5': return <Slots />; 
        default: return <div className="text-center p-10 text-zinc-500">Игра в разработке</div>;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#050505]">
        {/* Compact Game Header */}
        <div className="h-14 flex items-center justify-between px-4 bg-[#1a0b2e] border-b border-white/10 z-50">
            <button 
                onClick={() => navigate(-1)} 
                className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors"
            >
                <ChevronLeft size={24} strokeWidth={3} />
            </button>
            <span className="font-black text-white uppercase tracking-wider text-sm">
                {gameInfo?.name || 'Игровая комната'}
            </span>
            <div className="w-8" /> {/* Spacer for centering */}
        </div>

        {/* Game Area - Full Height */}
        <div className="flex-1 relative overflow-hidden bg-gradient-to-b from-[#1a0b2e] to-[#000]">
            {/* Background Texture */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay pointer-events-none" />
            
            {renderGame()}
        </div>
    </div>
  );
};

export default PlayGame;
