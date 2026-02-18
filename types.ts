
export enum Rank {
  SOLDIER = 'جندي',
  COMMANDER = 'قائد',
  LEADER = 'زعيم',
  EMPEROR = 'إمبراطور'
}

export interface PlayerStats {
  wood: number;
  iron: number;
  gold: number; // Coins
  strength: number;
  castleHp: number; // Personal Castle HP (if any)
  castleLevel: number;
  vp: number; // XP
  multiplier: number;
}

export interface Achievement {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlockedAt?: number;
}

export interface XPHistoryEntry {
  date: string;
  amount: number;
}

export interface Tribe {
  id: string;
  name: string;
  leaderUid: string;
  createdAt: number;
  memberCount?: number; 
  totalScore?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  rank: Rank;
  avatar: string;
  tribe?: string; 
  tribeId?: string; 
  resources: PlayerStats;
  lastActiveAt?: number;
  lastSaveDate?: string;
  streak: number;
  achievements: Achievement[];
  claimedRewards: number[];
  completedTaskIds: string[];
  xpHistory: XPHistoryEntry[];
  dailyChallenge?: Task; 
  tributeCollected?: boolean;
  
  dailyScore: number;      // xpToday
  yesterdayScore: number;
  isGlobalEmperor: boolean;
}

export interface EmperorDoc {
  uid: string;
  name: string;
  avatar: string;
  xpToday: number;
  endsAt: number;
  electedAt: number;
}

export interface CastleStatus {
  hp: number;
  maxHp: number;
  guardianActiveUntil: number;
  lastAttack: number;
}

export interface Demon {
  name: string;
  hp: number;
  maxHp: number;
  level: number;
  isDead: boolean;
  respawnsAt: number;
  rewardGold: number;
  rewardXp: number;
}

export interface Competitor {
  id: string;
  name: string;
  avatar: string;
  score: number;
  rank: Rank;
  isNpc: boolean;
  isEmperor?: boolean;
}

export interface Task {
  id: string;
  title: string;
  icon: string;
  rewardType: 'iron' | 'wood' | 'gold' | 'xp';
  rewardAmount: number;
  vpReward: number; 
  category: 'prayer' | 'fitness' | 'study' | 'boss' | 'general';
  time?: string;
  isDailyChallenge?: boolean;
}

export interface EmpireGlobalState {
  stats: {
    totalWood: number;
    totalIron: number;
    castleHp: number;
    taxGoalWood: number;
    taxGoalIron: number;
  };
  rankings: { userId: string; name: string; vp: number; rank: Rank }[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text?: string;
  type?: 'text' | 'audio';
  audioUrl?: string;
  duration?: number;
  timestamp: number;
  isKingsShout?: boolean;
  channel?: 'global' | 'tribe';
  rank?: Rank;
  expiresAt?: number;
}