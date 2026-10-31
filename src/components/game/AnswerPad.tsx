import type { Question } from "@/game/questions";
import { VisualView } from "./Visuals";

export function QuestionCard({ q }: { q: Question }) {
  return (
    <div className="pop-in rounded-3xl border border-border bg-card p-5 text-center">
      <div className="text-xs font-extrabold tracking-widest text-muted-foreground">{q.cat}</div>
      {q.visual && <div className="my-3"><VisualView v={q.visual} /></div>}
      <div className="whitespace-pre-line font-display text-3xl md:text-4xl">{q.q}</div>
    </div>
  );
}

type Props = { q: Question; picked: string | null; onPick: (o: string) => void; mode?: "grid" | "meteor" | "bubbles"; timeLimit?: number };

export function AnswerPad({ q, picked, onPick, mode = "grid", timeLimit = 20 }: Props) {
  const state = (o: string) => (picked == null ? "idle" : o === q.correct ? "right" : o === picked ? "wrong" : "dim");
  const cls = (o: string) => {
    const st = state(o);
    return st === "right" ? "bg-success text-primary-foreground" : st === "wrong" ? "bg-destructive text-destructive-foreground" : st === "dim" ? "opacity-40" : "";
  };
  if (mode === "meteor")
    return (
      <div className="relative h-72 overflow-hidden rounded-3xl border border-border bg-pad">
        {q.opts.map((o, i) => (
          <button key={q.q + o} disabled={picked != null} onClick={() => onPick(o)} className={`absolute flex h-20 w-20 items-center justify-center rounded-full font-display text-xl text-pad-foreground shadow-glow ${cls(o) || "bg-crit"}`}
            style={{ left: `${8 + i * (84 / q.opts.length)}%`, top: "-10%", animation: picked == null ? `fall ${timeLimit * (0.8 + i * 0.07)}s linear forwards` : undefined, animationPlayState: picked ? "paused" : "running" }}>
            ☄️{o}
          </button>
        ))}
      </div>
    );
  if (mode === "bubbles")
    return (
      <div className="flex flex-wrap justify-center gap-4 py-4">
        {q.opts.map((o, i) => (
          <button key={o} disabled={picked != null} onClick={() => onPick(o)} className={`sprite-bob flex h-24 w-24 items-center justify-center rounded-full border-4 border-accent/60 font-display text-2xl transition hover:scale-110 ${cls(o) || "bg-accent/25"}`} style={{ animationDelay: `${i * 0.3}s` }}>
            {o}
          </button>
        ))}
      </div>
    );
  return (
    <div className={`grid gap-3 ${q.opts.length === 2 ? "grid-cols-2" : "grid-cols-2"}`}>
      {q.opts.map((o) => (
        <button key={o} disabled={picked != null} onClick={() => onPick(o)} className={`rounded-2xl border-2 border-border bg-card px-4 py-4 font-display text-2xl transition hover:-translate-y-0.5 hover:border-primary active:scale-95 ${cls(o)}`}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function HintBox({ q, shown }: { q: Question; shown: number }) {
  if (!shown || !q.hints.length) return null;
  return (
    <ol className="pop-in space-y-1 rounded-2xl border border-accent/50 bg-accent/10 p-3 text-sm">
      {q.hints.slice(0, shown).map((h, i) => (
        <li key={i}><b className="text-accent">Step {i + 1}:</b> {h}</li>
      ))}
    </ol>
  );
}
