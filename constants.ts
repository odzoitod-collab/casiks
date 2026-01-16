
import { Game, GameType } from './types';

// Updated list with Stickers (Emojis) instead of URLs
export const AVAILABLE_GAMES: Game[] = [
  {
    id: GameType.WHEEL,
    type: GameType.WHEEL,
    name: 'Cyber Колесо',
    provider: 'ToonBet Originals',
    description: 'Крути и выигрывай x50',
    image: '🎡', // Sticker
    color: 'from-violet-500 to-fuchsia-600',
    isHot: true,
    rtp: 99.0,
    category: 'Originals'
  },
  {
    id: GameType.DICE,
    type: GameType.DICE,
    name: 'Toon Кубики',
    provider: 'ToonBet Originals',
    description: 'Бросай 3D куб',
    image: '🎲', // Sticker
    color: 'from-blue-500 to-cyan-500',
    isNew: true,
    rtp: 98.0,
    category: 'Originals'
  },
  {
    id: GameType.COLOR,
    type: GameType.COLOR,
    name: 'Color Рулетка',
    provider: 'ToonBet Originals',
    description: 'Красное, Черное или Зеленое',
    image: '🎨', // Sticker
    color: 'from-rose-500 to-red-600',
    rtp: 97.0,
    category: 'Table'
  },
  {
    id: GameType.SLOTS,
    type: GameType.SLOTS,
    name: 'Neon Слоты 3D',
    provider: 'ToonBet Originals',
    description: 'Классический Джекпот',
    image: '🎰', // Sticker
    color: 'from-amber-400 to-orange-500',
    isHot: true,
    rtp: 96.5,
    category: 'Slots'
  },
  {
    id: GameType.MINES,
    type: GameType.MINES,
    name: 'Neon Мины',
    provider: 'ToonBet Originals',
    description: 'Найди алмазы, избегай бомб',
    image: '💣', // Sticker
    color: 'from-emerald-500 to-teal-600',
    rtp: 99.0,
    category: 'Originals'
  },
  {
    id: GameType.COIN,
    type: GameType.COIN,
    name: 'Cyber Монетка',
    provider: 'ToonBet Originals',
    description: 'Орел или Решка',
    image: '🪙', // Sticker
    color: 'from-yellow-400 to-amber-500',
    rtp: 98.5,
    category: 'Originals'
  },
  {
    id: 'slot_2',
    type: GameType.SLOTS,
    name: 'Golden Ra',
    provider: 'Play\'n GO',
    description: 'Древние выигрыши',
    image: '🏺', // Sticker
    color: 'from-indigo-500 to-purple-600',
    isNew: true,
    rtp: 96.2,
    category: 'Slots'
  }
];

export const ADS = [
  {
    id: 1,
    title: 'Приветственный Пак',
    subtitle: '100% Бонус + 50 FS',
    color: 'bg-gradient-to-r from-yellow-400 to-orange-500',
    tag: 'БОНУС'
  },
  {
    id: 2,
    title: 'Крипто Кэшбек',
    subtitle: '15% кэшбек на TON',
    color: 'bg-gradient-to-r from-blue-500 to-cyan-400',
    tag: 'NEW'
  },
  {
    id: 3,
    title: 'VIP Турнир',
    subtitle: '$50,000 Призовой фонд',
    color: 'bg-gradient-to-r from-purple-600 to-pink-600',
    tag: 'ТУРНИР'
  }
];

export const STORIES = [
  { id: 1, name: 'Обновления', image: 'https://picsum.photos/id/1/100', viewed: false },
  { id: 2, name: 'Победители', image: 'https://picsum.photos/id/2/100', viewed: false },
  { id: 3, name: 'Турниры', image: 'https://picsum.photos/id/3/100', viewed: true },
  { id: 4, name: 'Бонусы', image: 'https://picsum.photos/id/4/100', viewed: false },
];

export const HIGH_ROLLERS = {
  biggestWin: { user: 'CyberKing99', amount: 125000, game: 'Neon Slots' },
  biggestWithdraw: { user: 'Whale_ETH', amount: 45000, method: 'USDT' }
};
