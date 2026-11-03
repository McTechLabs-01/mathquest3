import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CLASSES, GAMES } from "@/game/data";
import { accuracy, heroStats, update, useSave } from "@/game/store";
import { sfx } from "@/game/audio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MathQuest 3 — Choose Your Quest" },
      { name: "description", content: "Pick a hero, master 30 math topics, play arcade games and battle math bosses." },
      { property: "og:title", content: "MathQuest 3 — Choose Your Quest" },
      { property: "og:description", content: "A fantasy math RPG: heroes, bosses, duels and arcade mini-games." },
    ],
  }),
  component: Hub,
});

function Hub() {
  const s = useSave();
  const st = heroStats(s);
  const [filter, setFilter] = useState<"all" | "visual" | "arcade">("all");
  if (!s.onboarded) return <ClassPick />;
  const list = GAMES.filter((g) => (filter === "all" ? true : filter === "arcade" ? g.arcade : g.visual));
  return (
    <div className="space-y-6">
      <section className="pop-in relative overflow-hidden rounded-3xl border border-border bg-card p-5 md:p-7">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:flex sm:gap-5">
          <div className="sprite-bob flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-secondary text-4xl shadow-glow sm:h-20 sm:w-20 sm:text-5xl">{st.cls.icon}</div>
          <div className="min-w-0 sm:flex-1">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground sm:text-sm">{st.cls.name}</p>
            <h1 className="truncate text-2xl sm:text-3xl md:text-4xl">Welcome back, {s.name}!</h1>
            <p className="text-sm text-muted-foreground sm:text-base">⭐ {s.totalStars} · 🎮 {s.totalGames} · 🎯 {accuracy(s)}% · ⚔️ {Math.min(s.unlockedBoss, 10)}/10</p>
          </div>
          <Link to="/adventure" className="col-span-2 rounded-2xl bg-gold px-6 py-3 text-center font-display text-xl text-primary-foreground shadow-glow transition hover:scale-105 sm:col-span-1 sm:shrink-0">⚔️ Adventure</Link>
        </div>
      </section>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-xl sm:text-2xl">Quest Board</h2>
        {(["all", "visual", "arcade"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-3 py-1 text-sm font-bold capitalize ${filter === f ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}>{f}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {list.map((g) => (
          <Link key={g.id} to="/play/$game" params={{ game: g.id }} onClick={() => sfx.click()} className="group rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-1 hover:border-primary hover:shadow-glow">
            <div className="text-4xl transition group-hover:scale-110">{g.icon}</div>
            <div className="mt-2 font-display text-lg leading-tight">{g.label}</div>
            <div className="text-xs text-muted-foreground">{g.desc}</div>
            {(g.arcade || g.visual) && <span className="mt-2 inline-block rounded-full bg-accent px-2 py-0.5 text-[10px] font-extrabold uppercase text-accent-foreground">{g.arcade ? "Arcade" : "Visual"}</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}

function ClassPick() {
  const s = useSave();
  const [name, setName] = useState(s.name === "Hero" ? "" : s.name);
  const [pick, setPick] = useState(s.heroClass);
  return (
    <div className="pop-in mx-auto max-w-4xl space-y-6 text-center">
      <h1 className="text-4xl md:text-5xl text-primary">Choose Your Hero</h1>
      <p className="text-muted-foreground">Play as a guest right away — sign in with Google later from the Hero page to save to the cloud.</p>
      <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Your hero name" className="mx-auto block w-full max-w-xs rounded-xl border border-input bg-card px-4 py-3 text-center font-display text-xl outline-none focus:ring-2 focus:ring-ring" />
      <div className="grid gap-4 md:grid-cols-3">
        {CLASSES.map((c) => (
          <button key={c.id} onClick={() => { sfx.click(); setPick(c.id); }} className={`rounded-3xl border-2 bg-card p-5 text-left transition hover:-translate-y-1 ${pick === c.id ? "border-primary shadow-glow" : "border-border"}`}>
            <div className="sprite-bob text-6xl">{c.icon}</div>
            <h2 className="mt-2 text-2xl" style={{ color: c.color }}>{c.name}</h2>
            <p className="text-sm text-muted-foreground">{c.desc}</p>
            <p className="mt-3 text-sm"><b>✨ {c.ability}:</b> {c.abilityDesc}</p>
            <p className="text-sm"><b>💥 {c.ultimate}:</b> {c.ultDesc}</p>
            <p className="mt-2 text-xs text-muted-foreground">ATK {c.atk} · HP {c.hp}</p>
          </button>
        ))}
      </div>
      <button onClick={() => { sfx.victory(); update(() => ({ name: name.trim() || "Hero", heroClass: pick, avatar: CLASSES.find((c) => c.id === pick)!.icon, onboarded: true })); }} className="rounded-2xl bg-gold px-10 py-4 font-display text-2xl text-primary-foreground shadow-glow transition hover:scale-105">
        Begin Quest!
      </button>
    </div>
  );
}
