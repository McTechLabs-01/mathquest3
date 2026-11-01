import type { Save } from "./store";

export const today = () => new Date().toISOString().slice(0, 10);

export type DailyQuest = { id: string; label: string; icon: string; goal: number; reward: number; get: (d: Save["daily"]) => number };
export const DAILY_QUESTS: DailyQuest[] = [
  { id: "play3", label: "Play 3 games", icon: "🎮", goal: 3, reward: 40, get: (d) => d.games },
  { id: "correct25", label: "Answer 25 correctly", icon: "✅", goal: 25, reward: 50, get: (d) => d.correct },
  { id: "perfect1", label: "Get a perfect game", icon: "💯", goal: 1, reward: 60, get: (d) => d.perfect },
];

export type Trophy = { id: string; name: string; icon: string; desc: string; reward: number; test: (s: Save) => boolean };
export const TROPHIES: Trophy[] = [
  { id: "first", name: "First Steps", icon: "👣", desc: "Finish your first game", reward: 20, test: (s) => s.totalGames >= 1 },
  { id: "g10", name: "Regular", icon: "🎒", desc: "Finish 10 games", reward: 50, test: (s) => s.totalGames >= 10 },
  { id: "g50", name: "Veteran", icon: "🎖️", desc: "Finish 50 games", reward: 150, test: (s) => s.totalGames >= 50 },
  { id: "c100", name: "Century", icon: "💯", desc: "100 correct answers", reward: 60, test: (s) => s.totalCorrect >= 100 },
  { id: "c1000", name: "Math Machine", icon: "🤖", desc: "1,000 correct answers", reward: 300, test: (s) => s.totalCorrect >= 1000 },
  { id: "s30", name: "Star Collector", icon: "⭐", desc: "Earn 30 stars", reward: 80, test: (s) => s.totalStars >= 30 },
  { id: "s150", name: "Constellation", icon: "🌌", desc: "Earn 150 stars", reward: 250, test: (s) => s.totalStars >= 150 },
  { id: "explore10", name: "Explorer", icon: "🧭", desc: "Try 10 different games", reward: 70, test: (s) => (s.played?.length ?? 0) >= 10 },
  { id: "explore30", name: "Cartographer", icon: "🗺️", desc: "Try 30 different games", reward: 250, test: (s) => (s.played?.length ?? 0) >= 30 },
  { id: "boss3", name: "Slayer", icon: "⚔️", desc: "Defeat 3 bosses", reward: 80, test: (s) => s.unlockedBoss > 3 },
  { id: "boss10", name: "MathZilla Tamer", icon: "👹", desc: "Defeat all 10 bosses", reward: 500, test: (s) => s.unlockedBoss > 10 },
  { id: "duel1", name: "Duelist", icon: "🤺", desc: "Win a duel", reward: 50, test: (s) => s.duelWins >= 1 },
  { id: "duel10", name: "Champion", icon: "🏆", desc: "Win 10 duels", reward: 200, test: (s) => s.duelWins >= 10 },
  { id: "shop3", name: "Collector", icon: "🛍️", desc: "Own 3 items", reward: 50, test: (s) => s.owned.length >= 3 },
  { id: "shopall", name: "Hoarder", icon: "💎", desc: "Own every item", reward: 400, test: (s) => s.owned.length >= 12 },
  { id: "streak3", name: "Committed", icon: "🔥", desc: "Play 3 days in a row", reward: 90, test: (s) => (s.loginStreak ?? 0) >= 3 },
  { id: "streak7", name: "Unstoppable", icon: "☄️", desc: "Play 7 days in a row", reward: 250, test: (s) => (s.loginStreak ?? 0) >= 7 },
];

export function freshDaily(s: Save): Save["daily"] {
  return s.daily?.date === today() ? s.daily : { date: today(), games: 0, correct: 0, perfect: 0, claimed: [] };
}

/** Patch applied when a practice game ends. */
export function recordGame(s: Save, gameId: string, correct: number, stars: number): Partial<Save> {
  const d = freshDaily(s);
  const t = today();
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const loginStreak = s.lastLogin === t ? s.loginStreak : s.lastLogin === y ? (s.loginStreak ?? 0) + 1 : 1;
  return {
    played: [...new Set([...(s.played ?? []), gameId])],
    daily: { ...d, games: d.games + 1, correct: d.correct + correct, perfect: d.perfect + (stars === 3 ? 1 : 0) },
    loginStreak, lastLogin: t,
  };
}
