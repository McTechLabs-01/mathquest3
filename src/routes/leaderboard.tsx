import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Global Leaderboard — MathQuest 3" },
      { name: "description", content: "See the top MathQuest heroes by stars, accuracy and duel wins." },
      { property: "og:title", content: "Global Leaderboard — MathQuest 3" },
      { property: "og:description", content: "The greatest math heroes in the realm." },
    ],
  }),
  component: Board,
});

type Row = { id: string; display_name: string; avatar: string; total_stars: number; total_games: number; accuracy: number; duel_wins: number };

function Board() {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    supabase.from("profiles").select("id,display_name,avatar,total_stars,total_games,accuracy,duel_wins").order("total_stars", { ascending: false }).limit(50).then(({ data }) => setRows(data ?? []));
  }, []);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-3xl sm:text-4xl">Hall of Heroes</h1>
      <p className="text-sm text-muted-foreground">Sign in with Google on the Hero page to appear here.</p>
      {!rows ? <p>Loading…</p> : rows.length === 0 ? <p className="text-muted-foreground">No heroes yet — be the first!</p> : (
        <ol className="space-y-2">
          {rows.map((r, i) => (
            <li key={r.id} className={`flex items-center gap-3 rounded-2xl border border-border bg-card p-3 ${i < 3 ? "shadow-glow" : ""}`}>
              <span className="w-8 text-center font-display text-xl">{["🥇", "🥈", "🥉"][i] ?? i + 1}</span>
              <span className="text-3xl">{r.avatar}</span>
              <span className="flex-1 font-display text-lg">{r.display_name}</span>
              <span className="text-sm text-muted-foreground">🎯{r.accuracy}% · 🤺{r.duel_wins}</span>
              <span className="font-display text-lg text-primary">⭐ {r.total_stars}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
