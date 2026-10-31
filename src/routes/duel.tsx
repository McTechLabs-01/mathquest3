import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { buildQuestions, type Question } from "@/game/questions";
import { getSave, update } from "@/game/store";
import { sfx } from "@/game/audio";
import { AnswerPad, QuestionCard } from "@/components/game/AnswerPad";

export const Route = createFileRoute("/duel")({
  head: () => ({
    meta: [
      { title: "Math Duels — MathQuest 3" },
      { name: "description", content: "Race another player head-to-head in real-time 1v1 math duels." },
      { property: "og:title", content: "Math Duels — MathQuest 3" },
      { property: "og:description", content: "Create a room, share the code, or quick-match a rival." },
    ],
  }),
  component: Duel,
});

const N = 10;
const TOPICS = ["addition", "multiplication", "mental", "division", "orderops"];
const me = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random());
const code4 = () => Math.random().toString(36).slice(2, 6).toUpperCase();

type Phase = "menu" | "searching" | "waiting" | "playing" | "done";

function Duel() {
  const [phase, setPhase] = useState<Phase>("menu");
  const [code, setCode] = useState("");
  const [input, setInput] = useState("");
  const [qs, setQs] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [opp, setOpp] = useState<{ name: string; avatar: string; score: number; idx: number } | null>(null);
  const room = useRef<RealtimeChannel | null>(null);
  const lobby = useRef<RealtimeChannel | null>(null);

  useEffect(() => () => { room.current && supabase.removeChannel(room.current); lobby.current && supabase.removeChannel(lobby.current); }, []);

  function joinRoom(c: string) {
    if (room.current) supabase.removeChannel(room.current);
    setCode(c); setPhase("waiting"); setOpp(null);
    const s = getSave();
    const ch = supabase.channel(`duel-${c}`, { config: { presence: { key: me }, broadcast: { self: false } } });
    ch.on("presence", { event: "sync" }, () => {
      const st = ch.presenceState<{ name: string; avatar: string }>();
      const ids = Object.keys(st).sort();
      const other = ids.find((k) => k !== me);
      if (other) setOpp((o) => o ?? { name: st[other]![0]!.name, avatar: st[other]![0]!.avatar, score: 0, idx: 0 });
      if (ids.length >= 2 && ids[0] === me) {
        const questions = buildQuestions(TOPICS[Math.floor(Math.random() * TOPICS.length)]!, "medium", N);
        void ch.send({ type: "broadcast", event: "start", payload: { questions } });
        start(questions);
      }
    })
      .on("broadcast", { event: "start" }, ({ payload }) => start(payload.questions))
      .on("broadcast", { event: "progress" }, ({ payload }) => setOpp((o) => ({ ...(o ?? { name: "Rival", avatar: "🤖" }), score: payload.score, idx: payload.idx })))
      .subscribe(async (status) => { if (status === "SUBSCRIBED") await ch.track({ name: s.name, avatar: s.avatar }); });
    room.current = ch;
  }

  function quickMatch() {
    setPhase("searching");
    const ch = supabase.channel("duel-lobby", { config: { presence: { key: me } } });
    let done = false;
    ch.on("presence", { event: "sync" }, () => {
      if (done) return;
      const ids = Object.keys(ch.presenceState()).sort();
      if (ids.length >= 2 && ids[0] === me) { done = true; const c = code4(); void ch.send({ type: "broadcast", event: "match", payload: { to: ids[1]!, code: c } }); leaveLobby(); joinRoom(c); }
    })
      .on("broadcast", { event: "match" }, ({ payload }) => { if (payload.to === me && !done) { done = true; leaveLobby(); joinRoom(payload.code); } })
      .subscribe(async (st) => { if (st === "SUBSCRIBED") await ch.track({ t: Date.now() }); });
    lobby.current = ch;
  }
  function leaveLobby() { if (lobby.current) { const l = lobby.current; lobby.current = null; setTimeout(() => supabase.removeChannel(l), 500); } }

  function start(questions: Question[]) {
    if (qs.length && phase === "playing") return;
    setQs(questions); setI(0); setScore(0); setPicked(null); setPhase("playing"); sfx.ult();
  }

  function answer(o: string) {
    if (picked) return;
    setPicked(o);
    const ok = o === qs[i]!.correct;
    const ns = score + (ok ? 1 : 0);
    ok ? sfx.combo(ns) : sfx.wrong();
    setScore(ns);
    void room.current?.send({ type: "broadcast", event: "progress", payload: { score: ns, idx: i + 1 } });
    setTimeout(() => {
      if (i + 1 >= N) setPhase("done");
      else { setI(i + 1); setPicked(null); }
    }, 600);
  }

  const oppDone = (opp?.idx ?? 0) >= N;
  const won = phase === "done" && oppDone && score > (opp?.score ?? 0);
  const recorded = useRef(false);
  useEffect(() => { if (won && !recorded.current) { recorded.current = true; sfx.victory(); update((s) => ({ duelWins: s.duelWins + 1, gold: s.gold + 25 })); } }, [won]);

  const Bar = ({ label, v }: { label: string; v: number }) => (
    <div><div className="flex justify-between text-sm font-bold"><span>{label}</span><span>{v}/{N}</span></div>
      <div className="h-3 overflow-hidden rounded-full bg-muted"><div className="h-full bg-gold transition-all" style={{ width: `${(v / N) * 100}%` }} /></div></div>
  );

  if (phase === "menu")
    return (
      <div className="pop-in mx-auto max-w-md space-y-4 rounded-3xl border border-border bg-card p-6 text-center">
        <div className="text-6xl">🤺</div>
        <h1 className="text-3xl">Math Duels</h1>
        <p className="text-muted-foreground">First to answer 10 questions — most correct wins 25 gold.</p>
        <button onClick={quickMatch} className="w-full rounded-2xl bg-gold py-3 font-display text-xl text-primary-foreground">⚡ Quick match</button>
        <button onClick={() => joinRoom(code4())} className="w-full rounded-2xl bg-secondary py-3 font-display text-xl text-secondary-foreground">Create room</button>
        <div className="flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value.toUpperCase())} maxLength={4} placeholder="CODE" className="flex-1 rounded-xl border border-input bg-background px-3 text-center font-display text-xl tracking-widest" />
          <button disabled={input.length !== 4} onClick={() => joinRoom(input)} className="rounded-xl bg-muted px-4 py-2 font-bold disabled:opacity-40">Join</button>
        </div>
      </div>
    );
  if (phase === "searching" || phase === "waiting")
    return (
      <div className="mx-auto max-w-md space-y-3 rounded-3xl border border-border bg-card p-6 text-center">
        <div className="sprite-bob text-6xl">🔮</div>
        <h1 className="text-2xl">{phase === "searching" ? "Searching for a rival…" : "Waiting for a rival"}</h1>
        {phase === "waiting" && <p>Share this room code: <span className="font-display text-3xl tracking-widest text-primary">{code}</span></p>}
        <button onClick={() => { leaveLobby(); room.current && supabase.removeChannel(room.current); room.current = null; setPhase("menu"); }} className="text-sm underline">Cancel</button>
      </div>
    );
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-3">
        <Bar label={`${getSave().avatar} You · ${score}✔`} v={phase === "done" ? N : i} />
        <Bar label={`${opp?.avatar ?? "❔"} ${opp?.name ?? "Rival"} · ${opp?.score ?? 0}✔`} v={opp?.idx ?? 0} />
      </div>
      {phase === "playing" ? (
        <>
          <QuestionCard q={qs[i]!} />
          <AnswerPad key={i} q={qs[i]!} picked={picked} onPick={answer} />
        </>
      ) : (
        <div className="pop-in space-y-3 rounded-3xl border border-border bg-card p-6 text-center">
          {!oppDone ? <h2 className="text-2xl">Waiting for your rival to finish…</h2> : (
            <h2 className="text-3xl">{won ? "🏆 You win! +25 gold" : score === opp?.score ? "🤝 It's a tie!" : "💫 Rival wins this time"}</h2>
          )}
          <p>You {score} — {opp?.score ?? 0} {opp?.name}</p>
          <button onClick={() => { room.current && supabase.removeChannel(room.current); room.current = null; recorded.current = false; setPhase("menu"); }} className="rounded-2xl bg-gold px-6 py-3 font-display text-primary-foreground">New duel</button>
        </div>
      )}
    </div>
  );
}
