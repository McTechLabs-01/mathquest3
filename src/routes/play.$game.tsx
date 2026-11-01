import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { recordGame } from "@/game/progress";
import { ARCADE_MATH, GAMES, goldForGame, starsFor } from "@/game/data";
import { buildQuestions, type Diff, type Question } from "@/game/questions";
import { getSave, heroStats, HINT_COST, update } from "@/game/store";
import { sfx } from "@/game/audio";
import { AnswerPad, HintBox, QuestionCard } from "@/components/game/AnswerPad";
import { useFx } from "@/components/game/Fx";

const TOTAL = 8;

export const Route = createFileRoute("/play/$game")({
  loader: ({ params }) => {
    const g = GAMES.find((x) => x.id === params.game);
    if (!g) throw notFound();
    return g;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.label ?? "Play"} — MathQuest 3` },
      { name: "description", content: `${loaderData?.desc ?? "Play a math quest"} in MathQuest 3.` },
      { property: "og:title", content: `${loaderData?.label ?? "Play"} — MathQuest 3` },
      { property: "og:description", content: loaderData?.desc ?? "Math quest" },
    ],
  }),
  component: Play,
});

function Play() {
  const g = Route.useLoaderData();
  const [diff, setDiff] = useState<Diff | null>(null);
  const [run, setRun] = useState(0);
  if (!diff)
    return (
      <div className="pop-in mx-auto max-w-md space-y-4 rounded-3xl border border-border bg-card p-6 text-center">
        <div className="text-6xl">{g.icon}</div>
        <h1 className="text-3xl">{g.label}</h1>
        <p className="text-muted-foreground">{g.desc}</p>
        <div className="grid gap-2">
          {g.diffs.map((d) => (
            <button key={d} onClick={() => { sfx.click(); setDiff(d); }} className="rounded-2xl bg-secondary py-3 font-display text-xl capitalize text-secondary-foreground transition hover:scale-[1.02]">{d}</button>
          ))}
        </div>
        <Link to="/" className="text-sm text-muted-foreground underline">Back to quests</Link>
      </div>
    );
  return <Quiz key={run} gameId={g.id} diff={diff} onAgain={() => setRun((r) => r + 1)} onChange={() => setDiff(null)} />;
}

function Quiz({ gameId, diff, onAgain, onChange }: { gameId: string; diff: Diff; onAgain: () => void; onChange: () => void }) {
  const g = GAMES.find((x) => x.id === gameId)!;
  const mathType = g.arcade ? (ARCADE_MATH[g.id] ?? ARCADE_MATH[g.arcade] ?? g.id) : g.id;
  const timeLimit = g.arcade === "meteor" ? 12 : 20;
  const [qs] = useState<Question[]>(() => buildQuestions(mathType, diff, TOTAL));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hints, setHints] = useState(0);
  const [time, setTime] = useState(timeLimit);
  const [ai, setAi] = useState([0, 0]);
  const [done, setDone] = useState<null | { stars: number; gold: number; acc: number }>(null);
  const fx = useFx();
  const q = qs[i]!;
  const pickedRef = useRef(picked);
  pickedRef.current = picked;

  useEffect(() => {
    if (done) return;
    setTime(timeLimit);
    const t = setInterval(() => setTime((x) => {
      if (pickedRef.current != null) return x;
      if (x <= 1) { answer("__timeout__"); return 0; }
      return x - 1;
    }), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, done]);

  function answer(o: string) {
    if (pickedRef.current != null) return;
    pickedRef.current = o;
    setPicked(o);
    const ok = o === q.correct;
    if (ok) {
      const ns = streak + 1;
      setStreak(ns); setCorrect((c) => c + 1); sfx.combo(ns);
      fx.burst(50, 40, 80 + ns * 20); fx.float({ text: ns >= 3 ? `COMBO ×${ns}!` : "+1 ⭐", x: 50, y: 30, crit: ns >= 3 });
      if (ns >= 4) fx.doShake(1);
    } else {
      setStreak(0); sfx.wrong(); fx.doShake(1);
      setHints(q.hints.length); // show worked steps when stuck
    }
    if (g.arcade === "grandprix") setAi(([a = 0, b = 0]) => [a + (Math.random() < 0.65 ? 1 : 0), b + (Math.random() < 0.5 ? 1 : 0)]);
    setTimeout(() => next(ok), ok ? 900 : 2200);
  }

  function next(lastOk: boolean) {
    if (i + 1 >= TOTAL) {
      const c = correct + (lastOk ? 1 : 0); // state may lag one tick
      const finalC = Math.min(TOTAL, c);
      const acc = Math.round((finalC / TOTAL) * 100), stars = starsFor(acc);
      const gold = goldForGame(finalC, TOTAL, heroStats(getSave()).goldBonus);
      update((s) => ({ gold: s.gold + gold, totalStars: s.totalStars + stars, totalGames: s.totalGames + 1, totalCorrect: s.totalCorrect + finalC, totalAnswered: s.totalAnswered + TOTAL, ...recordGame(s, g.id, finalC, stars) }));
      stars >= 2 ? sfx.victory() : sfx.defeat();
      sfx.coin();
      setDone({ stars, gold, acc });
      return;
    }
    setI((x) => x + 1); setPicked(null); setHints(0);
  }

  function takeHint() {
    if (hints >= q.hints.length) return;
    const st = heroStats(getSave());
    if (!st.freeHints) {
      if (getSave().gold < HINT_COST) { toast.error("Not enough gold for a hint"); return; }
      update((s) => ({ gold: s.gold - HINT_COST }));
    }
    sfx.click(); setHints((h) => h + 1);
  }

  if (done)
    return (
      <div className="pop-in mx-auto max-w-md space-y-4 rounded-3xl border border-border bg-card p-6 text-center">
        <div className="text-5xl">{"⭐".repeat(done.stars) || "💫"}</div>
        <h1 className="text-3xl">{done.acc >= 90 ? "Legendary!" : done.acc >= 60 ? "Well fought!" : "Keep training!"}</h1>
        <p className="text-lg">{done.acc}% accuracy · <span className="text-gold font-display">+{done.gold} gold</span></p>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={onAgain} className="rounded-2xl bg-gold py-3 font-display text-lg text-primary-foreground">Play again</button>
          <button onClick={onChange} className="rounded-2xl bg-secondary py-3 font-display text-lg text-secondary-foreground">Difficulty</button>
        </div>
        <Link to="/" className="text-sm text-muted-foreground underline">Back to quests</Link>
      </div>
    );

  const mode = g.arcade === "meteor" ? "meteor" : g.arcade === "bubbles" ? "bubbles" : "grid";
  return (
    <div className={`relative mx-auto max-w-2xl space-y-4 ${fx.shakeClass}`}>
      {fx.layer}
      <div className="flex items-center gap-3">
        <Link to="/" className="text-sm text-muted-foreground">✕</Link>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full bg-gold transition-all" style={{ width: `${(i / TOTAL) * 100}%` }} /></div>
        <span className="font-display">{i + 1}/{TOTAL}</span>
        <span className={`font-display ${time <= 5 ? "text-destructive" : ""}`}>⏱ {time}</span>
        {streak >= 2 && <span className="rounded-full bg-crit px-2 font-display text-primary-foreground">🔥{streak}</span>}
      </div>
      {g.arcade === "grandprix" && <Race lanes={[{ icon: getSave().avatar, v: correct, me: true }, { icon: "🤖", v: ai[0] ?? 0 }, { icon: "👾", v: ai[1] ?? 0 }]} />}
      <QuestionCard q={q} />
      <AnswerPad key={i} q={q} picked={picked} onPick={answer} mode={mode} timeLimit={timeLimit} />
      <div className="flex items-center gap-2">
        <button onClick={takeHint} disabled={picked != null || hints >= q.hints.length} className="rounded-full bg-muted px-4 py-2 text-sm font-bold disabled:opacity-40">
          💡 Hint {heroStats(getSave()).freeHints ? "(free 🦉)" : `(${HINT_COST}🪙)`}
        </button>
      </div>
      <HintBox q={q} shown={hints} />
    </div>
  );
}

function Race({ lanes }: { lanes: { icon: string; v: number; me?: boolean }[] }) {
  return (
    <div className="space-y-1 rounded-2xl bg-pad p-3">
      {lanes.map((l, k) => (
        <div key={k} className="relative h-9 rounded-lg border-b border-dashed border-pad-foreground/20">
          <span className="absolute right-1 top-1 text-lg">🏁</span>
          <span className="absolute top-0.5 text-2xl transition-all duration-700" style={{ left: `${Math.min(88, (l.v / TOTAL) * 88)}%` }}>{l.icon}{l.me ? "🏎️" : "🚙"}</span>
        </div>
      ))}
    </div>
  );
}
