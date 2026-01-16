
export interface User {
  id: number; // Telegram user_id
  username: string;
  firstName: string;
  photoUrl: string;
  balance: number;
  luck: number; // Шанс на победу (0-100)
  vipLevel: number;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'withdraw';
  amount: number;
  method: 'crypto' | 'card';
  status: 'pending' | 'completed' | 'failed';
  date: string;
}

export enum GameType {
  SLOTS = 'slots',
  WHEEL = 'wheel',
  COLOR = 'color',
  ROULETTE = 'roulette', // Keeping for legacy, though Color is now Roulette-ish
  COIN = 'coin',
  MINES = 'mines',
  DICE = 'dice'
}

export interface Game {
  id: GameType | string;
  type?: GameType;
  name: string;
  provider: string;
  description: string;
  image: string;
  color: string;
  isHot?: boolean;
  isNew?: boolean;
  rtp?: number;
  category: 'Slots' | 'Live' | 'Table' | 'Originals';
}
