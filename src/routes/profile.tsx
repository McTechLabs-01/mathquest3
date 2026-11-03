import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { CLASSES } from "@/game/data";
import { accuracy, update, useSave } from "@/game/store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Hero — MathQuest 3" },
      { name: "description", content: "Change your hero class, name and settings, and save progress to the cloud." },
      { property: "og:title", content: "Your Hero — MathQuest 3" },
      { property: "og:description", content: "Manage your MathQuest hero." },
    ],
  }),
  component: Profile,
});

function Profile() {
  const s = useSave();
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, sess) => setEmail(sess?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) toast.error("Google sign-in failed");
  };
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-3xl sm:text-4xl">Your Hero</h1>
      <div className="rounded-3xl border border-border bg-card p-5">
        {email ? (
          <div className="flex items-center gap-3"><span>☁️ Saving to the cloud as <b>{email}</b></span>
            <button onClick={() => supabase.auth.signOut()} className="ml-auto rounded-xl bg-muted px-3 py-2 text-sm font-bold">Sign out</button></div>
        ) : (
          <div className="space-y-2"><p>Playing as a <b>guest</b> — progress is saved on this device only.</p>
            <button onClick={google} className="rounded-xl bg-gold px-4 py-2 font-display text-primary-foreground">Sign in with Google</button></div>
        )}
      </div>
      <div className="space-y-3 rounded-3xl border border-border bg-card p-5">
        <label className="block text-sm font-bold">Hero name
          <input value={s.name} maxLength={20} onChange={(e) => update(() => ({ name: e.target.value }))} className="mt-1 block w-full rounded-xl border border-input bg-background px-3 py-2 font-display text-lg" />
        </label>
        <div className="grid grid-cols-3 gap-2">
          {CLASSES.map((c) => (
            <button key={c.id} onClick={() => update(() => ({ heroClass: c.id, avatar: c.icon }))} className={`rounded-2xl border-2 p-3 ${s.heroClass === c.id ? "border-primary" : "border-border"}`}>
              <div className="text-4xl">{c.icon}</div><div className="font-display">{c.name}</div>
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">⭐ {s.totalStars} · 🎮 {s.totalGames} · 🎯 {accuracy(s)}% · 🤺 {s.duelWins} duel wins</p>
      </div>
    </div>
  );
}
