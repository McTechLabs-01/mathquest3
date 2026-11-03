import { createFileRoute } from "@tanstack/react-router";
import { DAILY_QUESTS, TROPHIES, freshDaily } from "@/game/progress";
import { update, useSave } from "@/game/store";
import { sfx } from "@/game/audio";

export const Route = createFileRoute("/trophies")({
  head: () => ({
    meta: [
      { title: "Trophies & Daily Quests — MathQuest 3" },
      { name: "description", content: "Complete daily quests and unlock trophies for bonus gold in MathQuest 3." },
      { property: "og:title", content: "Trophies & Daily Quests — MathQuest 3" },
      { property: "og:description", content: "Daily quests, login streaks and 17 trophies to earn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Trophies,
});

function Trophies() {
  const s = useSave();
  const d = freshDaily(s);
  const claim = (gold: number, patch: () => object) => { sfx.coin(); sfx.victory(); update((x) => ({ gold: x.gold + gold, ...patch() })); };
  const earned = TROPHIES.filter((t) => s.trophies?.includes(t.id)).length;
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <section className="space-y-3">
        <div className="flex items-end justify-between">
          <h1 className="text-3xl sm:text-4xl">Daily Quests</h1>
          <span className="font-display text-lg text-primary">🔥 {s.loginStreak ?? 0}-day streak</span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {DAILY_QUESTS.map((q) => {
            const v = Math.min(q.goal, q.get(d)), done = v >= q.goal, claimed = d.claimed.includes(q.id);
            return (
              <div key={q.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="text-3xl">{q.icon}</div>
                <div className="font-display text-lg">{q.label}</div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${(v / q.goal) * 100}%` }} /></div>
                <div className="mt-1 text-xs text-muted-foreground">{v}/{q.goal} · 🪙 {q.reward}</div>
                <button disabled={!done || claimed} onClick={() => claim(q.reward, () => ({ daily: { ...d, claimed: [...d.claimed, q.id] } }))} className="mt-3 w-full rounded-xl bg-gold py-2 font-display text-primary-foreground disabled:opacity-40">
                  {claimed ? "Claimed ✓" : done ? "Claim!" : "In progress"}
                </button>
              </div>
            );
          })}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="text-3xl">Trophy Hall <span className="text-lg text-muted-foreground">{earned}/{TROPHIES.length}</span></h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {TROPHIES.map((t) => {
            const has = s.trophies?.includes(t.id), ready = !has && t.test(s);
            return (
              <div key={t.id} className={`rounded-2xl border bg-card p-4 text-center ${has ? "border-primary shadow-glow" : "border-border"} ${!has && !ready ? "opacity-60" : ""}`}>
                <div className={`text-4xl ${has || ready ? "" : "grayscale"}`}>{t.icon}</div>
                <div className="mt-1 font-display">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.desc}</div>
                {ready ? (
                  <button onClick={() => claim(t.reward, () => ({ trophies: [...(s.trophies ?? []), t.id] }))} className="mt-2 rounded-full bg-gold px-3 py-1 text-sm font-bold text-primary-foreground">Claim 🪙{t.reward}</button>
                ) : (
                  <div className="mt-2 text-xs font-bold">{has ? "Unlocked ✓" : `🪙 ${t.reward}`}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
