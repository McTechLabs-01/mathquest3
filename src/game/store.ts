import { useSyncExternalStore } from "react";
import { CLASSES, ITEMS, type Item } from "./data";
import { supabase } from "@/integrations/supabase/client";

export type Save = {
  name: string;
  avatar: string;
  heroClass: string;
  gold: number;
  owned: string[];
  equipped: Partial<Record<Item["slot"], string>>;
  unlockedBoss: number;
  totalStars: number;
  totalGames: number;
  totalCorrect: number;
  totalAnswered: number;
  duelWins: number;
  sound: boolean;
  music: boolean;
  theme: "dark" | "light";
  onboarded: boolean;
  played: string[];
  trophies: string[];
  daily: { date: string; games: number; correct: number; perfect: number; claimed: string[] };
  loginStreak: number;
  lastLogin: string;
};

const KEY = "mathquest3_save";
export const defaultSave = (): Save => ({
  name: "Hero", avatar: "🧙", heroClass: "mage", gold: 50, owned: [], equipped: {}, unlockedBoss: 1,
  totalStars: 0, totalGames: 0, totalCorrect: 0, totalAnswered: 0, duelWins: 0,
  sound: true, music: false, theme: "dark", onboarded: false,
  played: [], trophies: [], daily: { date: "", games: 0, correct: 0, perfect: 0, claimed: [] }, loginStreak: 0, lastLogin: "",
});

let state: Save = defaultSave();
let userId: string | null = null;
let hydrated = false;
const listeners = new Set<() => void>();
let syncTimer: ReturnType<typeof setTimeout> | undefined;

function emit() { listeners.forEach((l) => l()); }

export function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...defaultSave(), ...JSON.parse(raw) };
  } catch { /* ignore */ }
  document.documentElement.classList.toggle("dark", state.theme === "dark");
  emit();
}

export function update(fn: (s: Save) => Partial<Save>) {
  state = { ...state, ...fn(state) };
  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(state));
    document.documentElement.classList.toggle("dark", state.theme === "dark");
  }
  emit();
  scheduleSync();
}

export const getSave = () => state;
export function useSave() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state, () => state);
}

export function accuracy(s: Save) {
  return s.totalAnswered ? Math.round((s.totalCorrect / s.totalAnswered) * 100) : 0;
}

function scheduleSync() {
  if (!userId) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(pushCloud, 1200);
}

async function pushCloud() {
  if (!userId) return;
  const s = state;
  await supabase.from("profiles").upsert({
    id: userId, display_name: s.name.slice(0, 24), avatar: s.avatar, hero_class: s.heroClass, gold: s.gold,
    total_stars: s.totalStars, total_games: s.totalGames, accuracy: accuracy(s), duel_wins: s.duelWins,
    save_data: s as unknown as never, updated_at: new Date().toISOString(),
  });
}

/** Called on sign-in: merge cloud save with local guest progress (keeps the better of each). */
export async function attachUser(id: string | null) {
  userId = id;
  if (!id) return;
  const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  const cloud = (data?.save_data ?? {}) as Partial<Save>;
  const local = state;
  const hasCloud = Object.keys(cloud).length > 0;
  const merged: Save = hasCloud
    ? {
        ...defaultSave(), ...cloud,
        gold: Math.max(cloud.gold ?? 0, local.gold),
        owned: [...new Set([...(cloud.owned ?? []), ...local.owned])],
        played: [...new Set([...(cloud.played ?? []), ...local.played])],
        trophies: [...new Set([...(cloud.trophies ?? []), ...local.trophies])],
        unlockedBoss: Math.max(cloud.unlockedBoss ?? 1, local.unlockedBoss),
        totalStars: Math.max(cloud.totalStars ?? 0, local.totalStars),
        totalGames: Math.max(cloud.totalGames ?? 0, local.totalGames),
        totalCorrect: Math.max(cloud.totalCorrect ?? 0, local.totalCorrect),
        totalAnswered: Math.max(cloud.totalAnswered ?? 0, local.totalAnswered),
        duelWins: Math.max(cloud.duelWins ?? 0, local.duelWins),
        sound: local.sound, music: local.music, theme: local.theme, onboarded: true,
      }
    : { ...local, name: local.name === "Hero" && data?.display_name ? data.display_name : local.name, onboarded: true };
  update(() => merged);
  await pushCloud();
}

export function heroStats(s: Save) {
  const cls = CLASSES.find((c) => c.id === s.heroClass) ?? CLASSES[0]!;
  const gear = Object.values(s.equipped).map((id) => ITEMS.find((i) => i.id === id)).filter(Boolean) as Item[];
  const sum = (k: "atk" | "def" | "hp" | "gold" | "crit") => gear.reduce((a, i) => a + (i[k] ?? 0), 0);
  return {
    cls,
    atk: cls.atk + sum("atk"),
    def: sum("def"),
    maxHp: cls.hp + sum("hp"),
    crit: 0.1 + sum("crit"),
    goldBonus: sum("gold"),
    freeHints: gear.some((i) => i.hint),
    pet: gear.find((i) => i.slot === "pet"),
  };
}

export const HINT_COST = 5;
