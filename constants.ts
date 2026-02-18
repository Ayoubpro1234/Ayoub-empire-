
import { Rank, User, Task, Achievement } from './types';

export const INITIAL_RESOURCES = {
  wood: 0,
  iron: 0,
  gold: 0, 
  strength: 0,
  castleHp: 100,
  castleLevel: 1,
  vp: 0, // XP
  multiplier: 1
};

export const INITIAL_USER_STATE: User = {
  id: '',
  name: 'محارب جديد',
  email: '',
  rank: Rank.SOLDIER,
  avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Warrior',
  tribe: '',
  resources: INITIAL_RESOURCES,
  streak: 0,
  achievements: [],
  claimedRewards: [],
  completedTaskIds: [],
  xpHistory: [],
  dailyScore: 0,
  yesterdayScore: 0,
  isGlobalEmperor: false
};

// Moved helper function here to avoid circular dependency
export const getRankFromXP = (xp: number): Rank => {
  if (xp >= 3000) return Rank.EMPEROR;
  if (xp >= 1500) return Rank.LEADER;
  if (xp >= 500) return Rank.COMMANDER;
  return Rank.SOLDIER;
};

export const DAILY_TASKS: Task[] = [
  { 
    id: 'fajr', 
    title: 'صلاة الفجر', 
    icon: '🌅', 
    rewardType: 'wood', 
    rewardAmount: 50, 
    vpReward: 100, 
    category: 'prayer' 
  },
  { 
    id: 'dhuhr', 
    title: 'صلاة الظهر', 
    icon: '☀️', 
    rewardType: 'iron', 
    rewardAmount: 30, 
    vpReward: 50, 
    category: 'prayer' 
  },
  { 
    id: 'asr', 
    title: 'صلاة العصر', 
    icon: '🌤️', 
    rewardType: 'wood', 
    rewardAmount: 30, 
    vpReward: 50, 
    category: 'prayer' 
  },
  { 
    id: 'maghrib', 
    title: 'صلاة المغرب', 
    icon: '🌇', 
    rewardType: 'gold', 
    rewardAmount: 20, 
    vpReward: 50, 
    category: 'prayer' 
  },
  { 
    id: 'isha', 
    title: 'صلاة العشاء', 
    icon: '🌌', 
    rewardType: 'iron', 
    rewardAmount: 40, 
    vpReward: 60, 
    category: 'prayer' 
  },
  { 
    id: 'study', 
    title: 'دراسة 1 ساعة', 
    icon: '📖', 
    rewardType: 'xp', 
    rewardAmount: 0, 
    vpReward: 150, 
    category: 'study' 
  },
  { 
    id: 'workout', 
    title: 'تمرين رياضي', 
    icon: '💪', 
    rewardType: 'gold', 
    rewardAmount: 50, 
    vpReward: 100, 
    category: 'fitness' 
  },
  { 
    id: 'quran', 
    title: 'قراءة القرآن', 
    icon: '🕋', 
    rewardType: 'gold', 
    rewardAmount: 30, 
    vpReward: 80, 
    category: 'prayer' 
  }
];

export const ACHIEVEMENTS_LIST: Achievement[] = [
    { id: 'streak_3', name: 'بداية الالتزام', icon: '🔥', description: 'حافظ على الستريك لمدة 3 أيام' },
    { id: 'streak_7', name: 'أسبوع حديدي', icon: '🗓️', description: 'حافظ على الستريك لمدة 7 أيام' },
    { id: 'streak_30', name: 'أسطورة الشهر', icon: '👑', description: 'حافظ على الستريك لمدة 30 يوم' },
    { id: 'gold_1000', name: 'تاجر محنك', icon: '💰', description: 'اجمع 1000 قطعة ذهبية' },
    { id: 'rank_commander', name: 'قائد محنك', icon: '⚔️', description: 'الوصول لرتبة قائد' },
    { id: 'rank_emperor', name: 'الإمبراطور الأعظم', icon: '👑', description: 'الوصول لرتبة إمبراطور' },
];

export const URGE_QUOTES = [
  "ألم يعلم بأن الله يرى؟",
  "مجاهدة النفس هي الجهاد الأكبر.",
  "لذة المعصية تذهب وتبقى الحسرة، وتعب الطاعة يذهب ويبقى الأجر.",
  "لا تهدم ما بنيته في أيام بلحظة ضعف.",
  "أنت أقوى مما تظن.. استعذ بالله.",
  "إن النفس لأمارة بالسوء إلا ما رحم ربي.",
  "اصبر قليلاً.. فالفرج قريب.",
  "تذكر: من ترك شيئاً لله عوضه الله خيراً منه.",
  "كلما اشتدت الظلمة، اقترب الفجر. لا تيأس.",
  "هل ستبيع الجنة بشهوة عابرة؟"
];

export const EMPIRE_NAME_AR = 'إمبراطورية أيوب';
