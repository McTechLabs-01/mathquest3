import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { BOSSES, bossPhase, ULT_STREAK, type Boss } from "@/game/data";
import { makeQuestion, type Question } from "@/game/questions";
import { getSave, heroStats, update, useSave } from "@/game/store";
import { sfx } from "@/game/audio";
import { AnswerPad, HintBox, QuestionCard } from "@/components/game/AnswerPad";
import { useFx } from "@/components/game/Fx";

export const Route = createFileRoute("/adventure")({
  head: () => ({
    meta: [
      { title: "Adventure Mode — MathQuest 3" },
      { name: "description", content: "Battle ten math bosses with rage phases, ultimates and critical hits." },
      { property: "og:title", content: "Adventure Mode — MathQuest 3" },
      { property: "og:description", content: "Defeat the Slime King, the Shadow Dragon and MathZilla with math." },
    ],
  }),
  component: Adventure,
});

function Adventure() {
  const s = useSave();
  const [boss, setBoss] = useState<Boss | null>(null);
  if (boss) return <Battle key={boss.id} boss={boss} onExit={() => setBoss(null)} />;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl sm:text-4xl">World Map</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {BOSSES.map((b) => {
          const locked = b.id > s.unlockedBoss, beaten = b.id < s.unlockedBoss;
          return (
            <button key={b.id} disabled={locked} onClick={() => { sfx.click(); setBoss(b); }}
              className={`relative rounded-3xl border-2 p-4 text-center transition ${locked ? "border-border bg-muted opacity-50" : "border-primary/50 bg-card hover:-translate-y-1 hover:shadow-glow"}`}
              style={{ background: locked ? undefined : `radial-gradient(circle at 50% 30%, oklch(0.45 0.15 ${b.hue} / 0.45), transparent 70%)` }}>
              <div className="text-xs font-extrabold text-muted-foreground">LEVEL {b.id}</div>
              <div className={`my-2 text-5xl ${locked ? "grayscale" : "sprite-bob"}`}>{locked ? "🔒" : b.emoji}</div>
              <div className="font-display text-lg">{b.name}</div>
              <div className="text-xs capitalize text-muted-foreground">{b.diff} · ❤️ {b.hp} · 🪙 {b.reward}</div>
              {beaten && <span className="absolute right-2 top-2 text-lg">✅</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Battle({ boss, onExit }: { boss: Boss; onExit: () => void }) {
  const st = heroStats(getSave());
  const fx = useFx();
  const [hp, setHp] = useState(st.maxHp);
  const [bhp, setBhp] = useState(boss.hp);
  const [q, setQ] = useState<Question>(() => makeQuestion(boss.math, boss.diff));
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [charge, setCharge] = useState(0);
  const [shield, setShield] = useState(0);
  const [frozen, setFrozen] = useState(false);
  const [anim, setAnim] = useState<{ hero?: string; boss?: string }>({});
  const [log, setLog] = useState(`${boss.name} appears!`);
  const [hints, setHints] = useState(0);
  const [over, setOver] = useState<null | "win" | "lose">(null);
  const startRef = useRef(Date.now());
  const phase = bossPhase(bhp, boss.hp);
  const prevPhase = useRef(1);
  const low = hp / st.maxHp <= 0.3 && !over;

  useEffect(() => {
    if (phase.phase > prevPhase.current && !over) { setLog(`⚠️ ${boss.name} is ${phase.label}!`); fx.doShake(2); sfx.hurt(); }
    prevPhase.current = phase.phase;
  }, [phase.phase, over, boss.name, phase.label, fx]);
  useEffect(() => {
    if (!low) return;
    sfx.heartbeat();
    const t = setInterval(() => sfx.heartbeat(), 1100);
    return () => clearInterval(t);
  }, [low]);

  function dealDamage(base: number, crit: boolean, label?: string) {
    const dmg = Math.round(base * (crit ? 2 : 1) * (0.85 + Math.random() * 0.3));
    setAnim({ hero: "sprite-lunge", boss: "sprite-hurt" });
    setTimeout(() => setAnim({}), 400);
    sfx.hit(crit);
    fx.float({ text: `${crit ? "CRIT! " : ""}-${dmg}`, x: 72 + Math.random() * 10, y: 22, crit });
    fx.burst(75, 28, boss.hue, crit ? 30 : 14);
    if (crit) fx.doShake(2);
    if (label) setLog(label);
    return dmg;
  }

  function bossAttack(mult = 1) {
    if (frozen) { setFrozen(false); setLog(`${boss.name} is frozen solid! ❄️`); return; }
    if (shield > 0) { setShield((x) => x - 1); setLog("🛡️ Your bulwark blocks the attack!"); fx.float({ text: "BLOCK", x: 25, y: 35 }); return; }
    let dmg = boss.atk * phase.mult * mult - st.def;
    if (st.cls.id === "knight") dmg *= 0.7;
    dmg = Math.max(2, Math.round(dmg));
    setAnim({ boss: "sprite-lunge", hero: "sprite-hurt" });
    setTimeout(() => setAnim({}), 400);
    sfx.hurt(); fx.doShake(dmg > 20 ? 2 : 1);
    fx.float({ text: `-${dmg}`, x: 22, y: 35 });
    setHp((h) => {
      const n = Math.max(0, h - dmg);
      if (n === 0) finish("lose");
      return n;
    });
  }

  function finish(r: "win" | "lose") {
    setOver(r);
    if (r === "win") {
      sfx.victory();
      const gold = Math.round(boss.reward * (1 + st.goldBonus));
      update((s) => ({ gold: s.gold + gold, unlockedBoss: Math.max(s.unlockedBoss, boss.id + 1), totalStars: s.totalStars + 3 }));
      setLog(`Victory! +${gold} gold`);
    } else { sfx.defeat(); setLog(`${boss.name} wins this round…`); }
  }

  function applyBossDamage(d: number) {
    setBhp((b) => {
      const n = Math.max(0, b - d);
      if (n === 0) setTimeout(() => finish("win"), 300);
      return n;
    });
  }

  function answer(o: string) {
    if (picked || over) return;
    setPicked(o);
    const ok = o === q.correct;
    const fast = Date.now() - startRef.current < 4000;
    if (ok) {
      const ns = streak + 1;
      setStreak(ns); setCharge((c) => Math.min(ULT_STREAK, c + 1)); sfx.combo(ns);
      let base = st.atk * (st.cls.id === "mage" ? 1.25 : 1) * (1 + Math.min(ns, 5) * 0.05);
      const crit = Math.random() < st.crit || (st.cls.id === "rogue" && fast);
      applyBossDamage(dealDamage(base, crit, ns >= 3 ? `🔥 ${ns}-hit combo!` : "A direct hit!"));
      if (phase.phase === 3 && Math.random() < 0.35) setTimeout(() => { setLog(`${boss.name} lashes out in fury!`); bossAttack(0.5); }, 600);
      base = 0;
    } else {
      setStreak(0); sfx.wrong();
      setHints(q.hints.length);
      setLog(`Wrong! The answer was ${q.correct}.`);
      setTimeout(() => bossAttack(), 350);
    }
    setTimeout(() => nextQ(), ok ? 1100 : 2400);
  }

  function nextQ() {
    setQ(makeQuestion(boss.math, boss.diff)); setPicked(null); setHints(0); startRef.current = Date.now();
  }

  function ultimate() {
    if (charge < ULT_STREAK || over) return;
    setCharge(0); sfx.ult(); fx.doShake(2);
    if (st.cls.id === "mage") {
      applyBossDamage(dealDamage(st.atk * 3, true, `💥 ${st.cls.ultimate}! The boss is frozen.`)); setFrozen(true);
    } else if (st.cls.id === "knight") {
      setHp((h) => Math.min(st.maxHp, h + 40)); setShield(2); fx.float({ text: "+40 HP", x: 22, y: 30, heal: true });
      applyBossDamage(dealDamage(st.atk, false, `🛡️ ${st.cls.ultimate}! Healed and shielded.`));
    } else {
      let total = 0;
      for (let k = 0; k < 5; k++) setTimeout(() => { const d = dealDamage(st.atk * 0.7, Math.random() < 0.5); total += d; applyBossDamage(d); }, k * 160);
      setLog(`🗡️ ${st.cls.ultimate}!`);
    }
  }

  const bar = (v: number, m: number, color: string) => (
    <div className="h-4 overflow-hidden rounded-full border border-border bg-muted"><div className="h-full transition-all duration-500" style={{ width: `${(v / m) * 100}%`, background: color }} /></div>
  );

  return (
    <div className={`relative mx-auto max-w-3xl space-y-3 rounded-3xl ${fx.shakeClass} ${low ? "low-hp" : ""}`}>
      {fx.layer}
      <div className="relative overflow-hidden rounded-3xl border border-border p-4" style={{ background: `radial-gradient(ellipse at 75% 30%, oklch(0.4 0.15 ${boss.hue} / ${0.35 + phase.phase * 0.15}), transparent 70%), var(--color-pad)` }}>
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-1">
            <div className="flex justify-between font-display text-pad-foreground"><span>{getSave().name}</span><span>{hp}/{st.maxHp}</span></div>
            {bar(hp, st.maxHp, "var(--success)")}
            <div className={`py-4 text-center text-7xl ${anim.hero ?? "sprite-bob"}`}>{st.cls.icon}{st.pet && <span className="text-3xl">{st.pet.icon}</span>}</div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between font-display text-pad-foreground"><span>{boss.name} {phase.label && <span className="text-hp">· {phase.label}</span>}</span><span>{bhp}/{boss.hp}</span></div>
            {bar(bhp, boss.hp, "var(--hp)")}
            <div className={`py-4 text-center text-7xl ${anim.boss ?? (phase.phase > 1 ? "sprite-rage" : "sprite-bob")} ${frozen ? "opacity-70 saturate-0" : ""}`} style={{ fontSize: `${4.5 + phase.phase * 0.5}rem` }}>{bhp > 0 ? boss.emoji : "💀"}</div>
          </div>
        </div>
        <div className="text-center font-bold text-pad-foreground">{log}</div>
      </div>

      {over ? (
        <div className="pop-in space-y-3 rounded-3xl border border-border bg-card p-6 text-center">
          <div className="text-6xl">{over === "win" ? "🏆" : "💫"}</div>
          <h2 className="text-3xl">{over === "win" ? "Boss Defeated!" : "Defeated…"}</h2>
          <p className="text-muted-foreground">{log}</p>
          <button onClick={onExit} className="rounded-2xl bg-gold px-8 py-3 font-display text-xl text-primary-foreground">Back to map</button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <button onClick={ultimate} disabled={charge < ULT_STREAK} className={`flex-1 rounded-2xl px-4 py-2 font-display text-lg transition ${charge >= ULT_STREAK ? "animate-pulse bg-gold text-primary-foreground shadow-glow" : "bg-muted text-muted-foreground"}`}>
              💥 {st.cls.ultimate} {charge < ULT_STREAK && `(${charge}/${ULT_STREAK})`}
            </button>
            <button onClick={onExit} className="rounded-2xl bg-muted px-4 py-2 font-bold">Flee</button>
          </div>
          <QuestionCard q={q} />
          <AnswerPad key={q.q + q.correct} q={q} picked={picked} onPick={answer} />
          <HintBox q={q} shown={hints} />
        </>
      )}
    </div>
  );
}
