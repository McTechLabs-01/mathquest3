import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Coins, Moon, Music, Music2, Sun, Volume2, VolumeX } from "lucide-react";
import { hydrate, update, useSave } from "@/game/store";
import { setMusic, sfx } from "@/game/audio";
import { Scratchpad } from "./Scratchpad";

const NAV = [
  { to: "/", label: "Quests", icon: "🗺️" },
  { to: "/adventure", label: "Adventure", icon: "⚔️" },
  { to: "/duel", label: "Duels", icon: "🤺" },
  { to: "/trophies", label: "Trophies", icon: "🏅" },
  { to: "/shop", label: "Shop", icon: "🛒" },
  { to: "/leaderboard", label: "Ranks", icon: "🏆" },
  { to: "/profile", label: "Hero", icon: "🧙" },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const s = useSave();
  const path = useRouterState({ select: (r) => r.location.pathname });
  useEffect(() => { hydrate(); }, []);
  useEffect(() => { setMusic(s.music); }, [s.music]);

  const iconBtn = "flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition hover:bg-secondary hover:text-secondary-foreground";
  return (
    <div className="min-h-screen pb-28 md:pb-8">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
          <Link to="/" className="shrink-0 whitespace-nowrap font-display text-xl text-primary drop-shadow sm:text-2xl">Math<span className="text-accent">Quest</span> <span className="text-foreground">3</span></Link>
          <nav className="ml-6 hidden gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className={`rounded-full px-3 py-1.5 text-sm font-bold transition ${path === n.to ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {n.icon} {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <span className="flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-sm sm:text-base font-display text-primary-foreground"><Coins className="h-4 w-4" />{s.gold}</span>
            <button aria-label="Toggle sound" className={iconBtn} onClick={() => update((x) => ({ sound: !x.sound }))}>{s.sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}</button>
            <button aria-label="Toggle music" className={iconBtn} onClick={() => { sfx.click(); update((x) => ({ music: !x.music })); }}>{s.music ? <Music className="h-4 w-4" /> : <Music2 className="h-4 w-4 opacity-50" />}</button>
            <button aria-label="Toggle theme" className={iconBtn} onClick={() => update((x) => ({ theme: x.theme === "dark" ? "light" : "dark" }))}>{s.theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-3 py-4 sm:px-4 sm:py-5">{children}</main>
      <nav className="fixed inset-x-2 bottom-2 z-30 grid grid-cols-7 gap-0.5 rounded-3xl border border-border/40 bg-card/40 p-1 shadow-lg backdrop-blur-2xl backdrop-saturate-150 md:hidden" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
        {NAV.map((n) => (
          <Link key={n.to} to={n.to} className={`flex min-w-0 flex-col items-center rounded-2xl py-1.5 text-[9px] font-bold leading-tight transition ${path === n.to ? "bg-primary/20 text-primary" : "text-muted-foreground"}`}>
            <span className="text-lg leading-none">{n.icon}</span><span className="mt-0.5 w-full truncate text-center">{n.label}</span>
          </Link>
        ))}
      </nav>
      <Scratchpad />
    </div>
  );
}
